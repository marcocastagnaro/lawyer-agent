export default function StatusTracker({ progress }) {
  return (
    <div className="w-full rounded-xl border border-navy-600 bg-navy-900/60 p-6 backdrop-blur-sm">
      <div className="mb-4 flex items-center gap-3">
        <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gold-500/20">
          <PulsingDot />
        </div>
        <div>
          <p className="text-sm font-semibold text-slate-200">Agente en ejecución</p>
          <p className="text-xs text-slate-500">Investigando jurisprudencia laboral...</p>
        </div>
      </div>

      <div className="space-y-2.5">
        {progress.map((step, i) => (
          <StepRow
            key={step}
            step={step}
            isActive={i === progress.length - 1}
            isDone={i < progress.length - 1}
          />
        ))}

        {/* Placeholder next step indicator */}
        <div className="flex items-center gap-3 opacity-30">
          <div className="h-5 w-5 flex-shrink-0 rounded-full border border-slate-600" />
          <div className="h-3 w-32 rounded-full bg-slate-700" />
        </div>
      </div>

      {/* Animated progress bar */}
      <div className="mt-5 h-1 overflow-hidden rounded-full bg-navy-800">
        <div
          className="h-full rounded-full bg-gradient-to-r from-gold-600 to-gold-400 transition-all duration-1000"
          style={{ width: `${Math.min((progress.length / 9) * 100, 95)}%` }}
        />
      </div>
    </div>
  );
}

function StepRow({ step, isActive, isDone }) {
  return (
    <div className={`flex items-center gap-3 ${isActive ? 'opacity-100' : isDone ? 'opacity-60' : 'opacity-30'}`}>
      <div className="flex-shrink-0">
        {isDone ? (
          <CheckIcon />
        ) : isActive ? (
          <SpinnerIcon />
        ) : (
          <div className="h-5 w-5 rounded-full border border-slate-600" />
        )}
      </div>
      <span
        className={`text-sm ${
          isActive ? 'font-medium text-gold-400' : isDone ? 'text-slate-300' : 'text-slate-500'
        }`}
      >
        {step}
      </span>
    </div>
  );
}

function PulsingDot() {
  return (
    <span className="relative flex h-3 w-3">
      <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-gold-400 opacity-75" />
      <span className="relative inline-flex h-3 w-3 rounded-full bg-gold-500" />
    </span>
  );
}

function SpinnerIcon() {
  return (
    <svg className="h-5 w-5 animate-spin text-gold-400" fill="none" viewBox="0 0 24 24">
      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
      <path
        className="opacity-75"
        fill="currentColor"
        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
      />
    </svg>
  );
}

function CheckIcon() {
  return (
    <div className="flex h-5 w-5 items-center justify-center rounded-full bg-emerald-500/20">
      <svg className="h-3 w-3 text-emerald-400" viewBox="0 0 20 20" fill="currentColor">
        <path
          fillRule="evenodd"
          d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
          clipRule="evenodd"
        />
      </svg>
    </div>
  );
}
