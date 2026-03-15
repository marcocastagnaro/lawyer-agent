import { useEffect, useRef } from 'react';

export default function ResultPanel({ downloadUrl, onReset }) {
  const linkRef = useRef(null);

  // Auto-trigger download on mount
  useEffect(() => {
    if (downloadUrl && linkRef.current) {
      linkRef.current.click();
    }
  }, [downloadUrl]);

  const handleDownload = () => {
    if (linkRef.current) linkRef.current.click();
  };

  return (
    <div className="w-full rounded-xl border border-emerald-500/30 bg-emerald-500/5 p-6">
      {/* Hidden auto-download anchor */}
      <a
        ref={linkRef}
        href={downloadUrl}
        download="informe-jurisprudencia-laboral.pdf"
        className="hidden"
        aria-hidden="true"
      />

      {/* Success header */}
      <div className="mb-6 flex items-start gap-4">
        <div className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-full bg-emerald-500/20">
          <CheckCircleIcon />
        </div>
        <div>
          <h3 className="text-lg font-semibold text-emerald-400">Informe generado exitosamente</h3>
          <p className="mt-1 text-sm text-slate-400">
            El agente completó la investigación de jurisprudencia laboral argentina. El PDF incluye
            fallos, citas y URLs verificables.
          </p>
        </div>
      </div>

      {/* Info cards */}
      <div className="mb-6 grid grid-cols-3 gap-3">
        <InfoCard icon={<GavelIcon />} label="Fuentes consultadas" value="SAIJ · CNAT · CSJN" />
        <InfoCard icon={<BookIcon />} label="Normativa" value="LCT y convenios colectivos" />
        <InfoCard icon={<ShieldIcon />} label="Formato" value="PDF profesional descargable" />
      </div>

      {/* Action buttons */}
      <div className="flex flex-col gap-3 sm:flex-row">
        <button
          onClick={handleDownload}
          className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-gold-500 px-6 py-3.5 text-sm font-semibold text-navy-900 transition-all hover:bg-gold-400 focus:outline-none focus:ring-2 focus:ring-gold-500 focus:ring-offset-2 focus:ring-offset-navy-800 active:scale-95"
        >
          <DownloadIcon />
          Descargar Informe PDF
        </button>

        <button
          onClick={onReset}
          className="flex items-center justify-center gap-2 rounded-xl border border-slate-600 px-6 py-3.5 text-sm font-medium text-slate-300 transition-all hover:border-slate-500 hover:text-slate-200 focus:outline-none focus:ring-2 focus:ring-slate-500 focus:ring-offset-2 focus:ring-offset-navy-800"
        >
          <RefreshIcon />
          Nueva consulta
        </button>
      </div>
    </div>
  );
}

function InfoCard({ icon, label, value }) {
  return (
    <div className="rounded-lg border border-navy-600 bg-navy-900/50 p-3">
      <div className="mb-1.5 text-slate-400">{icon}</div>
      <p className="text-xs text-slate-500">{label}</p>
      <p className="text-xs font-medium text-slate-300">{value}</p>
    </div>
  );
}

function CheckCircleIcon() {
  return (
    <svg className="h-6 w-6 text-emerald-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
    </svg>
  );
}

function DownloadIcon() {
  return (
    <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
    </svg>
  );
}

function RefreshIcon() {
  return (
    <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
    </svg>
  );
}

function GavelIcon() {
  return (
    <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M3 6l9-3 9 3M3 6v12l9 3 9-3V6" />
    </svg>
  );
}

function BookIcon() {
  return (
    <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
    </svg>
  );
}

function ShieldIcon() {
  return (
    <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
    </svg>
  );
}
