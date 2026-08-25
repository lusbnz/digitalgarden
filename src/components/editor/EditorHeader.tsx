import React, { useState, useEffect } from 'react';
import type { NoteDocument } from '../../db/schema';
import { formatRelativeTime } from '../../lib/utils';
import { Clock, Trash2, CheckCircle2, CloudOff } from 'lucide-react';

interface EditorHeaderProps {
  note: NoteDocument;
  onTitleChange: (title: string) => void;
  onDeleteNote: (id: string) => void;
  isSaving: boolean;
}

export const EditorHeader: React.FC<EditorHeaderProps> = ({
  note,
  onTitleChange,
  onDeleteNote,
  isSaving,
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

  return (
    <div className="px-8 pt-8 pb-4 border-b border-[#e7e1d5] bg-[#faf8f5]">
      {/* Top Meta Bar */}
      <div className="flex items-center justify-between text-xs text-[#78716c] mb-4">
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

        <div className="flex items-center gap-2">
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
            className="p-1.5 text-[#a8a29e] hover:text-red-600 hover:bg-[#eae4d8] rounded transition-colors ml-2 cursor-pointer"
            title="Delete Note"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Note Title Input */}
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
  );
};
