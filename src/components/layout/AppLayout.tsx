import React, { useState, useEffect } from 'react';
import { Sidebar } from './Sidebar';
import { ShortcutsModal } from '../modals/ShortcutsModal';
import { CommandPalette } from '../modals/CommandPalette';
import { ImportModal } from '../modals/ImportModal';
import { SyncSettingsModal } from '../modals/SyncSettingsModal';
import { RevisionHistoryModal } from '../modals/RevisionHistoryModal';
import { SetLockModal } from '../modals/SetLockModal';
import type { NoteDocument } from '../../db/schema';
import { Sparkles, Plus, Menu } from 'lucide-react';

interface AppLayoutProps {
  notes: NoteDocument[];
  activeNote: NoteDocument | undefined;
  activeNoteId: string | null;
  splitNoteId?: string | null;
  onSelectNote: (id: string) => void;
  onOpenSplitNote?: (id: string) => void;
  onToggleSplit?: () => void;
  isSplitActive?: boolean;
  onCreateNote: (initialTitle?: string, folderId?: string | null, tags?: string[], initialContentJson?: string) => void;
  onDeleteNote: (id: string) => void;
  onRollbackNote: (content: string, title?: string) => Promise<void>;
  onUpdateLock: (noteId: string, isLocked: boolean, passwordHash?: string, newContent?: string) => Promise<void>;
  onLockNow: (noteId: string) => void;
  onTogglePin?: (id: string, currentPinned?: boolean, e?: React.MouseEvent) => void;
  onDuplicateNote?: (id: string, e: React.MouseEvent) => void;
  isSidebarCollapsed: boolean;
  onToggleSidebar: () => void;
  isCommandPaletteOpen: boolean;
  setIsCommandPaletteOpen: (open: boolean) => void;
  isImportOpen: boolean;
  setIsImportOpen: (open: boolean) => void;
  isSyncOpen: boolean;
  setIsSyncOpen: (open: boolean) => void;
  isHistoryOpen: boolean;
  setIsHistoryOpen: (open: boolean) => void;
  isSetLockOpen: boolean;
  setIsSetLockOpen: (open: boolean) => void;
  isFocusMode?: boolean;
  children?: React.ReactNode;
}

export const AppLayout: React.FC<AppLayoutProps> = ({
  notes,
  activeNote,
  activeNoteId,
  splitNoteId,
  onSelectNote,
  onOpenSplitNote,
  onToggleSplit,
  isSplitActive = false,
  onCreateNote,
  onDeleteNote,
  onRollbackNote,
  onUpdateLock,
  onLockNow,
  onTogglePin,
  onDuplicateNote,
  isSidebarCollapsed,
  onToggleSidebar,
  isCommandPaletteOpen,
  setIsCommandPaletteOpen,
  isImportOpen,
  setIsImportOpen,
  isSyncOpen,
  setIsSyncOpen,
  isHistoryOpen,
  setIsHistoryOpen,
  isSetLockOpen,
  setIsSetLockOpen,
  isFocusMode = false,
  children,
}) => {
  const [isShortcutsOpen, setIsShortcutsOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(() => typeof window !== 'undefined' && window.innerWidth < 768);

  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth < 768);
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const handleSelectNoteWithMobileClose = (id: string) => {
    onSelectNote(id);
    if (isMobile && !isSidebarCollapsed) {
      onToggleSidebar();
    }
  };

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-[#faf8f5] text-[#2c2824] relative">
      {/* Mobile Backdrop Overlay when Sidebar is open (hidden in Focus Mode) */}
      {!isFocusMode && isMobile && !isSidebarCollapsed && (
        <div
          className="fixed inset-0 z-30 bg-black/40 backdrop-blur-2xs transition-opacity"
          onClick={onToggleSidebar}
        />
      )}

      {/* Sidebar Container: hidden in Focus Mode */}
      {!isFocusMode && (
        <div
          className={`${
            isMobile
              ? `fixed inset-y-0 left-0 z-40 transition-transform duration-200 ease-in-out ${
                  isSidebarCollapsed ? '-translate-x-full' : 'translate-x-0 shadow-2xl'
                }`
              : 'relative h-full shrink-0'
          }`}
        >
          <Sidebar
            notes={notes}
            activeNoteId={activeNoteId}
            splitNoteId={splitNoteId}
            onSelectNote={handleSelectNoteWithMobileClose}
            onOpenSplitNote={onOpenSplitNote}
            onCreateNote={onCreateNote}
            onDeleteNote={onDeleteNote}
            onTogglePin={onTogglePin}
            onDuplicateNote={onDuplicateNote}
            isCollapsed={!isMobile && isSidebarCollapsed}
            onToggleCollapse={onToggleSidebar}
            onOpenShortcuts={() => setIsShortcutsOpen(true)}
            onOpenImport={() => setIsImportOpen(true)}
            onOpenSync={() => setIsSyncOpen(true)}
            onOpenCommandPalette={() => setIsCommandPaletteOpen(true)}
          />
        </div>
      )}

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col h-full overflow-hidden bg-[#faf8f5] w-full min-w-0">
        {activeNote ? (
          children
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center p-6 text-center bg-[#faf8f5]">
            {/* Mobile Open Sidebar Button if no note is selected */}
            {isMobile && (
              <button
                type="button"
                onClick={onToggleSidebar}
                className="absolute top-4 left-4 p-2 bg-[#ede7dc] hover:bg-[#ded7ca] text-[#2c2824] rounded-xl border border-[#ded7ca] flex items-center gap-1.5 text-xs font-medium cursor-pointer"
              >
                <Menu className="w-4 h-4" />
                <span>Notes List</span>
              </button>
            )}

            <div className="w-14 h-14 rounded-2xl bg-[#ede7dc] border border-[#dfd7c8] flex items-center justify-center text-[#8c421e] mb-5 shadow-xs">
              <Sparkles className="w-6 h-6" />
            </div>
            <h2 className="text-xl font-semibold text-[#1c1917] mb-2 tracking-tight">
              Chưa chọn Ghi chú
            </h2>
            <p className="text-[#78716c] max-w-sm text-xs sm:text-sm mb-6 leading-relaxed">
              Chọn một ghi chú từ danh sách hoặc tạo ghi chú mới để bắt đầu.
            </p>
            <button
              type="button"
              onClick={() => onCreateNote()}
              className="inline-flex items-center gap-2 bg-[#2c2824] hover:bg-[#44403c] text-[#faf8f5] px-5 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition-all shadow-xs cursor-pointer"
            >
              <Plus className="w-4 h-4 text-[#e5a982]" />
              <span>Tạo Ghi chú mới</span>
            </button>
          </div>
        )}
      </main>

      {/* Global Modals */}
      <ShortcutsModal
        isOpen={isShortcutsOpen}
        onClose={() => setIsShortcutsOpen(false)}
      />

      <SyncSettingsModal
        isOpen={isSyncOpen}
        onClose={() => setIsSyncOpen(false)}
        onSyncComplete={() => {}}
      />

      <CommandPalette
        isOpen={isCommandPaletteOpen}
        onClose={() => setIsCommandPaletteOpen(false)}
        notes={notes}
        onSelectNote={handleSelectNoteWithMobileClose}
        onCreateNote={onCreateNote}
        onOpenImport={() => setIsImportOpen(true)}
        onOpenSync={() => setIsSyncOpen(true)}
        onToggleSidebar={onToggleSidebar}
        onToggleSplit={onToggleSplit}
        isSplitActive={isSplitActive}
      />

      <ImportModal
        isOpen={isImportOpen}
        onClose={() => setIsImportOpen(false)}
        onImportComplete={() => {}}
      />

      {activeNote && (
        <>
          <RevisionHistoryModal
            isOpen={isHistoryOpen}
            onClose={() => setIsHistoryOpen(false)}
            note={activeNote}
            onRollback={onRollbackNote}
          />

          <SetLockModal
            isOpen={isSetLockOpen}
            onClose={() => setIsSetLockOpen(false)}
            note={activeNote}
            onUpdateLock={(isLocked, pHash, newContent) =>
              onUpdateLock(activeNote.id, isLocked, pHash, newContent)
            }
            onLockNow={() => onLockNow(activeNote.id)}
          />
        </>
      )}
    </div>
  );
};
