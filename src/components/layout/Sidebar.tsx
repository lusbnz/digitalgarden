import React, { useState, useMemo } from 'react';
import type { NoteDocument } from '../../db/schema';
import { NoteItem } from './NoteItem';
import { FolderTree } from './FolderTree';
import { ConfirmModal } from '../modals/ConfirmModal';
import { CreateNoteModal } from '../modals/CreateNoteModal';
import { exportAllNotesAsBackup } from '../../lib/exportUtils';
import {
  useAllTags,
  useFolders,
  useCreateFolder,
  useRenameFolder,
  useDeleteFolder,
} from '../../db/hooks';
import {
  Plus,
  Search,
  PanelLeftClose,
  PanelLeft,
  Sparkles,
  BookOpen,
  Keyboard,
  Layers,
  FolderTree as FolderTreeIcon,
  ArrowUpDown,
  Download,
  Upload,
  Cloud,
  Hash,
  X,
} from 'lucide-react';

interface SidebarProps {
  notes: NoteDocument[];
  activeNoteId: string | null;
  splitNoteId?: string | null;
  onSelectNote: (id: string) => void;
  onOpenSplitNote?: (id: string) => void;
  onCreateNote: (initialTitle?: string, folderId?: string | null, tags?: string[], initialContentJson?: string) => void;
  onDeleteNote: (id: string) => void;
  onTogglePin?: (id: string, currentPinned?: boolean, e?: React.MouseEvent) => void;
  onDuplicateNote?: (id: string, e: React.MouseEvent) => void;
  isCollapsed: boolean;
  onToggleCollapse: () => void;
  onOpenShortcuts: () => void;
  onOpenImport: () => void;
  onOpenSync: () => void;
  onOpenCommandPalette: () => void;
}

type SortOption = 'updated' | 'title' | 'created';
type ViewMode = 'tree' | 'flat';

export const Sidebar: React.FC<SidebarProps> = ({
  notes,
  activeNoteId,
  splitNoteId,
  onSelectNote,
  onOpenSplitNote,
  onCreateNote,
  onDeleteNote,
  onTogglePin,
  onDuplicateNote,
  isCollapsed,
  onToggleCollapse,
  onOpenShortcuts,
  onOpenImport,
  onOpenSync,
  onOpenCommandPalette,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTag, setSelectedTag] = useState<string | null>(null);
  const [sortBy, setSortBy] = useState<SortOption>('updated');
  const [showSortMenu, setShowSortMenu] = useState(false);
  const [viewMode, setViewMode] = useState<ViewMode>('tree');
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [targetFolderIdForNewNote, setTargetFolderIdForNewNote] = useState<string | null>(null);

  const allTags = useAllTags();
  const { folders } = useFolders();
  const createFolder = useCreateFolder();
  const renameFolder = useRenameFolder();
  const deleteFolder = useDeleteFolder();

  const filteredAndSortedNotes = useMemo(() => {
    const query = searchQuery.toLowerCase().trim();
    let result = notes;

    // Filter by tag if selected
    if (selectedTag) {
      result = result.filter(
        (n) =>
          n.tags?.includes(selectedTag) ||
          n.content.toLowerCase().includes(`#${selectedTag.toLowerCase()}`)
      );
    }

    // Filter by search query
    if (query) {
      result = result.filter(
        (note) =>
          note.title.toLowerCase().includes(query) ||
          note.content.toLowerCase().includes(query) ||
          note.tags?.some((t) => t.toLowerCase().includes(query))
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
  }, [notes, searchQuery, selectedTag, sortBy]);

  const [deletingNote, setDeletingNote] = useState<NoteDocument | null>(null);

  const handleDelete = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const note = notes.find((n) => n.id === id);
    if (note) {
      setDeletingNote(note);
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
            onClick={() => {
              setTargetFolderIdForNewNote(null);
              setIsCreateModalOpen(true);
            }}
            title="New Note (Cmd+N)"
            className="p-2 bg-[#2c2824] hover:bg-[#44403c] text-[#faf8f5] rounded-lg transition-colors cursor-pointer shadow-xs"
          >
            <Plus className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={onOpenCommandPalette}
            title="Command Palette (Cmd+K)"
            className="p-2 text-[#78716c] hover:text-[#1c1917] hover:bg-[#eae4d8] rounded-lg transition-colors cursor-pointer"
          >
            <Search className="w-4 h-4" />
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
            onClick={onOpenSync}
            title="GitHub Gist Cloud Sync"
            className="p-1.5 text-[#8c827a] hover:text-[#1c1917] hover:bg-[#eae4d8] rounded-md transition-colors cursor-pointer"
          >
            <Cloud className="w-4 h-4" />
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

      {/* Action Bar: New Note Button */}
      <div className="p-3 pb-2">
        <button
          type="button"
          onClick={() => {
            setTargetFolderIdForNewNote(null);
            setIsCreateModalOpen(true);
          }}
          className="w-full flex items-center justify-center gap-2 bg-[#2c2824] hover:bg-[#44403c] active:bg-[#1c1917] text-[#faf8f5] py-2 px-3 rounded-xl text-xs font-medium transition-all shadow-xs cursor-pointer group"
        >
          <Plus className="w-4 h-4 text-[#e5a982] transition-transform group-hover:scale-110" />
          <span>New Note</span>
          <kbd className="ml-auto text-[10px] text-[#a8a29e] bg-[#3f3a34] px-1.5 py-0.5 rounded font-mono">
            ⌘N
          </kbd>
        </button>
      </div>

      {/* Search Input -> Auto opens Command Palette */}
      <div className="px-3 pb-2">
        <button
          type="button"
          onClick={onOpenCommandPalette}
          className="w-full flex items-center justify-between bg-[#ede7dc] hover:bg-[#eae4d8] border border-[#ded7ca] rounded-xl pl-3 pr-2.5 py-1.5 text-xs text-[#8c827a] transition-all cursor-pointer group shadow-2xs"
          title="Tìm kiếm & Tạo nhanh (Cmd+K)"
        >
          <div className="flex items-center gap-2">
            <Search className="w-3.5 h-3.5 text-[#8c827a] group-hover:text-[#1c1917]" />
            <span className="text-[#8c827a] group-hover:text-[#1c1917] truncate">
              Tìm kiếm hoặc tạo nhanh...
            </span>
          </div>
          <kbd className="text-[10px] text-[#8c827a] bg-[#ded7ca] group-hover:bg-[#d0c6b3] px-1.5 py-0.5 rounded font-mono shrink-0">
            ⌘K
          </kbd>
        </button>
      </div>

      {/* Tags Filter Pill Bar */}
      {allTags.length > 0 && (
        <div className="px-3 py-1 flex items-center gap-1 overflow-x-auto border-t border-[#ede7dc] no-scrollbar">
          <Hash className="w-3 h-3 text-[#a8a29e] shrink-0" />
          {selectedTag && (
            <button
              type="button"
              onClick={() => setSelectedTag(null)}
              className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] bg-[#c26d41] text-white font-medium shrink-0 cursor-pointer"
            >
              <span>#{selectedTag}</span>
              <X className="w-2.5 h-2.5" />
            </button>
          )}
          {allTags
            .filter((t) => t !== selectedTag)
            .slice(0, 6)
            .map((tag) => (
              <button
                key={tag}
                type="button"
                onClick={() => setSelectedTag(tag)}
                className="px-2 py-0.5 rounded-full text-[10px] bg-[#eae4d8] hover:bg-[#ded7ca] text-[#78716c] hover:text-[#1c1917] shrink-0 cursor-pointer transition-colors"
              >
                #{tag}
              </button>
            ))}
        </div>
      )}

      {/* View Mode Switcher (Tree vs Flat) & Sorting */}
      <div className="px-3 py-1.5 text-[11px] font-medium text-[#8c827a] uppercase tracking-wider flex items-center justify-between relative border-t border-[#ede7dc]">
        {/* Toggle between Folder Tree and Flat List */}
        <div className="flex items-center bg-[#eae4d8] p-0.5 rounded-md border border-[#ded7ca]">
          <button
            type="button"
            onClick={() => setViewMode('tree')}
            className={`flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] transition-colors cursor-pointer ${
              viewMode === 'tree'
                ? 'bg-[#faf8f5] text-[#1c1917] font-semibold shadow-2xs'
                : 'text-[#78716c] hover:text-[#1c1917]'
            }`}
            title="Folder Tree View"
          >
            <FolderTreeIcon className="w-3 h-3" />
            <span>Tree</span>
          </button>
          <button
            type="button"
            onClick={() => setViewMode('flat')}
            className={`flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] transition-colors cursor-pointer ${
              viewMode === 'flat'
                ? 'bg-[#faf8f5] text-[#1c1917] font-semibold shadow-2xs'
                : 'text-[#78716c] hover:text-[#1c1917]'
            }`}
            title="Flat List View"
          >
            <Layers className="w-3 h-3" />
            <span>All ({filteredAndSortedNotes.length})</span>
          </button>
        </div>

        {/* Sort Menu */}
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

      {/* Note List / Folder Tree Section */}
      <div className="flex-1 overflow-y-auto px-2 py-1">
        {/* If user is searching or filtering by tag, display filtered flat list */}
        {searchQuery || selectedTag || viewMode === 'flat' ? (
          filteredAndSortedNotes.length > 0 ? (
            filteredAndSortedNotes.map((note) => (
              <NoteItem
                key={note.id}
                note={note}
                isActive={note.id === activeNoteId}
                isSplitActive={note.id === splitNoteId}
                onSelect={onSelectNote}
                onOpenSplit={onOpenSplitNote ? () => onOpenSplitNote(note.id) : undefined}
                onDelete={handleDelete}
                onTogglePin={onTogglePin}
                onDuplicate={onDuplicateNote}
              />
            ))
          ) : (
            <div className="p-6 text-center text-[#8c827a] text-xs">
              {searchQuery || selectedTag ? (
                <div className="flex flex-col items-center gap-2">
                  <p>No notes matching your filter</p>
                  {searchQuery && (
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
                  )}
                </div>
              ) : (
                <div className="flex flex-col items-center gap-2">
                  <BookOpen className="w-7 h-7 text-[#ded7ca]" />
                  <p>No notes yet. Create your first one!</p>
                </div>
              )}
            </div>
          )
        ) : (
          /* Hierarchical Folder Tree */
          <FolderTree
            folders={folders}
            notes={notes}
            activeNoteId={activeNoteId}
            splitNoteId={splitNoteId}
            onSelectNote={onSelectNote}
            onOpenSplitNote={onOpenSplitNote ? (id) => onOpenSplitNote(id) : undefined}
            onCreateNote={(_title, folderId) => {
              setTargetFolderIdForNewNote(folderId || null);
              setIsCreateModalOpen(true);
            }}
            onDeleteNote={handleDelete}
            onTogglePin={onTogglePin}
            onDuplicateNote={onDuplicateNote}
            onCreateFolder={(name) => createFolder({ name })}
            onRenameFolder={(fId, name) => renameFolder(fId, name)}
            onDeleteFolder={(fId) => deleteFolder(fId)}
          />
        )}
      </div>

      {/* Footer / Shortcuts, Import & Backup */}
      <div className="p-2.5 border-t border-[#e7e1d5] bg-[#ede7dc] text-[11px] text-[#78716c] flex items-center justify-between">
        <button
          type="button"
          onClick={onOpenShortcuts}
          className="flex items-center gap-1.5 hover:text-[#1c1917] cursor-pointer"
        >
          <Keyboard className="w-3.5 h-3.5 text-[#8c827a]" />
          <span>Shortcuts</span>
        </button>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onOpenImport}
            className="flex items-center gap-1 hover:text-[#1c1917] text-[#8c827a] cursor-pointer"
            title="Import Markdown Files (.md)"
          >
            <Upload className="w-3.5 h-3.5 text-[#ad5a2d]" />
            <span>Import</span>
          </button>

          <button
            type="button"
            onClick={() => exportAllNotesAsBackup(notes)}
            className="flex items-center gap-1 hover:text-[#1c1917] text-[#8c827a] cursor-pointer"
            title="Backup all notes to a JSON file"
          >
            <Download className="w-3.5 h-3.5 text-[#ad5a2d]" />
            <span>Backup</span>
          </button>
        </div>
      </div>

      <CreateNoteModal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        folders={folders}
        initialFolderId={targetFolderIdForNewNote}
        onCreateNote={onCreateNote}
        onCreateFolder={(name) => createFolder({ name })}
      />

      <ConfirmModal
        isOpen={!!deletingNote}
        onClose={() => setDeletingNote(null)}
        onConfirm={() => {
          if (deletingNote) {
            onDeleteNote(deletingNote.id);
            setDeletingNote(null);
          }
        }}
        title="Xóa ghi chú này?"
        message={`Bạn có chắc muốn xóa vĩnh viễn ghi chú "${deletingNote?.title || 'Untitled Note'}"? Thao tác này không thể hoàn tác.`}
        confirmText="Xóa ghi chú"
        cancelText="Hủy"
        variant="danger"
      />
    </aside>
  );
};
