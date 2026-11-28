import { NextResponse } from 'next/server.js';
import { createHash, timingSafeEqual } from 'node:crypto';

export const ADMIN_KEY_HEADER = 'x-admin-key';

const sha256 = (s: string): Buffer => createHash('sha256').update(s).digest();
/** Compara em tempo constante; o hash iguala os tamanhos, entao nunca lanca. */
const safeEq = (a: string, b: string): boolean => timingSafeEqual(sha256(a), sha256(b));

/**
 * Autorizacao das rotas de admin. Aceita so o header x-admin-key (nunca query nem Bearer).
 * Retorna a resposta de recusa, ou null se autorizado. Sem segredo configurado: fechado (503).
 */
export function checkAuth(req: Request): NextResponse | null {
  const secret = process.env.ADMIN_TOKEN || process.env.MODERATION_KEY;
  if (!secret) {
    return NextResponse.json({ error: 'Admin não configurado.' }, { status: 503 });
  }
  const provided = req.headers.get(ADMIN_KEY_HEADER);
  if (!provided || !safeEq(provided, secret)) {
    return NextResponse.json({ error: 'Acesso não autorizado.' }, { status: 401 });
  }
  return null;
}
