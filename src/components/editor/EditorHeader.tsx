import React, { useState, useEffect } from 'react';
import type { NoteDocument } from '../../db/schema';
import { formatRelativeTime } from '../../lib/utils';
import {
  Clock,
  Trash2,
  CheckCircle2,
  CloudOff,
  Minimize2,
  Maximize2,
  FoldHorizontal,
} from 'lucide-react';

export type EditorWidth = 'standard' | 'wide' | 'full';

interface EditorHeaderProps {
  note: NoteDocument;
  onTitleChange: (title: string) => void;
  onDeleteNote: (id: string) => void;
  isSaving: boolean;
  contentWidth: EditorWidth;
  onChangeContentWidth: (width: EditorWidth) => void;
}

export const EditorHeader: React.FC<EditorHeaderProps> = ({
  note,
  onTitleChange,
  onDeleteNote,
  isSaving,
  contentWidth,
  onChangeContentWidth,
}) => {
  const [title, setTitle] = useState(note.title);

  useEffect(() => {
    setTitle(note.title);
  }, [note.id, note.title]);

  const handleTitleBlur = () => {
    if (title.trim() !== note.title) {
      onTitleChange(title);
    }
  };

  const handleTitleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.currentTarget.blur();
    }
  };

  const widthContainerClass =
    contentWidth === 'full'
      ? 'w-full px-6 sm:px-12'
      : contentWidth === 'wide'
      ? 'w-full max-w-5xl mx-auto px-6 sm:px-8'
      : 'w-full max-w-3xl mx-auto px-6 sm:px-8';

  return (
    <div className="w-full border-b border-[#e7e1d5] bg-[#faf8f5]">
      {/* Top Meta Bar */}
      <div className="w-full px-6 sm:px-8 pt-5 pb-3 border-b border-[#f0ece3]">
        <div className="flex items-center justify-between text-xs text-[#78716c] flex-wrap gap-2">
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1.5 bg-[#eae4d8] px-2.5 py-1 rounded-full border border-[#ded7ca]">
              <CloudOff className="w-3.5 h-3.5 text-[#466b44]" />
              <span className="font-medium text-[#466b44]">Offline-first (Dexie DB)</span>
            </div>

            <div className="flex items-center gap-1">
              <Clock className="w-3.5 h-3.5 text-[#a8a29e]" />
              <span>Updated {formatRelativeTime(note.updatedAt)}</span>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            {/* Width Mode Switcher */}
            <div className="flex items-center bg-[#eae4d8] p-0.5 rounded-lg border border-[#ded7ca]" title="Adjust content width">
              <button
                type="button"
                onClick={() => onChangeContentWidth('standard')}
                title="Normal Width (Focus reading ~768px)"
                className={`px-2 py-1 rounded-md text-xs flex items-center gap-1 transition-colors cursor-pointer ${
                  contentWidth === 'standard'
                    ? 'bg-[#faf8f5] text-[#1c1917] font-medium shadow-2xs'
                    : 'text-[#8c827a] hover:text-[#1c1917]'
                }`}
              >
                <FoldHorizontal className="w-3.5 h-3.5" />
                <span className="hidden sm:inline text-[11px]">Normal</span>
              </button>

              <button
                type="button"
                onClick={() => onChangeContentWidth('wide')}
                title="Wide Width (Code & Tables ~1024px)"
                className={`px-2 py-1 rounded-md text-xs flex items-center gap-1 transition-colors cursor-pointer ${
                  contentWidth === 'wide'
                    ? 'bg-[#faf8f5] text-[#1c1917] font-medium shadow-2xs'
                    : 'text-[#8c827a] hover:text-[#1c1917]'
                }`}
              >
                <Minimize2 className="w-3.5 h-3.5" />
                <span className="hidden sm:inline text-[11px]">Wide</span>
              </button>

              <button
                type="button"
                onClick={() => onChangeContentWidth('full')}
                title="Full Width (Edge-to-Edge)"
                className={`px-2 py-1 rounded-md text-xs flex items-center gap-1 transition-colors cursor-pointer ${
                  contentWidth === 'full'
                    ? 'bg-[#faf8f5] text-[#1c1917] font-medium shadow-2xs'
                    : 'text-[#8c827a] hover:text-[#1c1917]'
                }`}
              >
                <Maximize2 className="w-3.5 h-3.5" />
                <span className="hidden sm:inline text-[11px]">Full</span>
              </button>
            </div>

            <div className="h-4 w-[1px] bg-[#ded7ca] mx-0.5" />

            {isSaving ? (
              <span className="flex items-center gap-1 text-[#c26d41] text-xs font-mono">
                <span className="w-2 h-2 rounded-full bg-[#c26d41] animate-pulse" />
                Saving...
              </span>
            ) : (
              <span className="flex items-center gap-1 text-[#466b44] text-xs">
                <CheckCircle2 className="w-3.5 h-3.5" />
                Saved
              </span>
            )}

            <button
              type="button"
              onClick={() => {
                if (window.confirm(`Delete "${note.title}"?`)) {
                  onDeleteNote(note.id);
                }
              }}
              className="p-1.5 text-[#a8a29e] hover:text-red-600 hover:bg-[#eae4d8] rounded transition-colors cursor-pointer"
              title="Delete Note"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Note Title Input - aligned with content width */}
      <div className={`py-6 ${widthContainerClass}`}>
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          onBlur={handleTitleBlur}
          onKeyDown={handleTitleKeyDown}
          placeholder="Untitled Note"
          className="w-full bg-transparent text-3xl sm:text-4xl font-bold text-[#1c1917] placeholder-[#a8a29e] focus:outline-none border-none tracking-tight"
        />
      </div>
    </div>
  );
};
