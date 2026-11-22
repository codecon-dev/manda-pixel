// Identificador anonimo do visitante (cookie httpOnly). Sem IP, sem node:*.

export const VISITOR_COOKIE = 'mp_vid';
export const VISITOR_COOKIE_MAX_AGE_SECONDS = 60 * 60 * 24 * 365;

const UUID_V4 = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;

/** Valor do cookie normalizado se for UUID v4; senao null. */
export function parseVisitorId(cookieValue: string | null | undefined): string | null {
  if (typeof cookieValue !== 'string') return null;
  const value = cookieValue.trim().toLowerCase();
  return UUID_V4.test(value) ? value : null;
}

/** Subconjunto do Web Crypto usado aqui (permite mock nos testes). */
export interface UuidCrypto {
  randomUUID?: () => string;
  getRandomValues?: (array: Uint8Array) => Uint8Array;
}

const UUID_BYTES = 16;

function bytesToUuidV4(bytes: Uint8Array): string {
  bytes[6] = (bytes[6] & 0x0f) | 0x40;
  bytes[8] = (bytes[8] & 0x3f) | 0x80;
  const hex = Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
}

/** UUID v4: randomUUID se existir; senao getRandomValues; senao Math.random. */
export function generateUuidV4(source: UuidCrypto | undefined): string {
  if (source && typeof source.randomUUID === 'function') return source.randomUUID();
  const bytes = new Uint8Array(UUID_BYTES);
  if (source && typeof source.getRandomValues === 'function') {
    source.getRandomValues(bytes);
  } else {
    for (let i = 0; i < UUID_BYTES; i++) bytes[i] = Math.floor(Math.random() * 256);
  }
  return bytesToUuidV4(bytes);
}

export function newVisitorId(): string {
  return generateUuidV4(typeof crypto === 'undefined' ? undefined : crypto);
}

/** Usa o cookie se valido; senao gera um id novo (que nao tem reserva de ninguem). */
export function resolveVisitorId(cookieValue: string | null | undefined): string {
  return parseVisitorId(cookieValue) ?? newVisitorId();
}
