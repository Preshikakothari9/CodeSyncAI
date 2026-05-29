import { FileCode2, X } from 'lucide-react';

export function EditorTabs({ tabs, activeTabId, onSelect, onClose }) {
  return (
    <div className="flex h-11 shrink-0 items-center overflow-x-auto border-b border-white/10 bg-[#090d15]">
      {tabs.map((tab) => {
        const active = tab.id === activeTabId;

        return (
          <button
            key={tab.id}
            type="button"
            onClick={() => onSelect(tab.id)}
            className={`group flex h-11 min-w-40 max-w-56 items-center gap-2 border-r border-white/10 px-3 text-sm transition ${
              active ? 'bg-panel text-zinc-100' : 'text-zinc-500 hover:bg-white/[0.04] hover:text-zinc-200'
            }`}
          >
            <FileCode2 size={14} />
            <span className="min-w-0 flex-1 truncate text-left">{tab.title}</span>
            {tabs.length > 1 && (
              <span
                role="button"
                tabIndex={0}
                aria-label={`Close ${tab.title}`}
                onClick={(event) => {
                  event.stopPropagation();
                  onClose(tab.id);
                }}
                onKeyDown={(event) => {
                  if (event.key === 'Enter' || event.key === ' ') {
                    event.preventDefault();
                    event.stopPropagation();
                    onClose(tab.id);
                  }
                }}
                className="flex h-6 w-6 items-center justify-center text-zinc-600 opacity-0 transition hover:bg-white/10 hover:text-zinc-200 group-hover:opacity-100"
              >
                <X size={13} />
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
