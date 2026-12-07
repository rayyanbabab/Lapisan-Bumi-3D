import { useEffect, useState, type ReactNode } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { routes } from '@/routes';
import { ui } from '@/content/ui';
import { useTheme } from '@/store/theme';
import { useEarth } from '@/store/earth';
import { useEscape } from './hooks';
import { SearchDialog } from './SearchDialog';

function IconSearch() {
  return (
    <svg aria-hidden className="h-4 w-4 shrink-0 text-muted" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="11" cy="11" r="7" />
      <path d="m20 20-3.5-3.5" />
    </svg>
  );
}

function IconSun() {
  return (
    <svg aria-hidden className="h-4 w-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
    </svg>
  );
}

function IconMoon() {
  return (
    <svg aria-hidden className="h-4 w-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" />
    </svg>
  );
}

function IconMenu({ open }: { open: boolean }) {
  return (
    <svg aria-hidden className="h-4 w-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
      {open ? <path d="M18 6 6 18M6 6l12 12" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
    </svg>
  );
}

export function Layout({ children }: { children: ReactNode }) {
  const { dark, toggle } = useTheme();
  const presentationMode = useEarth((s) => s.presentationMode);
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const location = useLocation();

  useEffect(() => setMenuOpen(false), [location.pathname]);
  useEscape(() => setMenuOpen(false), menuOpen);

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

  const desktopLink = ({ isActive }: { isActive: boolean }) =>
    `flex min-h-9 items-center whitespace-nowrap rounded-md px-2.5 text-[13px] transition-colors ${
      isActive
        ? 'bg-panel2 text-ink font-semibold shadow-[inset_0_-2px_0_var(--accent)]'
        : 'font-medium text-muted hover:bg-panel2 hover:text-ink'
    }`;

  const mobileLink = ({ isActive }: { isActive: boolean }) =>
    `flex min-h-11 items-center justify-between rounded-lg border px-3 text-sm transition-colors ${
      isActive
        ? 'border-accent/50 bg-accent-soft font-bold text-ink'
        : 'border-transparent font-medium text-muted hover:border-line hover:bg-panel2 hover:text-ink'
    }`;

  return (
    <div className="flex h-full flex-col bg-bg text-ink">
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:z-50 focus:rounded-md focus:bg-panel focus:p-2.5 focus:font-semibold">
        {ui.common.skipToContent}
      </a>
      {!presentationMode && (
        <header className="relative z-40 flex h-14 shrink-0 items-center gap-2 border-b border-line bg-panel px-3 sm:gap-3 sm:px-4">
          <NavLink to="/" className="mr-1 flex shrink-0 items-center gap-2 text-base font-extrabold tracking-tight">
            <img src="./favicon.svg" alt="" className="h-6 w-6" />
            <span>{ui.appName}</span>
          </NavLink>

          <nav aria-label={ui.nav.aria} className="hidden min-w-0 flex-1 items-center gap-1 overflow-x-auto xl:flex">
            {routes.map((r) => (
              <NavLink key={r.path} to={r.path} end={r.path === '/'} className={desktopLink}>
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
            <IconSearch />
            <span className="hidden text-xs sm:inline">{ui.search.button}</span>
            <kbd className="hidden rounded border border-line bg-panel2 px-1.5 py-0.5 font-mono text-[10px] text-muted md:inline">⌘K</kbd>
          </button>

          <button
            className="btn btn-sm !px-2.5"
            onClick={toggle}
            aria-label={dark ? ui.theme.toLight : ui.theme.toDark}
            title={dark ? ui.theme.toLight : ui.theme.toDark}
          >
            {dark ? <IconSun /> : <IconMoon />}
          </button>

          <button
            className="btn btn-sm xl:hidden"
            aria-expanded={menuOpen}
            aria-controls="mobile-nav"
            onClick={() => setMenuOpen((v) => !v)}
          >
            <IconMenu open={menuOpen} />
            <span>{ui.nav.menu}</span>
          </button>

          {menuOpen && (
            <>
              <div
                aria-hidden
                className="fixed inset-0 top-14 z-40 bg-black/45 xl:hidden"
                onClick={() => setMenuOpen(false)}
              />
              <nav
                id="mobile-nav"
                aria-label={ui.nav.aria}
                className="card absolute inset-x-2 top-[60px] z-50 grid max-h-[calc(100dvh-76px)] gap-1 overflow-y-auto p-2.5 shadow-2xl sm:left-auto sm:right-3 sm:w-96 sm:grid-cols-2 xl:hidden"
              >
                {routes.map((r) => (
                  <NavLink key={r.path} to={r.path} end={r.path === '/'} className={mobileLink}>
                    <span className="truncate">{r.short}</span>
                  </NavLink>
                ))}
              </nav>
            </>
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
