import { useEffect, useState, useCallback } from 'react';
import { seedInitialNotesIfEmpty } from './db/database';
import {
  useNotes,
  useNote,
  useCreateNote,
  useUpdateNote,
  useDeleteNote,
  useTogglePinNote,
  useDuplicateNote,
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

  const [activeNoteId, setActiveNoteId] = useState<string | null>(() => {
    return localStorage.getItem('digitalgarden:activeNoteId') || localStorage.getItem('devgarden:activeNoteId') || null;
  });

  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState<boolean>(() => {
    return (
      localStorage.getItem('digitalgarden:sidebarCollapsed') === 'true' ||
      localStorage.getItem('devgarden:sidebarCollapsed') === 'true'
    );
  });

  // Seed sample notes on first run
  useEffect(() => {
    seedInitialNotesIfEmpty();
  }, []);

  // Set default active note if none selected once notes load
  useEffect(() => {
    if (!activeNoteId && notes.length > 0) {
      setActiveNoteId(notes[0].id);
    } else if (activeNoteId && notes.length > 0) {
      // If currently selected note doesn't exist anymore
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
    async (initialTitle?: string) => {
      const newNote = await createNote({
        title: initialTitle?.trim() || 'Untitled Note',
        content: JSON.stringify({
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

  // Update note content
  const handleSaveContent = useCallback(
    async (id: string, contentJson: string) => {
      await updateNote(id, { content: contentJson });
    },
    [updateNote]
  );

  // Update note title
  const handleUpdateTitle = useCallback(
    async (id: string, title: string) => {
      await updateNote(id, { title });
    },
    [updateNote]
  );

  // Global Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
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
      onTogglePin={handleTogglePin}
      onDuplicateNote={handleDuplicateNote}
      isSidebarCollapsed={isSidebarCollapsed}
      onToggleSidebar={handleToggleSidebar}
    >
      {activeNote && (
        <Editor
          key={activeNote.id}
          note={activeNote}
          onSaveContent={handleSaveContent}
          onUpdateTitle={handleUpdateTitle}
          onDeleteNote={handleDeleteNote}
          onSelectNote={handleSelectNote}
        />
      )}
    </AppLayout>
  );
}

export default App;
