// Porcentagem para exibir ao visitante, em pt-BR ("0,17%").

const formatters = new Map<number, Intl.NumberFormat>();

function formatterFor(digits: number): Intl.NumberFormat {
  let formatter = formatters.get(digits);
  if (!formatter) {
    formatter = new Intl.NumberFormat('pt-BR', { minimumFractionDigits: digits, maximumFractionDigits: digits });
    formatters.set(digits, formatter);
  }
  return formatter;
}

/** 0.17 -> "0,17%". `digits` casas decimais fixas (padrao 2). */
export function formatPercent(value: number, digits = 2): string {
  return `${formatterFor(digits).format(value)}%`;
}

/** Menor fatia exibida com numero; abaixo disso vira "<0,01%". */
const MIN_SHOWN_PERCENT = 0.01;

/** Rotulo da fatia vendida: 2 casas abaixo de 1%, 1 casa a partir de 1% (mesmas casas de antes). */
export function soldPercentLabel(soldPixels: number, totalPixels: number): string {
  if (totalPixels <= 0 || soldPixels <= 0) return '0%';
  const pct = (soldPixels / totalPixels) * 100;
  if (pct < MIN_SHOWN_PERCENT) return `<${formatPercent(MIN_SHOWN_PERCENT)}`;
  if (pct < 1) return formatPercent(pct, 2);
  return formatPercent(pct, 1);
}
