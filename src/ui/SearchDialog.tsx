import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { searchIndex } from '@/content/searchIndex';
import { ui } from '@/content/ui';
import { search } from '@/lib/search';

const S = ui.search;

/** Global search (Ctrl/⌘+K) across layers, formations, glossary terms, satellites, minerals and environments. */
export function SearchDialog({ onClose }: { onClose: () => void }) {
  const [q, setQ] = useState('');
  const [active, setActive] = useState(0);
  const navigate = useNavigate();
  const items = useMemo(searchIndex, []);
  const results = useMemo(() => search(items, q), [items, q]);
  const input = useRef<HTMLInputElement>(null);
  useEffect(() => input.current?.focus(), []);
  useEffect(() => setActive(0), [q]);
  const go = (i: number) => {
    const r = results[i];
    if (!r) return;
    navigate(r.to);
    onClose();
  };
  return (
    <div className="fixed inset-0 z-50 bg-black/55 p-3 pt-[8dvh]" onClick={onClose}>
      <div
        role="dialog"
        aria-modal
        aria-label={S.button}
        className="glass mx-auto flex max-h-[78dvh] w-full max-w-xl flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-2.5 border-b border-line px-3.5">
          <svg aria-hidden className="h-4 w-4 shrink-0 text-muted" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="11" cy="11" r="7" />
            <path d="m20 20-3.5-3.5" />
          </svg>
          <input
            ref={input}
            role="combobox"
            aria-expanded={results.length > 0}
            aria-controls="search-results"
            aria-activedescendant={results[active] ? `search-r-${active}` : undefined}
            className="h-13 min-w-0 flex-1 bg-transparent text-base text-ink focus-visible:outline-none focus-visible:shadow-[inset_0_-2px_0_var(--accent)]"
            placeholder={S.placeholder}
            value={q}
            onChange={(e) => setQ(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Escape') onClose();
              if (e.key === 'ArrowDown') {
                e.preventDefault();
                setActive((a) => Math.min(results.length - 1, a + 1));
              }
              if (e.key === 'ArrowUp') {
                e.preventDefault();
                setActive((a) => Math.max(0, a - 1));
              }
              if (e.key === 'Enter') go(active);
            }}
          />
          <button
            type="button"
            className="btn btn-sm sm:min-h-8 sm:min-w-8 !px-2 text-xs"
            onClick={onClose}
            aria-label={ui.common.close}
          >
            Esc
          </button>
        </div>
        <ul id="search-results" role="listbox" className="scroll-thin min-h-0 flex-1 overflow-y-auto p-1.5">
          {results.map((r, i) => (
            <li
              key={`${r.kind}-${r.to}`}
              id={`search-r-${i}`}
              role="option"
              aria-selected={i === active}
              className={`flex min-h-12 cursor-pointer items-center gap-3 rounded-lg px-3 py-2 transition-colors ${
                i === active ? 'bg-accent text-accent-ink' : 'hover:bg-panel2'
              }`}
              onMouseEnter={() => setActive(i)}
              onClick={() => go(i)}
            >
              <div className="min-w-0 flex-1">
                <div className="truncate font-bold">{r.title}</div>
                <div className="truncate text-xs opacity-80">{r.subtitle}</div>
              </div>
              <span className={`chip shrink-0 ${i === active ? '!border-black/25 !bg-black/15 !text-inherit' : ''}`}>
                {S.kinds[r.kind]}
              </span>
            </li>
          ))}
          {q.trim() !== '' && results.length === 0 && (
            <li className="p-5 text-center text-sm text-muted">{S.empty}</li>
          )}
          {q.trim() === '' && (
            <li className="p-5 text-center text-xs text-muted">{S.hint}</li>
          )}
        </ul>
      </div>
    </div>
  );
}
