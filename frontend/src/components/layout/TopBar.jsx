import { AnimatePresence, motion } from 'framer-motion';
import { Command, Play, RotateCcw, SquareTerminal, Zap } from 'lucide-react';
import { StatusPill } from '../ui/StatusPill.jsx';

export function TopBar({ activeTab, runState, onRun, onReset, isRunning, socketConnected }) {
  return (
    <header className="flex h-14 shrink-0 items-center justify-between border-b border-white/10 bg-ink/80 px-4 shadow-insetLine backdrop-blur">
      <div className="flex min-w-0 items-center gap-3">
        <div className="flex h-8 w-8 items-center justify-center border border-emerald-300/20 bg-emerald-300/10 text-emerald-200 shadow-glow">
          <SquareTerminal size={17} />
        </div>
        <div className="min-w-0">
          <div className="text-sm font-semibold text-zinc-100">CodeForge Runner</div>
          <div className="truncate text-xs text-zinc-500">
            {activeTab?.title} / {activeTab?.language}
          </div>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <div className="hidden items-center gap-2 border border-white/10 bg-white/[0.03] px-3 py-1.5 text-xs text-zinc-400 md:flex">
          <Command size={14} />
          Ctrl + Enter
        </div>
        <StatusPill status={runState.status} />
        <div className="hidden items-center gap-2 text-xs text-zinc-500 sm:flex">
          <span className={socketConnected ? 'text-emerald-300' : 'text-rose-300'}>
            {socketConnected ? 'live socket' : 'offline'}
          </span>
        </div>
        <button
          type="button"
          onClick={onReset}
          className="inline-flex h-9 items-center gap-2 border border-white/10 px-3 text-sm text-zinc-300 transition hover:border-white/20 hover:bg-white/[0.06] hover:text-white"
        >
          <RotateCcw size={15} />
          Reset
        </button>
        <button
          type="button"
          onClick={onRun}
          disabled={isRunning}
          className="relative inline-flex h-9 min-w-28 items-center justify-center gap-2 overflow-hidden bg-emerald-300 px-4 text-sm font-semibold text-ink transition hover:bg-emerald-200 disabled:cursor-wait disabled:bg-emerald-300/50"
        >
          <AnimatePresence mode="wait" initial={false}>
            {isRunning ? (
              <motion.span
                key="running"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                className="inline-flex items-center gap-2"
              >
                <Zap size={15} className="animate-pulse" />
                Running
              </motion.span>
            ) : (
              <motion.span
                key="run"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                className="inline-flex items-center gap-2"
              >
                <Play size={15} fill="currentColor" />
                Run
              </motion.span>
            )}
          </AnimatePresence>
        </button>
      </div>
    </header>
  );
}
