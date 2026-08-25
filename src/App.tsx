import { useEffect, useState, useCallback, useRef } from 'react';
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

  // Persist active note id
  const handleSelectNote = useCallback((id: string) => {
    setActiveNoteId(id);
    localStorage.setItem('digitalgarden:activeNoteId', id);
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
        const remaining = notes.filter((n) => n.id !== id);
        if (remaining.length > 0) {
          handleSelectNote(remaining[0].id);
        } else {
          setActiveNoteId(null);
          localStorage.removeItem('digitalgarden:activeNoteId');
        }
      }
    },
    [deleteNote, activeNoteId, notes, handleSelectNote]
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
      if (!activeNoteId) return;
      await updateNote(activeNoteId, {
        content,
        ...(title ? { title } : {}),
      });
    },
    [activeNoteId, updateNote]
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

  // Global Keyboard shortcuts (Cmd+K, Cmd+N, Cmd+\)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Cmd/Ctrl + K -> Command Palette
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setIsCommandPaletteOpen((prev) => !prev);
      }

      // Cmd/Ctrl + N -> New Note
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'n') {
        e.preventDefault();
        handleCreateNote();
      }

      // Cmd/Ctrl + \ -> Toggle Sidebar
      if ((e.metaKey || e.ctrlKey) && e.key === '\\') {
        e.preventDefault();
        handleToggleSidebar();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleCreateNote, handleToggleSidebar]);

  const { note: activeNote } = useNote(activeNoteId);

  return (
    <AppLayout
      notes={notes}
      activeNote={activeNote}
      activeNoteId={activeNoteId}
      onSelectNote={handleSelectNote}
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
      {activeNote && (
        <Editor
          key={`${activeNote.id}-${activeNote.isLocked && !unlockedNotes[activeNote.id] ? 'locked' : 'unlocked'}`}
          note={activeNote}
          isUnlocked={!activeNote.isLocked || !!unlockedNotes[activeNote.id]}
          onUnlockNote={handleUnlockNote}
          onSaveContent={handleSaveContent}
          onUpdateTitle={handleUpdateTitle}
          onDeleteNote={handleDeleteNote}
          onSelectNote={handleSelectNote}
          onOpenHistory={() => setIsHistoryOpen(true)}
          onOpenSetLock={() => setIsSetLockOpen(true)}
          onToggleSidebar={handleToggleSidebar}
          isFocusMode={isFocusMode}
          onToggleFocusMode={() => setIsFocusMode((prev) => !prev)}
        />
      )}
    </AppLayout>
  );
}

export default App;
