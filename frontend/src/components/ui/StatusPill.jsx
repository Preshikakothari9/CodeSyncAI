const toneMap = {
  idle: 'border-zinc-700 text-zinc-400',
  queued: 'border-amber-400/40 text-amber-200',
  running: 'border-emerald-400/40 text-emerald-200',
  completed: 'border-emerald-400/40 text-emerald-200',
  failed: 'border-rose-400/40 text-rose-200',
  timeout: 'border-amber-400/40 text-amber-200'
};

export function StatusPill({ status }) {
  return (
    <span
      className={`inline-flex h-7 items-center gap-2 border px-3 text-xs font-medium uppercase tracking-[0.16em] ${
        toneMap[status] || toneMap.idle
      }`}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-current shadow-[0_0_14px_currentColor]" />
      {status}
    </span>
  );
}
