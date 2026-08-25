import React, { useState } from 'react';
import { Sidebar } from './Sidebar';
import { ShortcutsModal } from '../modals/ShortcutsModal';
import type { NoteDocument } from '../../db/schema';
import { Sparkles, Plus } from 'lucide-react';

interface AppLayoutProps {
  notes: NoteDocument[];
  activeNote: NoteDocument | undefined;
  activeNoteId: string | null;
  onSelectNote: (id: string) => void;
  onCreateNote: (initialTitle?: string) => void;
  onDeleteNote: (id: string) => void;
  onTogglePin?: (id: string, currentPinned?: boolean, e?: React.MouseEvent) => void;
  onDuplicateNote?: (id: string, e: React.MouseEvent) => void;
  isSidebarCollapsed: boolean;
  onToggleSidebar: () => void;
  children?: React.ReactNode;
}

export const AppLayout: React.FC<AppLayoutProps> = ({
  notes,
  activeNote,
  activeNoteId,
  onSelectNote,
  onCreateNote,
  onDeleteNote,
  onTogglePin,
  onDuplicateNote,
  isSidebarCollapsed,
  onToggleSidebar,
  children,
}) => {
  const [isShortcutsOpen, setIsShortcutsOpen] = useState(false);

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-[#faf8f5] text-[#2c2824]">
      <Sidebar
        notes={notes}
        activeNoteId={activeNoteId}
        onSelectNote={onSelectNote}
        onCreateNote={onCreateNote}
        onDeleteNote={onDeleteNote}
        onTogglePin={onTogglePin}
        onDuplicateNote={onDuplicateNote}
        isCollapsed={isSidebarCollapsed}
        onToggleCollapse={onToggleSidebar}
        onOpenShortcuts={() => setIsShortcutsOpen(true)}
      />

      <main className="flex-1 flex flex-col h-full overflow-hidden bg-[#faf8f5]">
        {activeNote ? (
          children
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center p-8 text-center bg-[#faf8f5]">
            <div className="w-14 h-14 rounded-2xl bg-[#ede7dc] border border-[#dfd7c8] flex items-center justify-center text-[#8c421e] mb-5 shadow-xs">
              <Sparkles className="w-6 h-6" />
            </div>
            <h2 className="text-xl font-semibold text-[#1c1917] mb-2 tracking-tight">
              No Note Selected
            </h2>
            <p className="text-[#78716c] max-w-sm text-sm mb-6 leading-relaxed">
              Select a note from your garden or create a new one to begin writing.
            </p>
            <button
              type="button"
              onClick={() => onCreateNote()}
              className="flex items-center gap-2 px-4 py-2 bg-[#2c2824] hover:bg-[#44403c] active:bg-[#1c1917] text-[#faf8f5] rounded-lg text-sm font-medium transition-all shadow-xs cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Create New Note</span>
            </button>
          </div>
        )}
      </main>

      <ShortcutsModal
        isOpen={isShortcutsOpen}
        onClose={() => setIsShortcutsOpen(false)}
      />
    </div>
  );
};
