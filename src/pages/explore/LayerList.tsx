import { Fragment } from 'react';
import { layerList } from '@/content/layers';
import { ui } from '@/content/ui';
import { useEarth } from '@/store/earth';

const L = ui.explore.list;

function IconEye({ hidden }: { hidden: boolean }) {
  if (hidden) {
    return (
      <svg className="h-3.5 w-3.5 opacity-40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24" />
        <line x1="1" y1="1" x2="23" y2="23" />
      </svg>
    );
  }
  return (
    <svg className="h-3.5 w-3.5 text-muted hover:text-ink" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  );
}

/** Ordered list of all layers; clear navigation into the 3D scene. */
export function LayerList() {
  const grouping = useEarth((s) => s.grouping);
  const selectedId = useEarth((s) => s.selectedId);
  const hoveredId = useEarth((s) => s.hoveredId);
  const hidden = useEarth((s) => s.hidden);
  const select = useEarth((s) => s.select);
  const hover = useEarth((s) => s.hover);
  const toggleHidden = useEarth((s) => s.toggleHidden);
  const list = layerList(grouping);
  let lastRealm = '';

  return (
    <nav aria-label={L.title} className="flex min-h-0 flex-1 flex-col">
      <div className="border-b border-line px-3.5 pb-2.5 pt-3">
        <h2 className="text-sm font-semibold tracking-tight text-ink">
          {L.title}
        </h2>
        <p className="text-xs text-muted pt-0.5">{L.hint}</p>
      </div>

      <ul className="scroll-thin min-h-0 flex-1 overflow-y-auto p-1.5 space-y-0.5">
        {list.map((l) => {
          const group = l.realm === 'functional' ? (l.topKm > 12 ? 'atmosphere' : 'surface') : l.realm;
          const header = group !== lastRealm;
          lastRealm = group;
          const isHidden = !!hidden[l.id];
          const active = selectedId === l.id;

          return (
            <Fragment key={l.id}>
              {header && (
                <li className="label px-2 pb-1 pt-2.5 text-[11px] text-muted font-medium">
                  {L.realms[group]}
                </li>
              )}
              <li className="group flex items-center gap-1">
                <button
                  className={`flex min-h-8 min-w-0 flex-1 items-center gap-2 rounded-md px-2 text-left text-xs transition-colors ${
                    active
                      ? 'bg-accent font-semibold text-accent-ink'
                      : hoveredId === l.id
                        ? 'bg-panel2 text-ink'
                        : 'hover:bg-panel2 text-ink'
                  } ${l.variantOf ? 'pl-5' : ''}`}
                  aria-current={active ? 'true' : undefined}
                  aria-label={`${L.select} ${l.name}`}
                  onClick={() => select(l.id)}
                  onMouseEnter={() => hover(l.id)}
                  onMouseLeave={() => hover(null)}
                  onFocus={() => hover(l.id)}
                  onBlur={() => hover(null)}
                >
                  <span
                    aria-hidden
                    className="h-2.5 w-2.5 shrink-0 rounded-full border border-black/20"
                    style={{ background: l.color, opacity: isHidden ? 0.3 : 1 }}
                  />
                  <span className={`truncate ${isHidden ? 'line-through opacity-50' : ''}`}>
                    {l.name}
                  </span>
                  {l.realm === 'functional' ? (
                    <span className={`chip ml-auto !px-1.5 !text-[10px] ${active ? '!border-black/20 !bg-black/15 !text-accent-ink' : ''}`}>
                      {L.functionalTag}
                    </span>
                  ) : (
                    <span className={`ml-auto shrink-0 text-[10px] tabular-nums ${active ? 'text-accent-ink/85' : 'text-muted'}`}>
                      {Math.round(l.bottomKm - l.topKm)} km
                    </span>
                  )}
                </button>

                {(l.realm === 'interior' || l.realm === 'atmosphere' || l.id === 'ocean') && !l.variantOf && (
                  <button
                    type="button"
                    className="flex h-7 w-7 items-center justify-center rounded-md text-muted hover:bg-panel2 hover:text-ink transition-colors shrink-0"
                    aria-label={`${isHidden ? L.toggleShow : L.toggleHide} ${l.name}`}
                    title={`${isHidden ? L.toggleShow : L.toggleHide} ${l.name}`}
                    onClick={() => toggleHidden(l.id)}
                  >
                    <IconEye hidden={isHidden} />
                  </button>
                )}
              </li>
            </Fragment>
          );
        })}
      </ul>
    </nav>
  );
}
