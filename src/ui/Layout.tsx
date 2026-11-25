import { useEffect, useState, type ReactNode } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { routes } from '@/routes';
import { ui } from '@/content/ui';
import { useTheme } from '@/store/theme';
import { useEarth } from '@/store/earth';
import { SearchDialog } from './SearchDialog';

export function Layout({ children }: { children: ReactNode }) {
  const { dark, toggle } = useTheme();
  const presentationMode = useEarth((s) => s.presentationMode);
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
    `flex min-h-9 items-center whitespace-nowrap rounded-md px-2.5 text-[13px] font-medium transition-colors ${
      isActive
        ? 'bg-panel2 text-ink font-semibold'
        : 'text-muted hover:bg-panel2 hover:text-ink'
    }`;

  return (
    <div className="flex h-full flex-col bg-bg text-ink">
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:z-50 focus:bg-panel focus:p-2">
        {ui.common.skipToContent}
      </a>
      {!presentationMode && (
        <header className="relative z-40 flex h-14 shrink-0 items-center gap-3 border-b border-line bg-panel px-4">
          <NavLink to="/" className="mr-2 flex items-center gap-2.5 text-base font-bold tracking-tight">
            <img src="./favicon.svg" alt="" className="h-6 w-6" />
            <span>{ui.appName}</span>
          </NavLink>

          <nav aria-label={ui.nav.aria} className="hidden min-w-0 flex-1 items-center gap-1 overflow-x-auto xl:flex">
            {routes.map((r) => (
              <NavLink key={r.path} to={r.path} end={r.path === '/'} className={link}>
                {r.short}
              </NavLink>
            ))}
          </nav>
          <div className="flex-1 xl:hidden" />

          <button
            className="btn btn-sm"
            onClick={() => setSearchOpen(true)}
            aria-label={ui.search.open}
          >
            <span aria-hidden className="text-muted text-xs">⌕</span>
            <span className="hidden sm:inline text-xs">{ui.search.button}</span>
            <kbd className="hidden rounded border border-line bg-panel-2 px-1 text-[10px] text-muted sm:inline">⌘K</kbd>
          </button>

          <button
            className="btn btn-sm"
            onClick={toggle}
            aria-label={dark ? ui.theme.toLight : ui.theme.toDark}
          >
            <span aria-hidden>{dark ? '☀' : '☾'}</span>
          </button>

          <button
            className="btn btn-sm xl:hidden"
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
              className="card absolute right-2 top-[58px] z-50 grid w-64 gap-1 p-2 xl:hidden shadow-xl"
            >
              {routes.map((r) => (
                <NavLink key={r.path} to={r.path} end={r.path === '/'} className={link}>
                  {r.label}
                </NavLink>
              ))}
            </nav>
          )}
        </header>
      )}
      <main id="main" className="relative min-h-0 flex-1 overflow-auto">
        {children}
      </main>
      {searchOpen && <SearchDialog onClose={() => setSearchOpen(false)} />}
    </div>
  );
}
