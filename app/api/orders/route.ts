import { NextRequest, NextResponse } from 'next/server';
import fs from 'node:fs';
import path from 'node:path';
import {
  getDataDir,
  isAreaAvailable,
  reserveAreaIfFree,
  expirePendingByVisitor,
} from '@/app/lib/db';
import { exceedsOrderLimit, ORDER_LIMIT_MSG } from '@/app/lib/order-limits';
import { resolveVisitorId, VISITOR_COOKIE, VISITOR_COOKIE_MAX_AGE_SECONDS } from '@/app/lib/visitor-id';
import { isValidPublicAdId } from '@/app/lib/ad-rules';
import { normalizeLink, validateAdInput } from '@/app/lib/moderation';
import { AdImageError, reencodeAdPng, validateAdPng } from '@/app/lib/upload-validation';
import { cropScale } from '@/app/lib/crop-scale';
import { pngDominantRatio } from '@/app/lib/png-dominant-ratio';
import type { CreateOrderInput, CreateOrderResponse } from '@/types/orders';

import { clientKey, createRateLimiter } from '@/app/lib/rate-limit';
import { ORDERS_RATE_LIMIT, RATE_LIMIT_WINDOW_MS } from '@/app/lib/constants';

export const dynamic = 'force-dynamic';

const ordersLimiter = createRateLimiter({ limit: ORDERS_RATE_LIMIT, windowMs: RATE_LIMIT_WINDOW_MS });

export async function POST(request: NextRequest) {
  const limited = ordersLimiter.check(clientKey(request.headers));
  if (!limited.ok) {
    return NextResponse.json(
      { error: 'Muitas tentativas seguidas. Espere um minuto e tente de novo.' },
      { status: 429, headers: { 'Retry-After': String(limited.retryAfterSec) } }
    );
  }
  const visitorId = resolveVisitorId(request.cookies.get(VISITOR_COOKIE)?.value);
  const response = await createOrder(request, visitorId);
  response.cookies.set(VISITOR_COOKIE, visitorId, {
    httpOnly: true,
    secure: true,
    sameSite: 'lax',
    path: '/',
    maxAge: VISITOR_COOKIE_MAX_AGE_SECONDS,
  });
  return response;
}

async function createOrder(request: NextRequest, visitorId: string): Promise<NextResponse> {
  try {
    const body: Partial<CreateOrderInput> = await request.json();
    const { x, y, w, h, title, link, imageDataUrl } = body;

    if (
      typeof x !== 'number' ||
      typeof y !== 'number' ||
      typeof w !== 'number' ||
      typeof h !== 'number' ||
      typeof title !== 'string' ||
      typeof link !== 'string' ||
      !title ||
      !link ||
      !imageDataUrl
    ) {
      return NextResponse.json(
        { error: 'Dados incompletos. Informe x, y, w, h, título, link e imagem.' },
        { status: 400 }
      );
    }

    if (
      x % 5 !== 0 ||
      y % 5 !== 0 ||
      w % 5 !== 0 ||
      h % 5 !== 0 ||
      w < 5 ||
      h < 5 ||
      x < 0 ||
      y < 0 ||
      x + w > 1000 ||
      y + h > 1000
    ) {
      return NextResponse.json(
        { error: 'Dimensões ou coordenadas inválidas na grade.' },
        { status: 400 }
      );
    }

    if (exceedsOrderLimit(w, h)) {
      return NextResponse.json({ error: ORDER_LIMIT_MSG }, { status: 400 });
    }

    const pixels = w * h;
    if (pixels < 25 || pixels > 1000000) {
      return NextResponse.json(
        { error: 'Tamanho em pixels fora do limite permitido (25 a 1.000.000).' },
        { status: 400 }
      );
    }

    if (typeof imageDataUrl !== 'string') {
      return NextResponse.json({ error: 'Imagem do anúncio inválida.' }, { status: 400 });
    }
    const base64Data = imageDataUrl.replace(/^data:image\/\w+;base64,/, '');
    const buffer = Buffer.from(base64Data, 'base64');
    const imageError = validateAdPng(buffer);
    if (imageError) {
      return NextResponse.json({ error: imageError }, { status: 400 });
    }
    const scale = cropScale(w, h);
    let imageBytes: Buffer;
    try {
      imageBytes = await reencodeAdPng(buffer, w * scale, h * scale);
    } catch (err) {
      if (!(err instanceof AdImageError)) throw err;
      return NextResponse.json({ error: err.message }, { status: 400 });
    }

    // Moderação instantânea (sobre o link já normalizado: o que valida é o que grava)
    const normalizedLink = normalizeLink(link);
    const moderation = validateAdInput({
      title,
      linkUrl: normalizedLink,
      hasImage: true,
      acceptedTerms: true,
    });

    if (moderation.moderationStatus === 'rejected') {
      return NextResponse.json(
        { error: moderation.moderationReason || 'Conteúdo recusado pelas diretrizes.' },
        { status: 400 }
      );
    }

    // 1 reserva pendente por visitante: a anterior expira e libera a area
    expirePendingByVisitor(visitorId);

    // Checagem de disponibilidade na grade
    const available = isAreaAvailable(x, y, w, h);
    if (!available) {
      return NextResponse.json(
        { error: 'A área selecionada já está ocupada ou reservada.' },
        { status: 409 }
      );
    }

    // Gateway interno
    const gatewayUrl = process.env.GATEWAY_URL || 'http://gateway:8000';
    let gatewayRes: Response;
    try {
      gatewayRes = await fetch(`${gatewayUrl}/orders`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ pixels }),
      });
    } catch {
      return NextResponse.json(
        { error: 'Sistema de pagamento indisponível no momento. Tente de novo em instantes.' },
        { status: 502 }
      );
    }

    if (!gatewayRes.ok) {
      return NextResponse.json(
        { error: 'Sistema de pagamento indisponível no momento. Tente de novo em instantes.' },
        { status: gatewayRes.status === 502 ? 502 : 500 }
      );
    }

    const gatewayData = await gatewayRes.json();
    const orderId = gatewayData.orderId;
    if (typeof orderId !== 'string' || !isValidPublicAdId(orderId)) {
      console.error('[POST /api/orders] orderId inválido do gateway');
      return NextResponse.json({ error: 'Resposta inválida do sistema de pagamento.' }, { status: 502 });
    }

    // Salva o PNG decodificando o dataUrl
    const dataDir = getDataDir();
    const uploadsDir = path.join(dataDir, 'uploads');
    fs.mkdirSync(uploadsDir, { recursive: true });

    const imageFilePath = path.join(uploadsDir, `${orderId}.png`);
    fs.writeFileSync(imageFilePath, imageBytes);

    const moderationDecision = moderation.moderationStatus === 'review' ? 'review' : 'approved';

    const reserved = reserveAreaIfFree({
      id: orderId,
      order_id: orderId,
      x,
      y,
      w,
      h,
      title: title.trim(),
      link: normalizedLink,
      image_path: `/api/uploads/${orderId}.png`,
      expires_at: gatewayData.expiresAt,
      moderation_decision: moderationDecision,
      visitor_id: visitorId,
      dominant_ratio: pngDominantRatio(imageBytes),
    });
    if (!reserved) {
      // Outro pedido reservou a area durante a chamada ao gateway; o pedido do gateway expira sozinho.
      fs.rmSync(imageFilePath, { force: true });
      return NextResponse.json(
        { error: 'Essa área acabou de ser reservada por outra pessoa. Escolha outro espaço.' },
        { status: 409 }
      );
    }

    const responsePayload: CreateOrderResponse = {
      orderId,
      checkoutUrl: gatewayData.checkoutUrl,
      pixels: gatewayData.pixels,
      value: gatewayData.value,
      expiresAt: gatewayData.expiresAt,
      moderationStatus: moderationDecision,
    };

    return NextResponse.json(responsePayload, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: 'Erro interno ao processar pedido.' },
      { status: 500 }
    );
  }
}
