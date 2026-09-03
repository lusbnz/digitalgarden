import React, { useEffect, useState, useCallback, useRef } from 'react';
import { seedInitialNotesIfEmpty } from './db/database';
import {
  useNotes,
  useNote,
  useCreateNote,
  useUpdateNote,
  useDeleteNote,
  useTogglePinNote,
  useDuplicateNote,
  useSaveRevision,
} from './db/hooks';
import { AppLayout } from './components/layout/AppLayout';
import { Editor } from './components/editor/Editor';
import { GripVertical } from 'lucide-react';

export function App() {
  const { notes } = useNotes();
  const createNote = useCreateNote();
  const updateNote = useUpdateNote();
  const deleteNote = useDeleteNote();
  const togglePinNote = useTogglePinNote();
  const duplicateNote = useDuplicateNote();
  const saveRevision = useSaveRevision();

  const [activeNoteId, setActiveNoteId] = useState<string | null>(() => {
    return localStorage.getItem('digitalgarden:activeNoteId') || localStorage.getItem('devgarden:activeNoteId') || null;
  });

  const [splitNoteId, setSplitNoteId] = useState<string | null>(() => {
    return localStorage.getItem('digitalgarden:splitNoteId') || null;
  });

  const [activePane, setActivePane] = useState<'left' | 'right'>('left');

  const [splitRatio, setSplitRatio] = useState<number>(() => {
    const saved = localStorage.getItem('digitalgarden:splitRatio');
    return saved ? Number(saved) : 50;
  });

  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState<boolean>(() => {
    return (
      localStorage.getItem('digitalgarden:sidebarCollapsed') === 'true' ||
      localStorage.getItem('devgarden:sidebarCollapsed') === 'true'
    );
  });

  // Modal open states
  const [isCommandPaletteOpen, setIsCommandPaletteOpen] = useState(false);
  const [isImportOpen, setIsImportOpen] = useState(false);
  const [isSyncOpen, setIsSyncOpen] = useState(false);
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);
  const [isSetLockOpen, setIsSetLockOpen] = useState(false);
  const [isFocusMode, setIsFocusMode] = useState(false);

  // In-memory unlocked notes session state
  const [unlockedNotes, setUnlockedNotes] = useState<Record<string, boolean>>({});

  const lastSavedRevisionTimeRef = useRef<Record<string, number>>({});
  const splitContainerRef = useRef<HTMLDivElement>(null);

  // Seed sample notes on first run
  useEffect(() => {
    seedInitialNotesIfEmpty();
  }, []);

  // Set default active note if none selected once notes load
  useEffect(() => {
    if (!activeNoteId && notes.length > 0) {
      setActiveNoteId(notes[0].id);
    } else if (activeNoteId && notes.length > 0) {
      const exists = notes.some((n) => n.id === activeNoteId);
      if (!exists) {
        setActiveNoteId(notes[0]?.id ?? null);
      }
    }
  }, [notes, activeNoteId]);

  // Clean up invalid splitNoteId if deleted
  useEffect(() => {
    if (splitNoteId && notes.length > 0) {
      const exists = notes.some((n) => n.id === splitNoteId);
      if (!exists) {
        setSplitNoteId(null);
        localStorage.removeItem('digitalgarden:splitNoteId');
      }
    }
  }, [notes, splitNoteId]);

  // Persist active note id into current active pane
  const handleSelectNote = useCallback(
    (id: string, targetPane?: 'left' | 'right') => {
      const pane = targetPane || (splitNoteId ? activePane : 'left');
      if (pane === 'right') {
        setSplitNoteId(id);
        setActivePane('right');
        localStorage.setItem('digitalgarden:splitNoteId', id);
      } else {
        setActiveNoteId(id);
        setActivePane('left');
        localStorage.setItem('digitalgarden:activeNoteId', id);
      }
    },
    [splitNoteId, activePane]
  );

  // Open note in split view (right pane)
  const handleOpenSplit = useCallback(
    (noteId?: string) => {
      if (noteId) {
        setSplitNoteId(noteId);
        setActivePane('right');
        localStorage.setItem('digitalgarden:splitNoteId', noteId);
      } else {
        const candidate = notes.find((n) => n.id !== activeNoteId);
        const targetId = candidate ? candidate.id : activeNoteId;
        if (targetId) {
          setSplitNoteId(targetId);
          setActivePane('right');
          localStorage.setItem('digitalgarden:splitNoteId', targetId);
        }
      }
    },
    [notes, activeNoteId]
  );

  // Close split view
  const handleCloseSplit = useCallback(() => {
    setSplitNoteId(null);
    setActivePane('left');
    localStorage.removeItem('digitalgarden:splitNoteId');
  }, []);

  // Toggle split view
  const handleToggleSplit = useCallback(() => {
    if (splitNoteId) {
      handleCloseSplit();
    } else {
      handleOpenSplit();
    }
  }, [splitNoteId, handleCloseSplit, handleOpenSplit]);

  // Handle resizable split divider drag
  const handleDividerMouseDown = useCallback((e: React.MouseEvent) => {
    e.preventDefault();
    const handleMouseMove = (moveEvent: MouseEvent) => {
      if (!splitContainerRef.current) return;
      const rect = splitContainerRef.current.getBoundingClientRect();
      const newRatio = ((moveEvent.clientX - rect.left) / rect.width) * 100;
      const clampedRatio = Math.min(Math.max(newRatio, 20), 80);
      setSplitRatio(clampedRatio);
      localStorage.setItem('digitalgarden:splitRatio', String(clampedRatio));
    };
    const handleMouseUp = () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };
    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);
  }, []);

  // Toggle sidebar
  const handleToggleSidebar = useCallback(() => {
    setIsSidebarCollapsed((prev) => {
      const next = !prev;
      localStorage.setItem('digitalgarden:sidebarCollapsed', String(next));
      return next;
    });
  }, []);

  // Create new note
  const handleCreateNote = useCallback(
    async (initialTitle?: string, folderId?: string | null, tags?: string[], initialContentJson?: string) => {
      const newNote = await createNote({
        title: initialTitle?.trim() || 'Untitled Note',
        folderId: folderId || null,
        tags: tags || [],
        content:
          initialContentJson ||
          JSON.stringify({
            type: 'doc',
            content: [
              {
                type: 'paragraph',
                content: [],
              },
            ],
          }),
      });
      handleSelectNote(newNote.id);
    },
    [createNote, handleSelectNote]
  );

  // Toggle pin
  const handleTogglePin = useCallback(
    async (id: string, currentPinned?: boolean, e?: React.MouseEvent) => {
      e?.stopPropagation();
      await togglePinNote(id, currentPinned);
    },
    [togglePinNote]
  );

  // Duplicate note
  const handleDuplicateNote = useCallback(
    async (id: string, e: React.MouseEvent) => {
      e.stopPropagation();
      const dup = await duplicateNote(id);
      if (dup) {
        handleSelectNote(dup.id);
      }
    },
    [duplicateNote, handleSelectNote]
  );

  // Delete note
  const handleDeleteNote = useCallback(
    async (id: string) => {
      await deleteNote(id);
      if (activeNoteId === id) {
        const remaining = notes.filter((n) => n.id !== id && n.id !== splitNoteId);
        if (remaining.length > 0) {
          handleSelectNote(remaining[0].id, 'left');
        } else {
          setActiveNoteId(null);
          localStorage.removeItem('digitalgarden:activeNoteId');
        }
      }
      if (splitNoteId === id) {
        handleCloseSplit();
      }
    },
    [deleteNote, activeNoteId, splitNoteId, notes, handleSelectNote, handleCloseSplit]
  );

  // Update note content with automatic periodic snapshot creation
  const handleSaveContent = useCallback(
    async (id: string, contentJson: string) => {
      await updateNote(id, { content: contentJson });

      // Save revision snapshot max once every 2 minutes per note
      const now = Date.now();
      const last = lastSavedRevisionTimeRef.current[id] || 0;
      if (now - last > 120000) {
        const current = notes.find((n) => n.id === id);
        if (current) {
          await saveRevision({ ...current, content: contentJson });
          lastSavedRevisionTimeRef.current[id] = now;
        }
      }
    },
    [updateNote, notes, saveRevision]
  );

  // Update note title
  const handleUpdateTitle = useCallback(
    async (id: string, title: string) => {
      await updateNote(id, { title });
    },
    [updateNote]
  );

  // Rollback note from revision
  const handleRollbackNote = useCallback(
    async (content: string, title?: string) => {
      const targetId = activePane === 'right' && splitNoteId ? splitNoteId : activeNoteId;
      if (!targetId) return;
      await updateNote(targetId, {
        content,
        ...(title ? { title } : {}),
      });
    },
    [activePane, splitNoteId, activeNoteId, updateNote]
  );

  // Unlock note for the current session
  const handleUnlockNote = useCallback(
    async (id: string, decryptedContent?: string) => {
      setUnlockedNotes((prev) => ({ ...prev, [id]: true }));
      if (decryptedContent) {
        await updateNote(id, { content: decryptedContent });
      }
    },
    [updateNote]
  );

  // Lock note immediately
  const handleLockNow = useCallback((id: string) => {
    setUnlockedNotes((prev) => ({ ...prev, [id]: false }));
  }, []);

  // Update lock settings in DB
  const handleUpdateLock = useCallback(
    async (noteId: string, isLocked: boolean, passwordHash?: string, newContent?: string) => {
      await updateNote(noteId, {
        isLocked,
        passwordHash: isLocked ? passwordHash : undefined,
        ...(newContent ? { content: newContent } : {}),
      });
      if (isLocked) {
        setUnlockedNotes((prev) => ({ ...prev, [noteId]: false }));
      } else {
        setUnlockedNotes((prev) => ({ ...prev, [noteId]: true }));
      }
    },
    [updateNote]
  );

  // Global Keyboard shortcuts (Cmd+K, Cmd+N, Cmd+\, Cmd+Alt+\)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Cmd/Ctrl + K -> Command Palette
      if ((e.metaKey || e.ctrlKey) && !e.altKey && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setIsCommandPaletteOpen((prev) => !prev);
      }

      // Cmd/Ctrl + N -> New Note
      if ((e.metaKey || e.ctrlKey) && !e.altKey && e.key.toLowerCase() === 'n') {
        e.preventDefault();
        handleCreateNote();
      }

      // Cmd/Ctrl + Alt/Option + \ -> Toggle Split View
      if ((e.metaKey || e.ctrlKey) && e.altKey && e.key === '\\') {
        e.preventDefault();
        handleToggleSplit();
      }

      // Cmd/Ctrl + \ -> Toggle Sidebar
      if ((e.metaKey || e.ctrlKey) && !e.altKey && e.key === '\\') {
        e.preventDefault();
        handleToggleSidebar();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleCreateNote, handleToggleSidebar, handleToggleSplit]);

  const { note: activeNote } = useNote(activeNoteId);
  const { note: splitNote } = useNote(splitNoteId);

  const currentModalNote = activePane === 'right' && splitNote ? splitNote : activeNote;

  const isDualView = !!(splitNoteId && splitNote && activeNote);

  return (
    <AppLayout
      notes={notes}
      activeNote={currentModalNote}
      activeNoteId={activeNoteId}
      splitNoteId={splitNoteId}
      onSelectNote={handleSelectNote}
      onOpenSplitNote={handleOpenSplit}
      onToggleSplit={handleToggleSplit}
      isSplitActive={isDualView}
      onCreateNote={handleCreateNote}
      onDeleteNote={handleDeleteNote}
      onRollbackNote={handleRollbackNote}
      onUpdateLock={handleUpdateLock}
      onLockNow={handleLockNow}
      onTogglePin={handleTogglePin}
      onDuplicateNote={handleDuplicateNote}
      isSidebarCollapsed={isSidebarCollapsed}
      onToggleSidebar={handleToggleSidebar}
      isCommandPaletteOpen={isCommandPaletteOpen}
      setIsCommandPaletteOpen={setIsCommandPaletteOpen}
      isImportOpen={isImportOpen}
      setIsImportOpen={setIsImportOpen}
      isSyncOpen={isSyncOpen}
      setIsSyncOpen={setIsSyncOpen}
      isHistoryOpen={isHistoryOpen}
      setIsHistoryOpen={setIsHistoryOpen}
      isSetLockOpen={isSetLockOpen}
      setIsSetLockOpen={setIsSetLockOpen}
      isFocusMode={isFocusMode}
    >
      {isDualView ? (
        /* Split Dual-Pane View */
        <div
          ref={splitContainerRef}
          className="flex-1 flex flex-col md:flex-row h-full overflow-hidden w-full relative select-text"
        >
          {/* Left Editor Pane */}
          <div
            style={{ width: typeof window !== 'undefined' && window.innerWidth >= 768 ? `${splitRatio}%` : '100%' }}
            className="h-full flex flex-col overflow-hidden shrink-0 border-b md:border-b-0 md:border-r border-[#e7e1d5]"
          >
            <Editor
              key={`left-${activeNote.id}-${activeNote.isLocked && !unlockedNotes[activeNote.id] ? 'locked' : 'unlocked'}`}
              note={activeNote}
              isUnlocked={!activeNote.isLocked || !!unlockedNotes[activeNote.id]}
              onUnlockNote={handleUnlockNote}
              onSaveContent={handleSaveContent}
              onUpdateTitle={handleUpdateTitle}
              onDeleteNote={handleDeleteNote}
              onSelectNote={(id) => handleSelectNote(id, 'left')}
              onOpenHistory={() => {
                setActivePane('left');
                setIsHistoryOpen(true);
              }}
              onOpenSetLock={() => {
                setActivePane('left');
                setIsSetLockOpen(true);
              }}
              onToggleSidebar={handleToggleSidebar}
              isFocusMode={isFocusMode}
              onToggleFocusMode={() => setIsFocusMode((prev) => !prev)}
              isSplitActive={true}
              panePosition="left"
              isActivePane={activePane === 'left'}
              onFocusPane={() => setActivePane('left')}
              onToggleSplit={handleToggleSplit}
            />
          </div>

          {/* Resizable Divider Handle (Hidden on Mobile) */}
          <div
            onMouseDown={handleDividerMouseDown}
            onDoubleClick={() => {
              setSplitRatio(50);
              localStorage.setItem('digitalgarden:splitRatio', '50');
            }}
            title="Kéo để chỉnh độ rộng 2 khung (Nhấn đúp để đặt lại 50%)"
            className="hidden md:flex items-center justify-center w-2.5 hover:w-3 -ml-1 -mr-1 z-30 cursor-col-resize group transition-all shrink-0 hover:bg-[#c26d41]/20 select-none"
          >
            <div className="w-[1px] h-full bg-[#ded7ca] group-hover:bg-[#ad5a2d] transition-colors relative flex items-center justify-center">
              <div className="w-4 h-7 rounded-full bg-[#ede7dc] border border-[#ded7ca] shadow-xs flex items-center justify-center group-hover:bg-[#c26d41] group-hover:text-white text-[#8c827a] transition-all">
                <GripVertical className="w-3 h-3" />
              </div>
            </div>
          </div>

          {/* Right Editor Pane */}
          <div
            style={{ width: typeof window !== 'undefined' && window.innerWidth >= 768 ? `${100 - splitRatio}%` : '100%' }}
            className="h-full flex flex-col overflow-hidden shrink-0"
          >
            <Editor
              key={`right-${splitNote.id}-${splitNote.isLocked && !unlockedNotes[splitNote.id] ? 'locked' : 'unlocked'}`}
              note={splitNote}
              isUnlocked={!splitNote.isLocked || !!unlockedNotes[splitNote.id]}
              onUnlockNote={handleUnlockNote}
              onSaveContent={handleSaveContent}
              onUpdateTitle={handleUpdateTitle}
              onDeleteNote={handleDeleteNote}
              onSelectNote={(id) => handleSelectNote(id, 'right')}
              onOpenHistory={() => {
                setActivePane('right');
                setIsHistoryOpen(true);
              }}
              onOpenSetLock={() => {
                setActivePane('right');
                setIsSetLockOpen(true);
              }}
              onToggleSidebar={handleToggleSidebar}
              isFocusMode={isFocusMode}
              onToggleFocusMode={() => setIsFocusMode((prev) => !prev)}
              isSplitActive={true}
              panePosition="right"
              isActivePane={activePane === 'right'}
              onFocusPane={() => setActivePane('right')}
              onToggleSplit={handleToggleSplit}
              onCloseSplit={handleCloseSplit}
            />
          </div>
        </div>
      ) : (
        /* Single Editor View */
        activeNote && (
          <Editor
            key={`single-${activeNote.id}-${activeNote.isLocked && !unlockedNotes[activeNote.id] ? 'locked' : 'unlocked'}`}
            note={activeNote}
            isUnlocked={!activeNote.isLocked || !!unlockedNotes[activeNote.id]}
            onUnlockNote={handleUnlockNote}
            onSaveContent={handleSaveContent}
            onUpdateTitle={handleUpdateTitle}
            onDeleteNote={handleDeleteNote}
            onSelectNote={(id) => handleSelectNote(id, 'left')}
            onOpenHistory={() => setIsHistoryOpen(true)}
            onOpenSetLock={() => setIsSetLockOpen(true)}
            onToggleSidebar={handleToggleSidebar}
            isFocusMode={isFocusMode}
            onToggleFocusMode={() => setIsFocusMode((prev) => !prev)}
            isSplitActive={false}
            panePosition="left"
            isActivePane={true}
            onToggleSplit={handleToggleSplit}
          />
        )
      )}
    </AppLayout>
  );
}

export default App;
