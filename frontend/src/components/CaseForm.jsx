import { useState, useCallback } from 'react';

const MIN_CHARS = 20;
const MAX_CHARS = 3000;

export default function CaseForm({ onSubmit, isLoading }) {
  const [text, setText] = useState('');

  const charCount = text.length;
  const isTooShort = charCount < MIN_CHARS;
  const isTooLong = charCount > MAX_CHARS;
  const isDisabled = isLoading || isTooShort || isTooLong;

  const handleSubmit = useCallback(
    (e) => {
      e?.preventDefault();
      if (!isDisabled) onSubmit(text);
    },
    [isDisabled, onSubmit, text]
  );

  const handleKeyDown = useCallback(
    (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
        handleSubmit();
      }
    },
    [handleSubmit]
  );

  const charColor = isTooLong
    ? 'text-red-400'
    : charCount > MAX_CHARS * 0.85
    ? 'text-yellow-400'
    : 'text-slate-400';

  return (
    <form onSubmit={handleSubmit} className="w-full">
      <div className="relative">
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={handleKeyDown}
          disabled={isLoading}
          placeholder="Describí el caso laboral en detalle...

Ejemplo: Despido sin causa de trabajador con 5 años de antigüedad en empresa de logística. El empleador invoca reestructuración pero el trabajador sospecha que el verdadero motivo es su participación sindical. Buscar jurisprudencia sobre despido discriminatorio, inversión de la carga probatoria y multas del art. 275 LCT."
          rows={8}
          className="w-full rounded-xl border border-navy-600 bg-navy-900 px-5 py-4 text-slate-100 placeholder-slate-500 focus:border-gold-500 focus:outline-none focus:ring-1 focus:ring-gold-500 resize-none transition-colors disabled:opacity-50 disabled:cursor-not-allowed text-sm leading-relaxed"
        />

        {/* Character counter */}
        <div className={`absolute bottom-3 right-4 text-xs font-mono ${charColor}`}>
          {charCount.toLocaleString('es-AR')}/{MAX_CHARS.toLocaleString('es-AR')}
        </div>
      </div>

      {/* Validation feedback */}
      <div className="mt-2 h-5">
        {isTooLong && (
          <p className="text-xs text-red-400">
            Superaste el límite de {MAX_CHARS} caracteres
          </p>
        )}
        {!isTooLong && isTooShort && charCount > 0 && (
          <p className="text-xs text-slate-500">
            Mínimo {MIN_CHARS - charCount} caracteres más
          </p>
        )}
      </div>

      <div className="mt-4 flex items-center justify-between gap-4">
        <p className="text-xs text-slate-500">
          Tip: <kbd className="rounded bg-navy-700 px-1.5 py-0.5 text-slate-400 font-mono">Ctrl+Enter</kbd> para enviar
        </p>

        <button
          type="submit"
          disabled={isDisabled}
          className="flex items-center gap-2 rounded-xl bg-gold-500 px-6 py-3 text-sm font-semibold text-navy-900 transition-all hover:bg-gold-400 focus:outline-none focus:ring-2 focus:ring-gold-500 focus:ring-offset-2 focus:ring-offset-navy-800 disabled:opacity-40 disabled:cursor-not-allowed active:scale-95"
        >
          {isLoading ? (
            <>
              <SpinnerIcon />
              Investigando...
            </>
          ) : (
            <>
              <SearchIcon />
              Investigar Jurisprudencia
            </>
          )}
        </button>
      </div>
    </form>
  );
}

function SearchIcon() {
  return (
    <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
    </svg>
  );
}

function SpinnerIcon() {
  return (
    <svg className="h-4 w-4 animate-spin" fill="none" viewBox="0 0 24 24">
      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
    </svg>
  );
}
