import CaseForm from './components/CaseForm';
import StatusTracker from './components/StatusTracker';
import ResultPanel from './components/ResultPanel';
import { useResearch } from './hooks/useResearch';

export default function App() {
  const { status, progress, downloadUrl, error, submit, reset } = useResearch();

  const isLoading = status === 'loading';
  const isSuccess = status === 'success';
  const isError = status === 'error';

  return (
    <div className="min-h-screen bg-navy-900 text-slate-100 flex flex-col">
      {/* ── Header ──────────────────────────────────────────────────────── */}
      <header className="border-b border-navy-700 bg-navy-800/80 backdrop-blur-sm sticky top-0 z-10">
        <div className="mx-auto max-w-4xl px-6 py-4 flex items-center gap-4">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-gold-500/20 flex-shrink-0">
            <ScalesIcon />
          </div>
          <div>
            <h1 className="text-base font-bold text-slate-100 leading-tight">
              Agente de Jurisprudencia Laboral
            </h1>
            <p className="text-xs text-gold-500 font-medium tracking-wide">
              República Argentina · SAIJ · CNAT · CSJN
            </p>
          </div>
          <div className="ml-auto hidden sm:flex items-center gap-2">
            <StatusBadge status={status} />
          </div>
        </div>
      </header>

      {/* ── Main ────────────────────────────────────────────────────────── */}
      <main className="flex-1 mx-auto w-full max-w-4xl px-6 py-10 flex flex-col gap-6">

        {/* Intro card — only shown when idle */}
        {status === 'idle' && (
          <div className="rounded-xl border border-navy-700 bg-navy-800/40 p-6">
            <div className="flex items-start gap-4">
              <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-lg bg-gold-500/10 border border-gold-500/20">
                <InfoIcon />
              </div>
              <div>
                <h2 className="text-sm font-semibold text-slate-200 mb-1">
                  Investigación automatizada de jurisprudencia
                </h2>
                <p className="text-sm text-slate-400 leading-relaxed">
                  Describí el caso laboral y el agente buscará automáticamente fallos relevantes en{' '}
                  <span className="text-gold-400">SAIJ</span>,{' '}
                  <span className="text-gold-400">CNAT</span>,{' '}
                  <span className="text-gold-400">CSJN</span> y otras fuentes jurídicas oficiales.
                  Recibirás un informe PDF profesional con citas y URLs verificables.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Case input form */}
        <section className="rounded-xl border border-navy-700 bg-navy-800/60 p-6 backdrop-blur-sm">
          <h2 className="mb-4 text-sm font-semibold uppercase tracking-widest text-gold-500">
            Descripción del caso
          </h2>
          <CaseForm onSubmit={submit} isLoading={isLoading} />
        </section>

        {/* Progress tracker */}
        {isLoading && progress.length > 0 && (
          <StatusTracker progress={progress} />
        )}

        {/* Error state */}
        {isError && (
          <div className="rounded-xl border border-red-500/30 bg-red-500/5 p-5 flex items-start gap-3">
            <div className="flex-shrink-0 mt-0.5">
              <ExclamationIcon />
            </div>
            <div className="flex-1">
              <p className="text-sm font-semibold text-red-400 mb-1">Error en la investigación</p>
              <p className="text-sm text-slate-400">{error}</p>
              <button
                onClick={reset}
                className="mt-3 text-xs text-gold-400 hover:text-gold-300 underline"
              >
                Intentar nuevamente
              </button>
            </div>
          </div>
        )}

        {/* Result panel */}
        {isSuccess && (
          <ResultPanel downloadUrl={downloadUrl} onReset={reset} />
        )}
      </main>

      {/* ── Footer ──────────────────────────────────────────────────────── */}
      <footer className="border-t border-navy-700 bg-navy-800/40 py-4 px-6">
        <p className="text-center text-xs text-slate-500 max-w-4xl mx-auto">
          Este informe es generado por inteligencia artificial y tiene carácter orientativo.{' '}
          <strong className="text-slate-400">Verificar todos los fallos en las fuentes originales</strong>{' '}
          antes de su uso profesional. No constituye asesoramiento jurídico.
        </p>
      </footer>
    </div>
  );
}

function StatusBadge({ status }) {
  const config = {
    idle: { color: 'bg-slate-500', label: 'Listo' },
    loading: { color: 'bg-amber-500 animate-pulse', label: 'Investigando' },
    success: { color: 'bg-emerald-500', label: 'Completado' },
    error: { color: 'bg-red-500', label: 'Error' },
  };
  const { color, label } = config[status] || config.idle;

  return (
    <span className="flex items-center gap-1.5 rounded-full border border-navy-600 bg-navy-700 px-3 py-1 text-xs text-slate-300">
      <span className={`h-1.5 w-1.5 rounded-full ${color}`} />
      {label}
    </span>
  );
}

function ScalesIcon() {
  return (
    <svg className="h-5 w-5 text-gold-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M3 6l9-3 9 3M3 6v12l9 3 9-3V6M12 3v18" />
    </svg>
  );
}

function InfoIcon() {
  return (
    <svg className="h-5 w-5 text-gold-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
    </svg>
  );
}

function ExclamationIcon() {
  return (
    <svg className="h-5 w-5 text-red-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
    </svg>
  );
}
