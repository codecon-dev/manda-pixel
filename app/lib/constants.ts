// Recorte do anúncio: quantos px de imagem por pixel do bloco
// 64: o menor bloco (5x5) precisa de >= 320 px para o card de 160 px CSS sair nítido em tela 2x
export const CROP_MAX_SCALE = 64;
export const CROP_MAX_SIDE = 1000;
// Diferença de proporção imagem/bloco a partir da qual o padrão vira "Encaixar" (contain)
export const CROP_CONTAIN_ASPECT_TOLERANCE = 0.1;
// Zoom do recorte (slider)
export const CROP_ZOOM_MIN = 1;
export const CROP_ZOOM_MAX = 3;
export const CROP_ZOOM_STEP = 0.05;
// Bloco com lado até isto: prévia com image-rendering pixelated
export const CROP_PIXELATED_MAX_SIDE = 40;
// Largura da prévia do recorte (px CSS)
export const CROP_FRAME_MIN_PX = 120;
export const CROP_FRAME_MAX_PX = 240;
export const CROP_FRAME_PX_PER_PIXEL = 4;

// Preparo da imagem no navegador, antes do recorte (regra do produto: PNG/JPG/WebP até 500 KB)
export const IMAGE_PREP_MAX_BYTES = 500 * 1024;
export const IMAGE_PREP_MIN_SIDE = 200;
export const IMAGE_PREP_MAX_SIDE = CROP_MAX_SIDE;
export const IMAGE_PREP_QUALITIES = [0.85, 0.7, 0.55, 0.4] as const;
export const IMAGE_PREP_ACCEPTED_TYPES = ['image/png', 'image/jpeg', 'image/webp'] as const;
// Anúncio criado com texto: limite de caracteres e cores de fundo (roxo e amarelo vêm de tailwind.config.ts)
export const AD_TEXT_MAX = 24;
export const AD_TEXT_BACKGROUNDS = [
  { name: 'Roxo', hex: '#6A3378' },
  { name: 'Preto', hex: '#0C0A09' },
  { name: 'Branco', hex: '#FFFFFF' },
  { name: 'Amarelo', hex: '#FCD953' },
  { name: 'Verde', hex: '#16A34A' },
  { name: 'Azul', hex: '#2563EB' },
  { name: 'Vermelho', hex: '#DC2626' },
] as const;
/** Texto escuro das cores claras (stone-950). */
export const AD_TEXT_DARK = '#0C0A09';
export const AD_TEXT_LIGHT = '#FFFFFF';
/** Margem do texto em cada lado do bloco (8%) e linhas máximas. */
export const AD_TEXT_MARGIN = 0.08;
export const AD_TEXT_MAX_LINES = 2;
export const AD_TEXT_LINE_HEIGHT = 1.15;
export const AD_TEXT_MIN_FONT_PX = 4;
export const AD_TEXT_FONT_STEP = 0.92;
/** Bloco com o lado menor até isto (5x5, 5x10) mostra só as iniciais. */
export const AD_TEXT_INITIALS_MAX_SIDE = 5;
export const AD_TEXT_MAX_INITIALS = 2;

// Upload do anúncio (PNG gerado pelo recorte)
export const MAX_UPLOAD_BYTES = 5 * 1024 * 1024;
// Teto de pixels que o sharp aceita decodificar no upload (protege memória)
export const MAX_INPUT_PIXELS = 100_000_000;

// Imagem com pelo menos isto de px por pixel do bloco é desenhada suavizada
export const SMOOTH_MIN_SCALE = 4;

// Desempenho do canvas da home
export const GRID_SIDE = 1000;
export const CANVAS_MAX_DPR = 2;
export const CANVAS_MAX_BACKING_PIXELS = 2_000_000;
export const FINE_GRID_MIN_ZOOM = 1.2;
export const MIN_GRID_SPACING_PX = 6;
// Abaixo deste zoom os anúncios saem do cache 1000x1000 num único drawImage
export const AD_LAYER_MAX_ZOOM = 4;

// Lado máximo, em px de tela, da imagem ampliada no card do anúncio
export const AD_CARD_IMAGE_MAX = 160;

// URL pública do site (metadataBase, robots, sitemap)
export const SITE_URL = process.env.PUBLIC_URL ?? "https://mandapixel.com.br";

// Produto: preço por pixel, total da grade e meta do experimento
export const PIXEL_PRICE_BRL = 1;
export const TOTAL_PIXELS = 1_000_000;
export const GOAL_BRL = 1_000_000;
export const GOAL_DEADLINE_LABEL = "15/10/2027";

// Lado mínimo e múltiplo do bloco (espelha a regra de isAreaAvailable em db.ts) e minutos de reserva
export const BLOCK_SIZE = 5;
/** Preço do menor bloco possível (BLOCK_SIZE x BLOCK_SIZE): é o bloco que o atalho "Escolher espaço" seleciona. */
export const MIN_BLOCK_PRICE_BRL = BLOCK_SIZE * BLOCK_SIZE * PIXEL_PRICE_BRL;
export const RESERVATION_MINUTES = 30;

// Conteúdo proibido (termos e como-funciona)
export const PROHIBITED = [
  "Conteúdo adulto ou sexual.",
  "Apostas, bets e cassino.",
  "Criptomoeda, token, NFT, pirâmide, dinheiro fácil ou qualquer coisa com cara de golpe.",
  "Política: partido, candidato ou campanha.",
  "Conteúdo ilegal, de ódio, violência ou envolvendo menores.",
  "Imagem de pessoa real sem autorização clara.",
  "Link quebrado, encurtador suspeito ou link com download automático.",
] as const;

// Home aberta focada num ponto (?x=&y=): zoom inicial e maior coordenada aceita
export const FOCUS_ZOOM = 4;
export const GRID_MAX_COORD = 999;

// Página /previa: janela da grade mostrada (lado em pixels da grade), canvas de compartilhamento e lados oferecidos
export const PREVIEW_WINDOW = 200;
export const PREVIEW_WIDTH = 1200;
export const PREVIEW_HEIGHT = 630;
export const PREVIEW_SIZES = [5, 10, 20, 30, 50] as const;
// Zoom da /previa: janela = maior lado do logo x fator, travada entre min e a grade inteira; lado do canvas na tela
export const PREVIEW_ZOOM_NEAR = { factor: 5, min: 60 } as const;
export const PREVIEW_ZOOM_MEDIUM = { factor: 12, min: 200 } as const;
export const PREVIEW_SCREEN_SIZE = 800;

// Página pública do anúncio: largura máxima da imagem e corte da descrição
export const AD_PAGE_IMAGE_MAX = 480;
export const AD_DESCRIPTION_MAX = 150;

// Presença: visitante some do "online" após este tempo sem heartbeat
export const PRESENCE_TTL_MS = 60_000;

// Home sem foco abre enquadrando os anúncios no ar: fração da tela, lado mínimo e zoom máximo
export const FIT_VIEWPORT_FRACTION = 0.6;
export const FIT_MIN_SIDE = 40;
export const FIT_MAX_ZOOM = 12;
// Vista inicial: blocos a até esta distância (px de grade) formam o mesmo aglomerado; só o principal entra na câmera
export const CLUSTER_LINK_DISTANCE = 50;
// Margem em volta do aglomerado (fração do lado) e piso de zoom: 4 px de tela por pixel (bloco 5x5 = 20 px)
export const INITIAL_CAMERA_MARGIN = 0.12;
export const INITIAL_CAMERA_MIN_ZOOM = 4;
// og:image da home: recorte quadrado do aglomerado principal, margem (fração do lado) e lado mínimo em px de grade
export const OG_CROP_MARGIN = 0.1;
export const OG_CROP_MIN_SIDE = 200;
// Altura (px de tela) do header flutuante da home que cobre o topo da grade (no celular a 2a linha quebra em 3)
export const HOME_HEADER_INSET = 124;
export const HOME_HEADER_INSET_MOBILE = 180;
// Altura (px de tela) do card de boas-vindas no desktop, usada se o card ainda não foi medido
export const WELCOME_CARD_DESKTOP_H = 230;
// Cartão de chegada (tráfego pago in-app): quantos lugares sugere e o lado (px de grade) da miniatura de cada um
export const ARRIVAL_SPOT_COUNT = 3;
export const ARRIVAL_THUMB_WINDOW = 25;

// Experimento: data de início (horário de São Paulo) e duração em dias
export const EXPERIMENT_START = "2026-11-01";
export const EXPERIMENT_DAYS = 365;

// Intervalo mínimo entre varreduras de imagens de pedidos expirados
export const EXPIRED_UPLOAD_SWEEP_MS = 60 * 60 * 1000;

/** Limite de taxa por chave de cliente (memoria do processo, janela fixa). */
export const RATE_LIMIT_WINDOW_MS = 60_000;
export const ORDERS_RATE_LIMIT = 20;
export const PRESENCE_RATE_LIMIT = 30;
export const RATE_LIMIT_MAX_KEYS = 5000;
export const CLIENT_KEY_MAX_LENGTH = 64;
