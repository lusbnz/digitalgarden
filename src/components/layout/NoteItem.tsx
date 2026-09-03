import React from 'react';
import type { NoteDocument } from '../../db/schema';
import { formatRelativeTime, extractPlainText } from '../../lib/utils';
import { FileCode, FileText, Trash2, Pin, Copy, Lock, Columns2 } from 'lucide-react';

interface NoteItemProps {
  note: NoteDocument;
  isActive: boolean;
  isSplitActive?: boolean;
  onSelect: (id: string) => void;
  onOpenSplit?: (id: string, e: React.MouseEvent) => void;
  onDelete: (id: string, e: React.MouseEvent) => void;
  onTogglePin?: (id: string, currentPinned?: boolean, e?: React.MouseEvent) => void;
  onDuplicate?: (id: string, e: React.MouseEvent) => void;
}

export const NoteItem: React.FC<NoteItemProps> = ({
  note,
  isActive,
  isSplitActive = false,
  onSelect,
  onOpenSplit,
  onDelete,
  onTogglePin,
  onDuplicate,
}) => {
  const isCodeHeavy = note.content.includes('"type":"codeBlock"');
  const previewText = extractPlainText(note.content);

  return (
    <div
      role="button"
      tabIndex={0}
      draggable={true}
      onDragStart={(e) => {
        e.dataTransfer.setData('text/plain', note.id);
        e.dataTransfer.setData('application/json', JSON.stringify({ noteId: note.id, folderId: note.folderId }));
        e.dataTransfer.effectAllowed = 'move';
      }}
      onClick={() => onSelect(note.id)}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          onSelect(note.id);
        }
      }}
      className={`group relative flex flex-col px-3 py-2 rounded-lg text-sm transition-all duration-150 cursor-grab active:cursor-grabbing select-none mb-1 ${
        isActive
          ? 'bg-[#ded7c9] text-[#1c1917] font-medium shadow-xs border border-[#cfc6b5]'
          : isSplitActive
          ? 'bg-[#ede7dc] text-[#1c1917] font-medium border border-[#ded7ca]'
          : 'text-[#57534e] hover:bg-[#eae4d8] hover:text-[#1c1917] border border-transparent'
      }`}
    >
      {/* Active Indicator Pills */}
      {isActive && (
        <span className="absolute left-0 top-2 bottom-2 w-1 bg-[#c26d41] rounded-r-full" />
      )}
      {!isActive && isSplitActive && (
        <span className="absolute left-0 top-2 bottom-2 w-1 bg-[#8c827a] rounded-r-full" />
      )}

      {/* Top Row: Icon + Title + Action buttons */}
      <div className="flex items-center justify-between gap-2 min-w-0">
        <div className="flex items-center gap-2 min-w-0 flex-1">
          {isCodeHeavy ? (
            <FileCode
              className={`w-3.5 h-3.5 shrink-0 ${
                isActive ? 'text-[#ad5a2d]' : 'text-[#a8a29e] group-hover:text-[#78716c]'
              }`}
            />
          ) : (
            <FileText
              className={`w-3.5 h-3.5 shrink-0 ${
                isActive ? 'text-[#ad5a2d]' : 'text-[#a8a29e] group-hover:text-[#78716c]'
              }`}
            />
          )}
          <span className="truncate text-xs sm:text-[13px] font-medium leading-snug">
            {note.title || 'Untitled Note'}
          </span>
          {note.isLocked && (
            <span title="Password Protected">
              <Lock className="w-3 h-3 text-[#ad5a2d] shrink-0" />
            </span>
          )}
        </div>

        {/* Action icons */}
        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
          {onOpenSplit && (
            <button
              type="button"
              title="Mở ở khung bên phải (Split View)"
              onClick={(e) => {
                e.stopPropagation();
                onOpenSplit(note.id, e);
              }}
              className="p-1 text-[#8c827a] hover:text-[#ad5a2d] hover:bg-[#ded7c9] rounded transition-colors"
            >
              <Columns2 className="w-3 h-3" />
            </button>
          )}

          {onTogglePin && (
            <button
              type="button"
              title={note.pinned ? 'Unpin note' : 'Pin note to top'}
              onClick={(e) => onTogglePin(note.id, note.pinned, e)}
              className={`p-1 rounded transition-colors ${
                note.pinned
                  ? 'text-[#c26d41] hover:bg-[#cfc6b5]'
                  : 'text-[#8c827a] hover:text-[#1c1917] hover:bg-[#ded7c9]'
              }`}
            >
              <Pin className="w-3 h-3" />
            </button>
          )}

          {onDuplicate && (
            <button
              type="button"
              title="Duplicate note"
              onClick={(e) => onDuplicate(note.id, e)}
              className="p-1 text-[#8c827a] hover:text-[#1c1917] hover:bg-[#ded7c9] rounded transition-colors"
            >
              <Copy className="w-3 h-3" />
            </button>
          )}

          <button
            type="button"
            title="Delete note"
            onClick={(e) => onDelete(note.id, e)}
            className="p-1 text-[#8c827a] hover:text-red-600 hover:bg-[#ded7c9] rounded transition-colors"
          >
            <Trash2 className="w-3 h-3" />
          </button>
        </div>

        {/* If pinned and not hovered, show subtle pin icon */}
        {note.pinned && (
          <Pin className="w-2.5 h-2.5 text-[#c26d41] shrink-0 group-hover:hidden" />
        )}
      </div>

      {/* Snippet preview & time */}
      <div className="flex items-center justify-between mt-1 text-[11px] text-[#8c827a]">
        <span className="truncate pr-2 max-w-[170px] text-[#78716c]">
          {previewText || 'Empty note'}
        </span>
        <span className="font-mono text-[10px] shrink-0">
          {formatRelativeTime(note.updatedAt)}
        </span>
      </div>

      {/* Tag Badges */}
      {note.tags && note.tags.length > 0 && (
        <div className="flex items-center gap-1 mt-1.5 flex-wrap overflow-hidden">
          {note.tags.map((tag) => (
            <span
              key={tag}
              className="inline-flex items-center px-1.5 py-0.5 rounded-md text-[10px] font-mono bg-[#ede7dc] text-[#78716c] group-hover:bg-[#ded7ca] group-hover:text-[#44403c] transition-colors"
            >
              #{tag}
            </span>
          ))}
        </div>
      )}
    </div>
  );
};
