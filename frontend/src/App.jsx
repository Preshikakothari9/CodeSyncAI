import { useCallback, useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { TopBar } from './components/layout/TopBar.jsx';
import { Sidebar } from './components/layout/Sidebar.jsx';
import { Workspace } from './components/layout/Workspace.jsx';
import { fallbackLanguages } from './data/fallbackLanguages.js';
import { fetchLanguages } from './lib/api.js';
import { useExecution } from './hooks/useExecution.js';
import { useResizablePanels } from './hooks/useResizablePanels.js';

const makeTab = (language, index) => ({
  id: `tab-${Date.now()}-${index}`,
  title: language.fileName,
  language: language.id,
  code: language.sample
});

export default function App() {
  const [languages, setLanguages] = useState(fallbackLanguages);
  const [tabs, setTabs] = useState([makeTab(fallbackLanguages[0], 0)]);
  const [activeTabId, setActiveTabId] = useState('tab-boot');
  const [stdin, setStdin] = useState('');
  const { entries, runState, socketState, run, clear } = useExecution();
  const panels = useResizablePanels({ initial: 300 });

  useEffect(() => {
    const bootTab = makeTab(fallbackLanguages[0], 0);
    setTabs([bootTab]);
    setActiveTabId(bootTab.id);
  }, []);

  useEffect(() => {
    fetchLanguages()
      .then((nextLanguages) => {
        if (Array.isArray(nextLanguages) && nextLanguages.length > 0) {
          setLanguages(nextLanguages);
        }
      })
      .catch(() => {
        setLanguages(fallbackLanguages);
      });
  }, []);

  const activeTab = useMemo(
    () => tabs.find((tab) => tab.id === activeTabId) || tabs[0],
    [activeTabId, tabs]
  );

  const activeLanguage = useMemo(
    () => languages.find((language) => language.id === activeTab?.language) || languages[0],
    [activeTab?.language, languages]
  );

  const isRunning = runState.status === 'queued' || runState.status === 'running';

  const updateActiveTab = useCallback(
    (updater) => {
      setTabs((current) =>
        current.map((tab) => (tab.id === activeTabId ? { ...tab, ...updater(tab) } : tab))
      );
    },
    [activeTabId]
  );

  const handleLanguageChange = useCallback(
    (languageId) => {
      const nextLanguage = languages.find((language) => language.id === languageId);
      const currentLanguage = languages.find((language) => language.id === activeTab.language);
      if (!nextLanguage) {
        return;
      }

      updateActiveTab((tab) => {
        const untouched = !tab.code.trim() || tab.code === currentLanguage?.sample;
        return {
          language: nextLanguage.id,
          title: nextLanguage.fileName,
          code: untouched ? nextLanguage.sample : tab.code
        };
      });
    },
    [activeTab.language, languages, updateActiveTab]
  );

  const handleNewTab = useCallback(() => {
    const next = makeTab(activeLanguage, tabs.length);
    setTabs((current) => [...current, next]);
    setActiveTabId(next.id);
  }, [activeLanguage, tabs.length]);

  const handleCloseTab = useCallback(
    (tabId) => {
      setTabs((current) => {
        const index = current.findIndex((tab) => tab.id === tabId);
        const next = current.filter((tab) => tab.id !== tabId);

        if (activeTabId === tabId) {
          setActiveTabId(next[Math.max(0, index - 1)]?.id || next[0]?.id);
        }

        return next.length ? next : current;
      });
    },
    [activeTabId]
  );

  const handleRun = useCallback(() => {
    if (!activeTab || isRunning) {
      return;
    }

    run({
      language: activeTab.language,
      code: activeTab.code,
      stdin
    });
  }, [activeTab, isRunning, run, stdin]);

  const resetActive = useCallback(() => {
    updateActiveTab(() => ({ code: activeLanguage.sample, title: activeLanguage.fileName }));
    clear();
  }, [activeLanguage.fileName, activeLanguage.sample, clear, updateActiveTab]);

  useEffect(() => {
    const onKeyDown = (event) => {
      if ((event.ctrlKey || event.metaKey) && event.key === 'Enter') {
        event.preventDefault();
        handleRun();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleRun]);

  return (
    <div className="h-screen overflow-hidden bg-ink text-zinc-100">
      <div className="pointer-events-none fixed inset-0 bg-[radial-gradient(circle_at_40%_-20%,rgba(110,231,183,0.12),transparent_34%),linear-gradient(180deg,rgba(255,255,255,0.035),transparent_32%)]" />
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.38, ease: 'easeOut' }}
        className="relative flex h-full flex-col"
      >
        <TopBar
          activeTab={activeTab}
          runState={runState}
          onRun={handleRun}
          onReset={resetActive}
          isRunning={isRunning}
          socketConnected={socketState.connected}
        />

        <div className="flex min-h-0 flex-1">
          <Sidebar
            languages={languages}
            activeLanguage={activeLanguage.id}
            onLanguageChange={handleLanguageChange}
            onNewTab={handleNewTab}
          />

          <div className="flex min-w-0 flex-1 flex-col">
            <Workspace
              tabs={tabs}
              activeTab={activeTab}
              activeTabId={activeTabId}
              monacoLanguage={activeLanguage.monacoLanguage}
              onSelectTab={setActiveTabId}
              onCloseTab={handleCloseTab}
              onCodeChange={(code) => updateActiveTab(() => ({ code }))}
              onRun={handleRun}
              terminal={{
                entries,
                runState,
                onClear: clear,
                height: panels.height,
                onResizeStart: panels.startDragging,
                dragging: panels.dragging
              }}
            />

            <div className="flex h-24 shrink-0 items-start gap-3 border-t border-white/10 bg-[#080b12] px-3 py-3">
              <label
                className="pt-2 font-mono text-xs uppercase tracking-[0.18em] text-zinc-500"
                htmlFor="stdin"
              >
                stdin
              </label>
              <textarea
                id="stdin"
                value={stdin}
                onChange={(event) => setStdin(event.target.value)}
                placeholder={'optional input passed to the process\nexample:\n5\n6'}
                spellCheck="false"
                className="h-full min-w-0 flex-1 resize-none border border-white/10 bg-black/20 px-3 py-2 font-mono text-xs leading-5 text-zinc-300 outline-none transition placeholder:text-zinc-700 focus:border-emerald-300/40"
              />
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
