import React, { useState, useEffect } from 'react';
import type { NoteDocument } from '../../db/schema';
import { formatRelativeTime } from '../../lib/utils';
import { ExportMenu } from './ExportMenu';
import { useFolders, useMoveNoteToFolder, useUpdateNote } from '../../db/hooks';
import { ConfirmModal } from '../modals/ConfirmModal';
import {
  Clock,
  Trash2,
  CheckCircle2,
  CloudOff,
  Minimize2,
  Maximize2,
  FoldHorizontal,
  History,
  Lock,
  Unlock,
  Folder,
  ChevronDown,
  Menu,
  ListCollapse,
  Sparkles,
  Plus,
  X,
  Columns2,
} from 'lucide-react';

export type EditorWidth = 'standard' | 'wide' | 'full';

interface EditorHeaderProps {
  note: NoteDocument;
  onTitleChange: (title: string) => void;
  onDeleteNote: (id: string) => void;
  isSaving: boolean;
  contentWidth: EditorWidth;
  onChangeContentWidth: (width: EditorWidth) => void;
  onOpenHistory: () => void;
  onOpenSetLock: () => void;
  onToggleSidebar?: () => void;
  isTOCOpen: boolean;
  onToggleTOC: () => void;
  isFocusMode: boolean;
  onToggleFocusMode: () => void;
  isSplitActive?: boolean;
  panePosition?: 'left' | 'right';
  isActivePane?: boolean;
  onToggleSplit?: () => void;
  onCloseSplit?: () => void;
}

export const EditorHeader: React.FC<EditorHeaderProps> = ({
  note,
  onTitleChange,
  onDeleteNote,
  isSaving,
  contentWidth,
  onChangeContentWidth,
  onOpenHistory,
  onOpenSetLock,
  onToggleSidebar,
  isTOCOpen,
  onToggleTOC,
  isFocusMode,
  onToggleFocusMode,
  isSplitActive = false,
  panePosition,
  isActivePane = false,
  onToggleSplit,
  onCloseSplit,
}) => {
  const [title, setTitle] = useState(note.title);
  const [showFolderMenu, setShowFolderMenu] = useState(false);
  const [isDeleteConfirmOpen, setIsDeleteConfirmOpen] = useState(false);
  const [isAddingTag, setIsAddingTag] = useState(false);
  const [newTagInput, setNewTagInput] = useState('');
  const { folders } = useFolders();
  const moveNoteToFolder = useMoveNoteToFolder();
  const updateNote = useUpdateNote();

  const currentFolder = folders.find((f) => f.id === note.folderId);

  const handleAddTag = async () => {
    const trimmed = newTagInput.trim().replace(/^#/, '');
    if (trimmed) {
      const existingTags = note.tags || [];
      if (!existingTags.includes(trimmed)) {
        await updateNote(note.id, { tags: [...existingTags, trimmed] });
      }
    }
    setNewTagInput('');
    setIsAddingTag(false);
  };

  const handleRemoveTag = async (tagToRemove: string) => {
    const existingTags = note.tags || [];
    const updatedTags = existingTags.filter((t) => t !== tagToRemove);
    await updateNote(note.id, { tags: updatedTags });
  };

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
      ? 'w-full px-4 sm:px-12'
      : contentWidth === 'wide'
      ? 'w-full max-w-5xl mx-auto px-4 sm:px-8'
      : 'w-full max-w-3xl mx-auto px-4 sm:px-8';

  return (
    <div className="w-full border-b border-[#e7e1d5] bg-[#faf8f5] shrink-0">
      {/* Top Metadata Bar */}
      <div className="w-full px-4 sm:px-8 pt-3 sm:pt-5 pb-2.5 sm:pb-3 border-b border-[#f0ece3]">
        <div className="flex items-center justify-between text-xs text-[#78716c] flex-wrap gap-2">
          <div className="flex items-center gap-2 sm:gap-3 flex-wrap">
            {/* Mobile Hamburger Drawer Trigger */}
            {onToggleSidebar && (
              <button
                type="button"
                onClick={onToggleSidebar}
                className="md:hidden p-1.5 bg-[#ede7dc] hover:bg-[#ded7ca] text-[#2c2824] rounded-lg border border-[#ded7ca] cursor-pointer"
                title="Open Sidebar"
              >
                <Menu className="w-4 h-4" />
              </button>
            )}

            {/* Split View Pane Badge */}
            {isSplitActive && (
              <div
                className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold border ${
                  isActivePane
                    ? 'bg-[#c26d41] text-white border-[#c26d41] shadow-2xs'
                    : 'bg-[#ede7dc] text-[#78716c] border-[#ded7ca]'
                }`}
                title={isActivePane ? 'Pane đang chọn (Active)' : 'Click để chọn pane này'}
              >
                <Columns2 className="w-3 h-3" />
                <span>{panePosition === 'left' ? 'Khung Trái' : 'Khung Phải'}</span>
                {isActivePane && <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />}
              </div>
            )}

            <div
              className="hidden sm:flex items-center gap-1.5 bg-[#eae4d8] px-2.5 py-1 rounded-full border border-[#ded7ca]"
              title="Dữ liệu được lưu trữ trực tiếp và an toàn trong IndexedDB của trình duyệt máy bạn (Offline-first, 0ms latency)"
            >
              <CloudOff className="w-3.5 h-3.5 text-[#466b44]" />
              <span className="font-medium text-[#466b44]">Cơ chế IndexedDB (Offline-first)</span>
            </div>

            {/* Folder Location Picker Dropdown */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setShowFolderMenu((prev) => !prev)}
                className="flex items-center gap-1 bg-[#ede7dc] hover:bg-[#ded7ca] text-[#2c2824] px-2.5 py-1 rounded-full border border-[#ded7ca] cursor-pointer transition-colors"
                title="Move note to folder"
              >
                <Folder className="w-3.5 h-3.5 text-[#ad5a2d]" />
                <span className="font-medium truncate max-w-[120px]">
                  {currentFolder ? currentFolder.name : 'General (Root)'}
                </span>
                <ChevronDown className="w-3 h-3 text-[#8c827a]" />
              </button>

              {showFolderMenu && (
                <div className="absolute left-0 top-7 z-30 w-48 bg-[#faf8f5] border border-[#ded7ca] rounded-xl shadow-xl py-1 text-xs text-[#2c2824] animate-in fade-in zoom-in-95 duration-100">
                  <div className="px-3 py-1.5 text-[10px] font-semibold text-[#8c827a] uppercase border-b border-[#eee8dc]">
                    Move to folder
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      moveNoteToFolder(note.id, null);
                      setShowFolderMenu(false);
                    }}
                    className={`w-full text-left px-3 py-1.5 hover:bg-[#ede7dc] flex items-center gap-2 cursor-pointer ${
                      !note.folderId ? 'font-semibold text-[#ad5a2d] bg-[#f5f1e8]' : ''
                    }`}
                  >
                    <span>📄 General (Root)</span>
                  </button>

                  {folders.map((folder) => (
                    <button
                      key={folder.id}
                      type="button"
                      onClick={() => {
                        moveNoteToFolder(note.id, folder.id);
                        setShowFolderMenu(false);
                      }}
                      className={`w-full text-left px-3 py-1.5 hover:bg-[#ede7dc] flex items-center gap-2 truncate cursor-pointer ${
                        note.folderId === folder.id ? 'font-semibold text-[#ad5a2d] bg-[#f5f1e8]' : ''
                      }`}
                    >
                      <Folder className="w-3.5 h-3.5 text-[#ad5a2d] shrink-0" />
                      <span className="truncate">{folder.name}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="flex items-center gap-1">
              <Clock className="w-3.5 h-3.5 text-[#a8a29e]" />
              <span>Updated {formatRelativeTime(note.updatedAt)}</span>
            </div>

            {/* Note Tags Bar */}
            <div className="flex items-center gap-1.5 flex-wrap">
              {note.tags &&
                note.tags.map((tag) => (
                  <span
                    key={tag}
                    className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-mono bg-[#ede7dc] text-[#57534e] border border-[#ded7ca]"
                  >
                    <span>#{tag}</span>
                    <button
                      type="button"
                      onClick={() => handleRemoveTag(tag)}
                      className="text-[#a8a29e] hover:text-[#991b1b] p-0.5 rounded cursor-pointer transition-colors"
                      title={`Xóa tag #${tag}`}
                    >
                      <X className="w-2.5 h-2.5" />
                    </button>
                  </span>
                ))}

              {isAddingTag ? (
                <input
                  type="text"
                  autoFocus
                  value={newTagInput}
                  onChange={(e) => setNewTagInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handleAddTag();
                    } else if (e.key === 'Escape') {
                      setIsAddingTag(false);
                      setNewTagInput('');
                    }
                  }}
                  onBlur={handleAddTag}
                  placeholder="tag..."
                  className="w-20 bg-[#faf8f5] border border-[#ad5a2d] rounded-md px-1.5 py-0.5 text-[11px] text-[#1c1917] focus:outline-none"
                />
              ) : (
                <button
                  type="button"
                  onClick={() => setIsAddingTag(true)}
                  className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-md text-[11px] text-[#8c827a] hover:text-[#1c1917] hover:bg-[#ede7dc] transition-colors cursor-pointer"
                  title="Thêm Tag mới cho ghi chú"
                >
                  <Plus className="w-3 h-3" />
                  <span>Tag</span>
                </button>
              )}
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

            {/* Split View Toggle */}
            {onToggleSplit && (
              <button
                type="button"
                onClick={onToggleSplit}
                className={`p-1.5 rounded-lg border transition-colors cursor-pointer ${
                  isSplitActive
                    ? 'bg-[#2c2824] border-[#2c2824] text-[#e5a982] hover:bg-[#44403c]'
                    : 'bg-[#eae4d8] border-[#ded7ca] text-[#78716c] hover:text-[#1c1917]'
                }`}
                title={
                  isSplitActive
                    ? 'Đóng chế độ xem 2 file (Split View)'
                    : 'Mở xem 2 file cùng lúc (Split View: Trái - Phải - ⌘⌥\\)'
                }
              >
                <Columns2 className="w-3.5 h-3.5" />
              </button>
            )}

            {/* Table of Contents Toggle */}
            <button
              type="button"
              onClick={onToggleTOC}
              className={`p-1.5 rounded-lg border transition-colors cursor-pointer ${
                isTOCOpen
                  ? 'bg-[#ded7c9] border-[#cfc6b5] text-[#ad5a2d]'
                  : 'bg-[#eae4d8] border-[#ded7ca] text-[#78716c] hover:text-[#1c1917]'
              }`}
              title={isTOCOpen ? 'Ẩn Mục lục (Outline)' : 'Hiện Mục lục (Outline)'}
            >
              <ListCollapse className="w-3.5 h-3.5" />
            </button>

            {/* Focus Mode (Zen Mode) */}
            <button
              type="button"
              onClick={onToggleFocusMode}
              className={`p-1.5 rounded-lg border transition-colors cursor-pointer ${
                isFocusMode
                  ? 'bg-[#2c2824] border-[#2c2824] text-[#e5a982]'
                  : 'bg-[#eae4d8] border-[#ded7ca] text-[#78716c] hover:text-[#1c1917]'
              }`}
              title={isFocusMode ? 'Thoát Chế độ tập trung (Focus Mode)' : 'Chế độ tập trung (Focus / Zen Mode)'}
            >
              <Sparkles className="w-3.5 h-3.5" />
            </button>

            {/* Password Lock */}
            <button
              type="button"
              onClick={onOpenSetLock}
              className={`p-1.5 rounded-lg border transition-colors cursor-pointer ${
                note.isLocked
                  ? 'bg-[#ded7c9] border-[#cfc6b5] text-[#ad5a2d] hover:bg-[#d0c6b3]'
                  : 'bg-[#eae4d8] border-[#ded7ca] text-[#78716c] hover:text-[#1c1917]'
              }`}
              title={note.isLocked ? 'Password Protected (Click to manage)' : 'Set Password Lock'}
            >
              {note.isLocked ? <Lock className="w-3.5 h-3.5" /> : <Unlock className="w-3.5 h-3.5" />}
            </button>

            {/* Revision History */}
            <button
              type="button"
              onClick={onOpenHistory}
              className="p-1.5 rounded-lg border border-[#ded7ca] bg-[#eae4d8] text-[#78716c] hover:text-[#1c1917] transition-colors cursor-pointer"
              title="Revision History & Snapshots"
            >
              <History className="w-3.5 h-3.5" />
            </button>

            {/* Export Dropdown Menu */}
            <ExportMenu note={note} />

            {/* Close Split View Button on Right Pane */}
            {onCloseSplit && (
              <button
                type="button"
                onClick={onCloseSplit}
                className="p-1.5 rounded-lg border border-[#ded7ca] bg-[#eae4d8] text-[#78716c] hover:text-[#991b1b] hover:bg-[#fee2e2] transition-colors cursor-pointer"
                title="Đóng khung này"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}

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
              onClick={() => setIsDeleteConfirmOpen(true)}
              className="p-1.5 text-[#a8a29e] hover:text-red-600 hover:bg-[#eae4d8] rounded transition-colors cursor-pointer"
              title="Delete Note"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Note Title Input - aligned with content width */}
      <div className="w-full">
        <div className={`py-6 sm:py-8 ${widthContainerClass}`}>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            onBlur={handleTitleBlur}
            onKeyDown={handleTitleKeyDown}
            placeholder="Untitled Note"
            className="w-full text-2xl sm:text-3xl font-extrabold text-[#1c1917] placeholder-[#a8a29e] bg-transparent border-none focus:outline-none tracking-tight leading-tight"
          />
        </div>
      </div>

      <ConfirmModal
        isOpen={isDeleteConfirmOpen}
        onClose={() => setIsDeleteConfirmOpen(false)}
        onConfirm={() => onDeleteNote(note.id)}
        title="Xóa ghi chú này?"
        message={`Bạn có chắc muốn xóa vĩnh viễn ghi chú "${note.title || 'Untitled Note'}"? Thao tác này không thể hoàn tác.`}
        confirmText="Xóa ghi chú"
        cancelText="Hủy"
        variant="danger"
      />
    </div>
  );
};
