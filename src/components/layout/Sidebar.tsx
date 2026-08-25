import React, { useState, useMemo } from 'react';
import type { NoteDocument } from '../../db/schema';
import { NoteItem } from './NoteItem';
import {
  Plus,
  Search,
  PanelLeftClose,
  PanelLeft,
  Sparkles,
  BookOpen,
  Keyboard,
  Layers,
  ArrowUpDown,
} from 'lucide-react';

interface SidebarProps {
  notes: NoteDocument[];
  activeNoteId: string | null;
  onSelectNote: (id: string) => void;
  onCreateNote: (initialTitle?: string) => void;
  onDeleteNote: (id: string) => void;
  onTogglePin?: (id: string, currentPinned?: boolean, e?: React.MouseEvent) => void;
  onDuplicateNote?: (id: string, e: React.MouseEvent) => void;
  isCollapsed: boolean;
  onToggleCollapse: () => void;
  onOpenShortcuts: () => void;
}

type SortOption = 'updated' | 'title' | 'created';

export const Sidebar: React.FC<SidebarProps> = ({
  notes,
  activeNoteId,
  onSelectNote,
  onCreateNote,
  onDeleteNote,
  onTogglePin,
  onDuplicateNote,
  isCollapsed,
  onToggleCollapse,
  onOpenShortcuts,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<SortOption>('updated');
  const [showSortMenu, setShowSortMenu] = useState(false);

  const filteredAndSortedNotes = useMemo(() => {
    const query = searchQuery.toLowerCase().trim();
    let result = notes;

    if (query) {
      result = notes.filter(
        (note) =>
          note.title.toLowerCase().includes(query) ||
          note.content.toLowerCase().includes(query)
      );
    }

    return [...result].sort((a, b) => {
      // Pinned always on top
      if (a.pinned && !b.pinned) return -1;
      if (!a.pinned && b.pinned) return 1;

      if (sortBy === 'title') {
        return a.title.localeCompare(b.title);
      }
      if (sortBy === 'created') {
        return b.createdAt - a.createdAt;
      }
      // default: updated
      return b.updatedAt - a.updatedAt;
    });
  }, [notes, searchQuery, sortBy]);

  const handleDelete = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const note = notes.find((n) => n.id === id);
    if (window.confirm(`Delete "${note?.title || 'this note'}"?`)) {
      onDeleteNote(id);
    }
  };

  if (isCollapsed) {
    return (
      <div className="w-14 bg-[#f5f1e8] border-r border-[#e7e1d5] flex flex-col items-center py-4 justify-between h-full select-none">
        <div className="flex flex-col items-center gap-3">
          <button
            type="button"
            onClick={onToggleCollapse}
            title="Expand Sidebar (Cmd+\)"
            className="p-2 text-[#78716c] hover:text-[#1c1917] hover:bg-[#eae4d8] rounded-lg transition-colors cursor-pointer"
          >
            <PanelLeft className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={() => onCreateNote()}
            title="New Note (Cmd+N)"
            className="p-2 bg-[#2c2824] hover:bg-[#44403c] text-[#faf8f5] rounded-lg transition-colors cursor-pointer shadow-xs"
          >
            <Plus className="w-4 h-4" />
          </button>
        </div>

        <div className="flex flex-col items-center gap-3">
          <button
            type="button"
            onClick={onOpenShortcuts}
            title="Keyboard Shortcuts (Cmd+/)"
            className="p-2 text-[#8c827a] hover:text-[#1c1917] hover:bg-[#eae4d8] rounded-lg transition-colors cursor-pointer"
          >
            <Keyboard className="w-4 h-4" />
          </button>
          <div className="text-[11px] text-[#a8a29e] font-mono [writing-mode:vertical-rl] rotate-180 flex items-center gap-2">
            <span>{notes.length} notes</span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <aside className="w-72 sm:w-76 bg-[#f5f1e8] border-r border-[#e7e1d5] flex flex-col h-full select-none shrink-0 transition-all duration-200">
      {/* Workspace / App Header */}
      <div className="p-4 border-b border-[#e7e1d5] flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-6 h-6 rounded-md bg-[#2c2824] flex items-center justify-center text-[#faf8f5] shadow-xs">
            <Sparkles className="w-3.5 h-3.5 text-[#e5a982]" />
          </div>
          <div>
            <h1 className="font-semibold text-sm text-[#1c1917] tracking-tight leading-none">
              Digital Garden
            </h1>
            <span className="text-[11px] text-[#8c827a]">Developer Wiki</span>
          </div>
        </div>

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={onOpenShortcuts}
            title="Shortcuts Guide (Cmd+/)"
            className="p-1.5 text-[#8c827a] hover:text-[#1c1917] hover:bg-[#eae4d8] rounded-md transition-colors cursor-pointer"
          >
            <Keyboard className="w-3.5 h-3.5" />
          </button>

          <button
            type="button"
            onClick={onToggleCollapse}
            title="Collapse Sidebar (Cmd+\)"
            className="p-1.5 text-[#8c827a] hover:text-[#1c1917] hover:bg-[#eae4d8] rounded-md transition-colors cursor-pointer"
          >
            <PanelLeftClose className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* New Note & Search section */}
      <div className="p-3 flex flex-col gap-2">
        <button
          type="button"
          onClick={() => onCreateNote()}
          className="w-full flex items-center justify-between px-3 py-2 bg-[#2c2824] hover:bg-[#44403c] active:bg-[#1c1917] text-[#faf8f5] rounded-lg text-sm font-medium transition-all shadow-xs cursor-pointer"
        >
          <div className="flex items-center gap-2">
            <Plus className="w-4 h-4" />
            <span>New Note</span>
          </div>
          <kbd className="hidden sm:inline-block text-[10px] bg-[#44403c] px-1.5 py-0.5 rounded border border-[#57534e] text-[#d6d3d1] font-mono">
            ⌘N
          </kbd>
        </button>

        {/* Search Input */}
        <div className="relative">
          <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-[#a8a29e]" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search notes..."
            className="w-full bg-[#ebe5da] border border-[#ded7ca] focus:border-[#a8a29e] focus:bg-[#faf8f5] focus:outline-none rounded-lg pl-8 pr-3 py-1.5 text-xs text-[#2c2824] placeholder-[#a8a29e] transition-all"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-xs text-[#8c827a] hover:text-[#1c1917]"
            >
              ×
            </button>
          )}
        </div>
      </div>

      {/* Note List Header & Sorting */}
      <div className="px-3 py-1.5 text-[11px] font-medium text-[#8c827a] uppercase tracking-wider flex items-center justify-between relative border-t border-[#ede7dc]">
        <span className="flex items-center gap-1.5">
          <Layers className="w-3 h-3" />
          Notes ({filteredAndSortedNotes.length})
        </span>

        <div className="relative">
          <button
            type="button"
            onClick={() => setShowSortMenu((prev) => !prev)}
            className="flex items-center gap-1 text-[11px] text-[#78716c] hover:text-[#1c1917] px-1.5 py-0.5 rounded hover:bg-[#eae4d8] cursor-pointer"
            title="Sort notes"
          >
            <ArrowUpDown className="w-3 h-3" />
            <span className="capitalize">{sortBy}</span>
          </button>

          {showSortMenu && (
            <div className="absolute right-0 top-6 z-20 w-36 bg-[#faf8f5] border border-[#ded7ca] rounded-lg shadow-lg py-1 text-xs text-[#2c2824]">
              <button
                type="button"
                onClick={() => {
                  setSortBy('updated');
                  setShowSortMenu(false);
                }}
                className={`w-full text-left px-3 py-1.5 hover:bg-[#ede7dc] cursor-pointer ${
                  sortBy === 'updated' ? 'font-semibold text-[#ad5a2d]' : ''
                }`}
              >
                Recently Updated
              </button>
              <button
                type="button"
                onClick={() => {
                  setSortBy('title');
                  setShowSortMenu(false);
                }}
                className={`w-full text-left px-3 py-1.5 hover:bg-[#ede7dc] cursor-pointer ${
                  sortBy === 'title' ? 'font-semibold text-[#ad5a2d]' : ''
                }`}
              >
                Alphabetical (A-Z)
              </button>
              <button
                type="button"
                onClick={() => {
                  setSortBy('created');
                  setShowSortMenu(false);
                }}
                className={`w-full text-left px-3 py-1.5 hover:bg-[#ede7dc] cursor-pointer ${
                  sortBy === 'created' ? 'font-semibold text-[#ad5a2d]' : ''
                }`}
              >
                Date Created
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Note List Section */}
      <div className="flex-1 overflow-y-auto px-2 py-1">
        {filteredAndSortedNotes.length > 0 ? (
          filteredAndSortedNotes.map((note) => (
            <NoteItem
              key={note.id}
              note={note}
              isActive={note.id === activeNoteId}
              onSelect={onSelectNote}
              onDelete={handleDelete}
              onTogglePin={onTogglePin}
              onDuplicate={onDuplicateNote}
            />
          ))
        ) : (
          <div className="p-6 text-center text-[#8c827a] text-xs">
            {searchQuery ? (
              <div className="flex flex-col items-center gap-2">
                <p>No notes matching "{searchQuery}"</p>
                <button
                  type="button"
                  onClick={() => {
                    onCreateNote(searchQuery);
                    setSearchQuery('');
                  }}
                  className="mt-2 text-xs font-medium text-[#ad5a2d] hover:underline cursor-pointer"
                >
                  + Create note "{searchQuery}"
                </button>
              </div>
            ) : (
              <div className="flex flex-col items-center gap-2">
                <BookOpen className="w-7 h-7 text-[#ded7ca]" />
                <p>No notes yet. Create your first one!</p>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Footer / Shortcuts Help */}
      <div className="p-3 border-t border-[#e7e1d5] bg-[#ede7dc] text-[11px] text-[#78716c] flex items-center justify-between">
        <button
          type="button"
          onClick={onOpenShortcuts}
          className="flex items-center gap-1.5 hover:text-[#1c1917] cursor-pointer"
        >
          <Keyboard className="w-3.5 h-3.5 text-[#8c827a]" />
          <span>Shortcuts Guide</span>
        </button>
        <span className="font-mono text-[10px] text-[#8c827a]">
          type [[ to link
        </span>
      </div>
    </aside>
  );
};
