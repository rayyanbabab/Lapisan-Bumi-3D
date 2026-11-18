import { useEffect, useState, type ReactNode } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { routes } from '@/routes';
import { ui } from '@/content/ui';
import { useTheme } from '@/store/theme';
import { SearchDialog } from './SearchDialog';

export function Layout({ children }: { children: ReactNode }) {
  const { dark, toggle } = useTheme();
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const location = useLocation();

  useEffect(() => setMenuOpen(false), [location.pathname]);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((v) => !v);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const link = ({ isActive }: { isActive: boolean }) =>
    `relative flex min-h-9 items-center whitespace-nowrap rounded-lg px-3 py-1 text-xs font-semibold tracking-wide transition-all ${
      isActive
        ? 'bg-amber-500/15 text-amber-400 border border-amber-500/35 shadow-[0_0_14px_rgba(245,158,11,0.18)]'
        : 'text-muted hover:bg-white/5 hover:text-ink border border-transparent'
    }`;

  return (
    <div className="flex h-full flex-col bg-bg text-ink">
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:z-50 focus:bg-panel focus:p-2">
        {ui.common.skipToContent}
      </a>
      <header className="relative z-40 flex h-14 shrink-0 items-center gap-2.5 border-b border-line bg-panel/85 backdrop-blur-xl px-4">
        <NavLink to="/" className="mr-2 flex items-center gap-2.5 text-base font-extrabold tracking-tight">
          <div className="relative flex h-8 w-8 items-center justify-center rounded-lg border border-amber-500/30 bg-amber-500/10 shadow-[0_0_12px_rgba(245,158,11,0.25)]">
            <img src="./favicon.svg" alt="" className="h-5 w-5" />
          </div>
          <div className="flex flex-col">
            <span className="leading-none text-sm font-black tracking-tight">{ui.appName}</span>
            <span className="font-mono text-[9px] font-semibold text-muted tracking-widest uppercase">GEOSCIENCE LAB</span>
          </div>
        </NavLink>

        <div className="hidden lg:flex items-center gap-2 pl-3 mr-2 border-l border-line/60">
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
          </span>
          <span className="font-mono text-[10px] font-bold tracking-wider text-emerald-400/90">
            SYS: ONLINE • WEBGL2
          </span>
        </div>

        <nav aria-label={ui.nav.aria} className="hidden min-w-0 flex-1 items-center gap-1 overflow-x-auto xl:flex">
          {routes.map((r) => (
            <NavLink key={r.path} to={r.path} end={r.path === '/'} className={link}>
              {r.short}
            </NavLink>
          ))}
        </nav>
        <div className="flex-1 xl:hidden" />

        <button
          className="btn btn-sm !min-h-[34px] !gap-2 !rounded-lg !border-line !bg-panel2/60 hover:!border-amber-500/40"
          onClick={() => setSearchOpen(true)}
          aria-label={ui.search.open}
        >
          <span aria-hidden className="text-muted text-xs">⌕</span>
          <span className="hidden sm:inline font-mono text-[11px] text-muted">{ui.search.button}</span>
          <kbd className="hidden rounded border border-line/80 bg-black/30 px-1.5 py-0.5 font-mono text-[9px] text-muted sm:inline">⌘K</kbd>
        </button>

        <button
          className="btn btn-sm !min-h-[34px] !w-[34px] !rounded-lg !border-line !bg-panel2/60 hover:!border-amber-500/40"
          onClick={toggle}
          aria-label={dark ? ui.theme.toLight : ui.theme.toDark}
        >
          <span aria-hidden className="text-xs">{dark ? '☀' : '☾'}</span>
        </button>

        <button
          className="btn btn-sm !min-h-[34px] xl:hidden !rounded-lg !border-line"
          aria-expanded={menuOpen}
          aria-controls="mobile-nav"
          onClick={() => setMenuOpen((v) => !v)}
        >
          <span aria-hidden>☰</span> {ui.nav.menu}
        </button>

        {menuOpen && (
          <nav
            id="mobile-nav"
            aria-label={ui.nav.aria}
            className="glass absolute right-2 top-[58px] z-50 grid w-64 gap-1 p-2 xl:hidden border border-line shadow-2xl"
          >
            {routes.map((r) => (
              <NavLink key={r.path} to={r.path} end={r.path === '/'} className={link}>
                {r.label}
              </NavLink>
            ))}
          </nav>
        )}
      </header>
      <main id="main" className="relative min-h-0 flex-1 overflow-auto">
        {children}
      </main>
      {searchOpen && <SearchDialog onClose={() => setSearchOpen(false)} />}
    </div>
  );
}
