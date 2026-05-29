import { AnimatePresence, motion } from 'framer-motion';
import { Circle, Eraser, Timer, XCircle } from 'lucide-react';
import { useEffect, useMemo, useRef } from 'react';
import { IconButton } from '../ui/IconButton.jsx';

const streamClass = {
  stdout: 'text-zinc-200',
  stderr: 'text-rose-300',
  system: 'text-emerald-300'
};

export function TerminalPanel({ entries, runState, onClear, height, onResizeStart, dragging }) {
  const scrollRef = useRef(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({
      top: scrollRef.current.scrollHeight,
      behavior: 'smooth'
    });
  }, [entries]);

  const runtimeLabel = useMemo(() => {
    if (runState.runtimeMs == null) {
      return '0ms';
    }

    return `${runState.runtimeMs}ms`;
  }, [runState.runtimeMs]);

  return (
    <section className="relative shrink-0 border-t border-white/10 bg-[#070a11]" style={{ height }}>
      <button
        type="button"
        aria-label="Resize terminal"
        onPointerDown={onResizeStart}
        className={`absolute -top-1 left-0 right-0 z-10 h-2 cursor-row-resize transition ${
          dragging ? 'bg-emerald-300/30' : 'hover:bg-emerald-300/20'
        }`}
      />

      <div className="flex h-11 items-center justify-between border-b border-white/10 px-3">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5 text-xs text-zinc-500">
            <Circle size={9} fill="#fb7185" className="text-rose-400" />
            <Circle size={9} fill="#fbbf24" className="text-amber-400" />
            <Circle size={9} fill="#6ee7b7" className="text-emerald-400" />
          </div>
          <span className="font-mono text-xs uppercase tracking-[0.18em] text-zinc-400">Output</span>
          <span className="hidden h-5 items-center gap-1.5 border border-white/10 px-2 text-xs text-zinc-500 sm:inline-flex">
            <Timer size={12} />
            {runtimeLabel}
          </span>
          {runState.exitCode !== null && runState.exitCode !== undefined && (
            <span className="hidden h-5 items-center gap-1.5 border border-white/10 px-2 text-xs text-zinc-500 sm:inline-flex">
              <XCircle size={12} />
              exit {runState.exitCode}
            </span>
          )}
        </div>

        <IconButton label="Clear terminal" onClick={onClear}>
          <Eraser size={15} />
        </IconButton>
      </div>

      <div ref={scrollRef} className="terminal-scroll h-[calc(100%-44px)] overflow-y-auto p-4 font-mono text-sm">
        <AnimatePresence initial={false}>
          {entries.length === 0 ? (
            <motion.div
              key="empty"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="text-zinc-600"
            >
              $ waiting for execution stream...
            </motion.div>
          ) : (
            entries.map((entry, index) => (
              <motion.pre
                key={`${entry.at}-${index}`}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                className={`whitespace-pre-wrap break-words ${streamClass[entry.stream] || streamClass.system}`}
              >
                <span className="select-none text-zinc-700">
                  {entry.stream === 'stderr' ? '!' : entry.stream === 'system' ? '>' : '$'}{' '}
                </span>
                {entry.data}
              </motion.pre>
            ))
          )}
        </AnimatePresence>
      </div>
    </section>
  );
}
