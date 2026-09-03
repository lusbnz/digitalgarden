import React, { useState } from 'react';
import type { NoteDocument, FolderDocument } from '../../db/schema';
import { NoteItem } from './NoteItem';
import { ConfirmModal } from '../modals/ConfirmModal';
import { useMoveNoteToFolder } from '../../db/hooks';
import {
  Folder,
  FolderOpen,
  ChevronRight,
  Plus,
  Trash2,
  Edit2,
  Check,
  X,
  FileText,
} from 'lucide-react';

interface FolderTreeProps {
  folders: FolderDocument[];
  notes: NoteDocument[];
  activeNoteId: string | null;
  splitNoteId?: string | null;
  onSelectNote: (id: string) => void;
  onOpenSplitNote?: (id: string, e: React.MouseEvent) => void;
  onCreateNote: (initialTitle?: string, folderId?: string | null) => void;
  onDeleteNote: (id: string, e: React.MouseEvent) => void;
  onTogglePin?: (id: string, currentPinned?: boolean, e?: React.MouseEvent) => void;
  onDuplicateNote?: (id: string, e: React.MouseEvent) => void;
  onCreateFolder: (name: string, parentId?: string | null) => Promise<FolderDocument>;
  onRenameFolder: (folderId: string, newName: string) => Promise<void>;
  onDeleteFolder: (folderId: string) => Promise<void>;
}

export const FolderTree: React.FC<FolderTreeProps> = ({
  folders,
  notes,
  activeNoteId,
  splitNoteId,
  onSelectNote,
  onOpenSplitNote,
  onCreateNote,
  onDeleteNote,
  onTogglePin,
  onDuplicateNote,
  onCreateFolder,
  onRenameFolder,
  onDeleteFolder,
}) => {
  const [collapsedFolders, setCollapsedFolders] = useState<Record<string, boolean>>({});
  const [isCreatingFolder, setIsCreatingFolder] = useState(false);
  const [newFolderName, setNewFolderName] = useState('');
  const [editingFolderId, setEditingFolderId] = useState<string | null>(null);
  const [editingFolderName, setEditingFolderName] = useState('');
  const [deletingFolder, setDeletingFolder] = useState<FolderDocument | null>(null);
  const [dragOverTarget, setDragOverTarget] = useState<string | null>(null);

  const moveNoteToFolder = useMoveNoteToFolder();

  const toggleFolderCollapse = (folderId: string) => {
    setCollapsedFolders((prev) => ({
      ...prev,
      [folderId]: !prev[folderId],
    }));
  };

  const handleCreateFolderSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newFolderName.trim()) {
      await onCreateFolder(newFolderName.trim());
      setNewFolderName('');
      setIsCreatingFolder(false);
    }
  };

  const handleRenameSubmit = async (folderId: string) => {
    if (editingFolderName.trim()) {
      await onRenameFolder(folderId, editingFolderName.trim());
    }
    setEditingFolderId(null);
  };

  const handleDropOnFolder = async (folderId: string | null, e: React.DragEvent) => {
    e.preventDefault();
    setDragOverTarget(null);
    const noteId = e.dataTransfer.getData('text/plain');
    if (noteId) {
      await moveNoteToFolder(noteId, folderId);
      // Auto-expand target folder if dropping into one
      if (folderId) {
        setCollapsedFolders((prev) => ({ ...prev, [folderId]: false }));
      }
    }
  };

  const rootNotes = notes.filter((n) => !n.folderId);

  return (
    <div className="flex flex-col gap-1 pb-4">
      {/* Create Folder Row / Header */}
      <div className="px-2 py-1 flex items-center justify-between text-[11px] font-semibold text-[#8c827a] uppercase tracking-wider">
        <span>Folders & Notes</span>
        <button
          type="button"
          onClick={() => setIsCreatingFolder(true)}
          className="flex items-center gap-1 text-[11px] text-[#ad5a2d] hover:text-[#8c421e] px-1.5 py-0.5 rounded hover:bg-[#eae4d8] cursor-pointer"
          title="Create new folder"
        >
          <Plus className="w-3 h-3" />
          <span>New folder</span>
        </button>
      </div>

      {/* New Folder Inline Form */}
      {isCreatingFolder && (
        <form onSubmit={handleCreateFolderSubmit} className="px-2 py-1.5 flex items-center gap-1.5">
          <Folder className="w-3.5 h-3.5 text-[#ad5a2d] shrink-0" />
          <input
            type="text"
            autoFocus
            value={newFolderName}
            onChange={(e) => setNewFolderName(e.target.value)}
            placeholder="Folder name..."
            className="flex-1 bg-[#faf8f5] border border-[#ded7ca] focus:border-[#ad5a2d] focus:outline-none rounded px-2 py-1 text-xs text-[#1c1917]"
          />
          <button
            type="submit"
            className="p-1 text-[#466b44] hover:bg-[#eae4d8] rounded cursor-pointer"
            title="Confirm"
          >
            <Check className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => setIsCreatingFolder(false)}
            className="p-1 text-[#8c827a] hover:bg-[#eae4d8] rounded cursor-pointer"
            title="Cancel"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </form>
      )}

      {/* Folders List with Drag & Drop */}
      {folders.map((folder) => {
        const isCollapsed = !!collapsedFolders[folder.id];
        const folderNotes = notes.filter((n) => n.folderId === folder.id);
        const isEditing = editingFolderId === folder.id;
        const isDragOver = dragOverTarget === folder.id;

        return (
          <div
            key={folder.id}
            onDragOver={(e) => {
              e.preventDefault();
              e.dataTransfer.dropEffect = 'move';
              if (dragOverTarget !== folder.id) setDragOverTarget(folder.id);
            }}
            onDragLeave={() => {
              if (dragOverTarget === folder.id) setDragOverTarget(null);
            }}
            onDrop={(e) => handleDropOnFolder(folder.id, e)}
            className={`flex flex-col rounded-xl transition-all duration-150 ${
              isDragOver
                ? 'bg-[#ded7c9] ring-2 ring-[#c26d41] ring-offset-1 shadow-xs'
                : ''
            }`}
          >
            {/* Folder Header */}
            <div className="group flex items-center justify-between px-2 py-1.5 rounded-lg hover:bg-[#eae4d8] text-xs text-[#383430] cursor-pointer transition-colors">
              <div
                className="flex items-center gap-1.5 min-w-0 flex-1"
                onClick={() => toggleFolderCollapse(folder.id)}
              >
                <ChevronRight
                  className={`w-3.5 h-3.5 text-[#8c827a] transition-transform shrink-0 ${
                    !isCollapsed ? 'rotate-90' : ''
                  }`}
                />
                {!isCollapsed ? (
                  <FolderOpen className="w-4 h-4 text-[#c26d41] shrink-0" />
                ) : (
                  <Folder className="w-4 h-4 text-[#c26d41] shrink-0" />
                )}

                {isEditing ? (
                  <input
                    type="text"
                    autoFocus
                    value={editingFolderName}
                    onChange={(e) => setEditingFolderName(e.target.value)}
                    onBlur={() => handleRenameSubmit(folder.id)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') handleRenameSubmit(folder.id);
                      if (e.key === 'Escape') setEditingFolderId(null);
                    }}
                    className="bg-[#faf8f5] border border-[#ded7ca] rounded px-1 text-xs text-[#1c1917] flex-1"
                  />
                ) : (
                  <span
                    onDoubleClick={() => {
                      setEditingFolderId(folder.id);
                      setEditingFolderName(folder.name);
                    }}
                    className="truncate font-medium text-[#1c1917]"
                  >
                    {folder.name}
                  </span>
                )}
              </div>

              {/* Actions on hover */}
              <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                <button
                  type="button"
                  onClick={() => onCreateNote('Untitled Note', folder.id)}
                  className="p-1 text-[#78716c] hover:text-[#1c1917] hover:bg-[#ded7ca] rounded cursor-pointer"
                  title="Create note in this folder"
                >
                  <Plus className="w-3 h-3 text-[#ad5a2d]" />
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setEditingFolderId(folder.id);
                    setEditingFolderName(folder.name);
                  }}
                  className="p-1 text-[#8c827a] hover:text-[#1c1917] hover:bg-[#ded7ca] rounded cursor-pointer"
                  title="Rename folder"
                >
                  <Edit2 className="w-3 h-3" />
                </button>

                <button
                  type="button"
                  onClick={() => setDeletingFolder(folder)}
                  className="p-1 text-[#8c827a] hover:text-red-600 hover:bg-[#ded7ca] rounded cursor-pointer"
                  title="Delete folder"
                >
                  <Trash2 className="w-3 h-3" />
                </button>
              </div>

              {/* Notes count badge when not hovering */}
              <span className="text-[10px] text-[#8c827a] group-hover:hidden font-mono px-1">
                {folderNotes.length}
              </span>
            </div>

            {/* Folder's Nested Notes */}
            {!isCollapsed && (
              <div className="pl-4 ml-2 border-l border-[#ded7ca]/70 mt-0.5 flex flex-col gap-0.5">
                {folderNotes.length > 0 ? (
                  folderNotes.map((note) => (
                    <NoteItem
                      key={note.id}
                      note={note}
                      isActive={note.id === activeNoteId}
                      isSplitActive={note.id === splitNoteId}
                      onSelect={onSelectNote}
                      onOpenSplit={onOpenSplitNote}
                      onDelete={(id, e) => {
                        e.stopPropagation();
                        onDeleteNote(id, e);
                      }}
                      onTogglePin={onTogglePin}
                      onDuplicate={onDuplicateNote}
                    />
                  ))
                ) : (
                  <p className="text-[11px] text-[#a8a29e] py-1 pl-2 italic">
                    {isDragOver ? 'Drop note here to add' : 'Empty folder (Drag notes here)'}
                  </p>
                )}
              </div>
            )}
          </div>
        );
      })}

      {/* Root / General Notes section with Drop Zone */}
      <div
        onDragOver={(e) => {
          e.preventDefault();
          e.dataTransfer.dropEffect = 'move';
          if (dragOverTarget !== 'root') setDragOverTarget('root');
        }}
        onDragLeave={() => {
          if (dragOverTarget === 'root') setDragOverTarget(null);
        }}
        onDrop={(e) => handleDropOnFolder(null, e)}
        className={`flex flex-col mt-2 pt-2 border-t border-[#ede7dc] rounded-xl transition-all ${
          dragOverTarget === 'root'
            ? 'bg-[#ded7c9] ring-2 ring-[#c26d41] p-1.5'
            : ''
        }`}
      >
        <div className="px-2 py-1 text-[10px] font-semibold text-[#8c827a] uppercase tracking-wider flex items-center justify-between">
          <div className="flex items-center gap-1">
            <FileText className="w-3 h-3 text-[#a8a29e]" />
            <span>General Notes</span>
          </div>
          {dragOverTarget === 'root' && (
            <span className="text-[10px] text-[#ad5a2d] font-bold lowercase">
              drop to move to root
            </span>
          )}
        </div>

        {rootNotes.map((note) => (
          <NoteItem
            key={note.id}
            note={note}
            isActive={note.id === activeNoteId}
            isSplitActive={note.id === splitNoteId}
            onSelect={onSelectNote}
            onOpenSplit={onOpenSplitNote}
            onDelete={(id, e) => {
              e.stopPropagation();
              onDeleteNote(id, e);
            }}
            onTogglePin={onTogglePin}
            onDuplicate={onDuplicateNote}
          />
        ))}
      </div>

      <ConfirmModal
        isOpen={!!deletingFolder}
        onClose={() => setDeletingFolder(null)}
        onConfirm={() => {
          if (deletingFolder) {
            onDeleteFolder(deletingFolder.id);
            setDeletingFolder(null);
          }
        }}
        title="Xóa thư mục này?"
        message={`Bạn có chắc muốn xóa thư mục "${deletingFolder?.name}"? Các ghi chú bên trong sẽ được chuyển về mục General Notes an toàn.`}
        confirmText="Xóa thư mục"
        cancelText="Hủy"
        variant="danger"
      />
    </div>
  );
};
