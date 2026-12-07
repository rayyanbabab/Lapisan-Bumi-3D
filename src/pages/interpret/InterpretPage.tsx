import { lazy, Suspense } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ui } from '@/content/ui';
import { PageTabs } from '@/ui/PageTabs';
import { QuizButton } from '@/ui/Quiz';

const FormInterp = lazy(() => import('./FormInterp'));
const ColumnInterp = lazy(() => import('./ColumnInterp'));
const EnvCatalog = lazy(() => import('./EnvCatalog'));

const T = ui.interp;
const TABS = [
  { id: 'formulir', label: T.tabs.form, Component: FormInterp },
  { id: 'kolom', label: T.tabs.column, Component: ColumnInterp },
  { id: 'katalog', label: T.tabs.catalog, Component: EnvCatalog },
] as const;

export default function InterpretPage() {
  const [params, setParams] = useSearchParams();
  // deep links: ?kolom=<id> opens the column mode, ?lingkungan=<id> the catalogue
  const wanted = params.get('mode') ?? (params.get('kolom') ? 'kolom' : params.get('lingkungan') ? 'katalog' : 'formulir');
  const active = TABS.find((t) => t.id === wanted) ?? TABS[0];
  const Active = active.Component;
  return (
    <div className="page pb-10">
      <header className="page-header flex flex-wrap items-end gap-3">
        <div className="min-w-0 flex-1 basis-full sm:basis-0">
          <h1 className="page-title">{T.title}</h1>
          <p className="mt-1 text-sm text-muted">{T.intro}</p>
        </div>
        <QuizButton module="interpret" />
      </header>
      <p role="note" className="flex items-start gap-2 rounded-lg border border-warn/40 bg-accent-soft px-3.5 py-2.5 text-sm font-medium">
        <svg viewBox="0 0 24 24" className="mt-0.5 h-4 w-4 shrink-0 text-accent" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <circle cx="12" cy="12" r="10" />
          <path d="M12 16v-4M12 8h.01" />
        </svg>
        <span>{T.disclaimer}</span>
      </p>
      <PageTabs
        label={T.title}
        tabs={TABS}
        active={active.id}
        onChange={(id) => {
          const next: Record<string, string> = { mode: id };
          const kolom = params.get('kolom');
          if (id === 'kolom' && kolom) next.kolom = kolom;
          setParams(next, { replace: true });
        }}
      />
      <div role="tabpanel" aria-label={active.label} className="mt-3">
        <Suspense fallback={<p className="text-muted">{ui.common.loading}</p>}>
          <Active />
        </Suspense>
      </div>
    </div>
  );
}
