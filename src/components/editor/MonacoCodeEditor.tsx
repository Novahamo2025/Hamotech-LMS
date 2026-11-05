import React from 'react';
import Editor, { OnMount } from '@monaco-editor/react';
import { Loader2 } from 'lucide-react';

interface MonacoCodeEditorProps {
  code: string;
  onChange: (value: string | undefined) => void;
  language?: string;
  theme?: 'vs-dark' | 'light';
  readOnly?: boolean;
  height?: string;
}

export const MonacoCodeEditor: React.FC<MonacoCodeEditorProps> = ({
  code,
  onChange,
  language = 'python',
  theme = 'vs-dark',
  readOnly = false,
  height = '320px',
}) => {
  const handleEditorDidMount: OnMount = (editor, monaco) => {
    // Configure editor preferences
    editor.updateOptions({
      fontSize: 13,
      lineHeight: 20,
      fontFamily: "'JetBrains Mono', 'Fira Code', 'Consolas', monospace",
      minimap: { enabled: false },
      scrollBeyondLastLine: false,
      tabSize: 4,
      renderLineHighlight: 'all',
      automaticLayout: true,
      readOnly,
      smoothScrolling: true,
      cursorBlinking: 'smooth',
    });
  };

  return (
    <div className="w-full rounded-xl overflow-hidden border border-gray-800 shadow-inner bg-[#1E1E1E]">
      <Editor
        height={height}
        language={language}
        theme={theme}
        value={code}
        onChange={onChange}
        onMount={handleEditorDidMount}
        loading={
          <div className="flex items-center justify-center h-48 bg-[#1E1E1E] text-gray-400 gap-2 text-xs">
            <Loader2 className="w-4 h-4 animate-spin text-[#D92332]" />
            Loading Python Code Sandbox...
          </div>
        }
        options={{
          minimap: { enabled: false },
          formatOnPaste: true,
          formatOnType: true,
        }}
      />
    </div>
  );
};
