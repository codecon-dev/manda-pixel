import test from 'node:test';
import assert from 'node:assert/strict';
import {
  trackImagemModoTexto,
  trackImagemTextoGerada,
  trackPainelImagemArquivo,
  trackPainelLinkOk,
} from '../app/lib/analytics.ts';

type Captured = { name: string; props?: Record<string, unknown> };
const g = globalThis as unknown as { window?: unknown };

function withPosthog(capture: (name: string, props?: Record<string, unknown>) => void, fn: () => void): void {
  const previous = g.window;
  g.window = { posthog: { capture } };
  try {
    fn();
  } finally {
    g.window = previous;
  }
}

const CASES: Array<[string, (pixels: number) => void]> = [
  ['painel_imagem_arquivo', trackPainelImagemArquivo],
  ['painel_link_ok', trackPainelLinkOk],
  ['imagem_modo_texto', trackImagemModoTexto],
  ['imagem_texto_gerada', trackImagemTextoGerada],
];

for (const [eventName, track] of CASES) {
  test(`${eventName}: dispara o nome fixo com os pixels`, () => {
    const calls: Captured[] = [];
    withPosthog((name, props) => calls.push({ name, props }), () => track(100));
    assert.deepEqual(calls, [{ name: eventName, props: { pixels: 100 } }]);
  });

  test(`${eventName}: erro do posthog nao propaga`, () => {
    withPosthog(
      () => {
        throw new Error('posthog fora');
      },
      () => assert.doesNotThrow(() => track(25)),
    );
  });
}

test('sem window (servidor) nao dispara nem quebra', () => {
  const previous = g.window;
  delete g.window;
  try {
    assert.doesNotThrow(() => trackPainelLinkOk(25));
  } finally {
    g.window = previous;
  }
});
