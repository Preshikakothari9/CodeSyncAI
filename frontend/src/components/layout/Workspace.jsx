import { CodeEditor } from '../editor/CodeEditor.jsx';
import { EditorTabs } from '../editor/EditorTabs.jsx';
import { TerminalPanel } from '../terminal/TerminalPanel.jsx';

export function Workspace({
  tabs,
  activeTab,
  activeTabId,
  monacoLanguage,
  terminal,
  onSelectTab,
  onCloseTab,
  onCodeChange,
  onRun
}) {
  return (
    <main className="flex min-w-0 flex-1 flex-col bg-panel">
      <EditorTabs tabs={tabs} activeTabId={activeTabId} onSelect={onSelectTab} onClose={onCloseTab} />
      <div className="min-h-0 flex-1">
        <CodeEditor
          value={activeTab.code}
          language={monacoLanguage}
          onChange={onCodeChange}
          onRun={onRun}
        />
      </div>
      <TerminalPanel {...terminal} />
    </main>
  );
}
