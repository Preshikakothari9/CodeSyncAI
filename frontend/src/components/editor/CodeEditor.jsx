import Editor from '@monaco-editor/react';
import { useEffect, useRef } from 'react';

const defineTheme = (monaco) => {
  monaco.editor.defineTheme('codeforge-dark', {
    base: 'vs-dark',
    inherit: true,
    rules: [
      { token: 'comment', foreground: '6b7280', fontStyle: 'italic' },
      { token: 'keyword', foreground: '93c5fd' },
      { token: 'number', foreground: 'fbbf24' },
      { token: 'string', foreground: '86efac' },
      { token: 'type.identifier', foreground: 'c4b5fd' }
    ],
    colors: {
      'editor.background': '#0b0f18',
      'editor.foreground': '#e5e7eb',
      'editorCursor.foreground': '#6ee7b7',
      'editor.lineHighlightBackground': '#111827',
      'editorLineNumber.foreground': '#4b5563',
      'editorLineNumber.activeForeground': '#d1d5db',
      'editor.selectionBackground': '#1f6f5b66',
      'editor.inactiveSelectionBackground': '#1f2937',
      'editorIndentGuide.background1': '#1f2937',
      'editorIndentGuide.activeBackground1': '#374151',
      'editorSuggestWidget.background': '#0f172a',
      'editorSuggestWidget.border': '#1f2937',
      'editorWidget.background': '#0f172a'
    }
  });
};

export function CodeEditor({ value, language, onChange, onRun }) {
  const onRunRef = useRef(onRun);

  useEffect(() => {
    onRunRef.current = onRun;
  }, [onRun]);

  return (
    <Editor
      theme="codeforge-dark"
      language={language}
      value={value}
      beforeMount={defineTheme}
      onChange={(next) => onChange(next || '')}
      onMount={(editor, monaco) => {
        const runBinding = monaco.KeyMod.CtrlCmd | monaco.KeyCode.Enter;

        editor.addCommand(runBinding, () => {
          onRunRef.current?.();
        });

        editor.addAction({
          id: 'codeforge-run',
          label: 'Run Code',
          keybindings: [runBinding],
          precondition: null,
          keybindingContext: null,
          contextMenuGroupId: 'navigation',
          contextMenuOrder: 1.5,
          run: () => onRunRef.current?.()
        });

        editor.focus();
      }}
      options={{
        automaticLayout: true,
        fontFamily: 'JetBrains Mono, Fira Code, Consolas, monospace',
        fontLigatures: true,
        fontSize: 14,
        lineHeight: 22,
        minimap: { enabled: false },
        scrollBeyondLastLine: false,
        cursorBlinking: 'smooth',
        cursorSmoothCaretAnimation: 'on',
        smoothScrolling: true,
        padding: { top: 18, bottom: 18 },
        bracketPairColorization: { enabled: true },
        guides: { bracketPairs: true, indentation: true },
        renderLineHighlight: 'all',
        overviewRulerBorder: false,
        tabSize: 2,
        wordWrap: 'on'
      }}
    />
  );
}
