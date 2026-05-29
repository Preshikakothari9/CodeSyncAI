import { motion } from 'framer-motion';
import { Braces, Cpu, FileCode2, Plus } from 'lucide-react';

const icons = {
  javascript: Braces,
  python: FileCode2,
  cpp: Cpu,
  java: FileCode2
};

export function Sidebar({ languages, activeLanguage, onLanguageChange, onNewTab }) {
  return (
    <aside className="flex w-64 shrink-0 flex-col border-r border-white/10 bg-[#080b12]">
      <div className="border-b border-white/10 px-4 py-4">
        <div className="text-xs uppercase tracking-[0.24em] text-zinc-500">Runtime</div>
        <div className="mt-1 text-sm text-zinc-200">Isolated Docker runners</div>
      </div>

      <div className="flex-1 space-y-1 overflow-y-auto p-2">
        {languages.map((language) => {
          const Icon = icons[language.id] || FileCode2;
          const active = activeLanguage === language.id;

          return (
            <button
              key={language.id}
              type="button"
              onClick={() => onLanguageChange(language.id)}
              className="group relative flex w-full items-center gap-3 px-3 py-2.5 text-left text-sm transition hover:bg-white/[0.05]"
            >
              {active && (
                <motion.span
                  layoutId="language-active"
                  className="absolute inset-0 border border-white/10 bg-white/[0.06]"
                  transition={{ type: 'spring', stiffness: 380, damping: 34 }}
                />
              )}
              <span
                className="relative flex h-8 w-8 items-center justify-center border border-white/10 bg-black/20"
                style={{ color: language.accent }}
              >
                <Icon size={16} />
              </span>
              <span className="relative min-w-0 flex-1">
                <span className="block truncate font-medium text-zinc-200">{language.label}</span>
                <span className="block truncate text-xs text-zinc-500">{language.fileName}</span>
              </span>
            </button>
          );
        })}
      </div>

      <div className="border-t border-white/10 p-3">
        <button
          type="button"
          onClick={onNewTab}
          className="flex h-10 w-full items-center justify-center gap-2 border border-white/10 text-sm text-zinc-300 transition hover:border-emerald-300/30 hover:bg-emerald-300/10 hover:text-emerald-100"
        >
          <Plus size={16} />
          New scratch
        </button>
      </div>
    </aside>
  );
}
