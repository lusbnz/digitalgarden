import React, { useState } from 'react';
import type { NoteDocument } from '../../db/schema';
import { extractPlainText, getReadingStats } from '../../lib/utils';
import { Copy, Check, BookOpen } from 'lucide-react';

interface EditorFooterProps {
  note: NoteDocument;
}

export const EditorFooter: React.FC<EditorFooterProps> = ({ note }) => {
  const [copied, setCopied] = useState(false);

  const plainText = extractPlainText(note.content);
  const stats = getReadingStats(plainText);

  const handleCopyNote = () => {
    navigator.clipboard.writeText(`# ${note.title}\n\n${plainText}`);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="px-8 py-3 border-t border-[#e7e1d5] bg-[#faf8f5] flex items-center justify-between text-xs text-[#8c827a]">
      <div className="flex items-center gap-4">
        <div className="flex items-center gap-1.5">
          <BookOpen className="w-3.5 h-3.5 text-[#a8a29e]" />
          <span>
            {stats.words} {stats.words === 1 ? 'word' : 'words'} · {stats.characters} chars
          </span>
        </div>
        <span className="hidden sm:inline-block text-[#ded7ca]">|</span>
        <span className="hidden sm:inline-block">~{stats.minutes} min read</span>
      </div>

      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={handleCopyNote}
          className="flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[#78716c] hover:text-[#1c1917] hover:bg-[#eae4d8] transition-colors cursor-pointer border border-[#e7e1d5]"
          title="Copy plain text note content"
        >
          {copied ? (
            <>
              <Check className="w-3 h-3 text-[#466b44]" />
              <span className="text-[#466b44]">Copied!</span>
            </>
          ) : (
            <>
              <Copy className="w-3 h-3" />
              <span>Copy Note</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
};
