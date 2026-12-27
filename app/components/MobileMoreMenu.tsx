import type { MouseEvent } from 'react';

const MORE_LINKS = [
  { href: '/diario', label: 'Diário' },
  { href: '/time', label: 'Time' },
  { href: '/painel', label: 'Painel' },
  { href: '/anunciantes', label: 'Anunciantes' },
  { href: '/termos', label: 'Termos' },
  { href: '/privacidade', label: 'Privacidade' },
] as const;

function closeMenu(event: MouseEvent<HTMLAnchorElement>) {
  event.currentTarget.closest('details')?.removeAttribute('open');
}

/**
 * Menu "Mais" só do mobile. O painel abre abaixo do contêiner `relative` mais próximo (a pílula de links),
 * por isso o contêiner não pode cortar overflow. Links simples (<a>): /time e /diario são servidos fora do app.
 */
export default function MobileMoreMenu() {
  return (
    <details className="sm:hidden group">
      <summary
        aria-label="Mais links"
        className="-my-1.5 flex min-h-11 min-w-11 cursor-pointer list-none items-center justify-center rounded-xl px-2 text-[14px] font-bold text-stone-900 hover:text-purple-950 [&::-webkit-details-marker]:hidden"
      >
        Mais
      </summary>
      <nav
        aria-label="Mais links"
        className="absolute right-0 top-full z-30 mt-1 flex w-48 max-w-[calc(100vw-24px)] flex-col rounded-2xl border border-stone-300 bg-white p-1 shadow-lg"
      >
        {MORE_LINKS.map((link) => (
          <a
            key={link.href}
            href={link.href}
            onClick={closeMenu}
            className="flex min-h-11 items-center rounded-xl px-3 text-[14px] font-bold text-stone-900 hover:bg-stone-100 hover:text-purple-950"
          >
            {link.label}
          </a>
        ))}
      </nav>
    </details>
  );
}
