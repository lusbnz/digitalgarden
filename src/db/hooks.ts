import { useLiveQuery } from 'dexie-react-hooks';
import { useCallback } from 'react';
import { v4 as uuidv4 } from 'uuid';
import { db } from './database';
import type { CreateNoteInput, NoteDocument, UpdateNoteInput } from './schema';

/**
 * Returns all notes sorted by pinned first, then updatedAt descending.
 * Subscribes reactively via useLiveQuery.
 */
export function useNotes(): { notes: NoteDocument[]; isLoading: boolean } {
  const notes = useLiveQuery(async () => {
    const all = await db.notes.toArray();
    return all.sort((a, b) => {
      // Pinned items first
      if (a.pinned && !b.pinned) return -1;
      if (!a.pinned && b.pinned) return 1;
      return b.updatedAt - a.updatedAt;
    });
  });

  return {
    notes: notes ?? [],
    isLoading: notes === undefined,
  };
}

/**
 * Returns a single note by id. Subscribes reactively.
 */
export function useNote(id: string | null | undefined): {
  note: NoteDocument | undefined;
  isLoading: boolean;
} {
  const note = useLiveQuery<NoteDocument | undefined>(
    () => (id ? db.notes.get(id) : undefined),
    [id]
  );
  return {
    note,
    isLoading: id ? note === undefined : false,
  };
}

/**
 * Hook to create a new note document.
 */
export function useCreateNote() {
  return useCallback(async (input?: CreateNoteInput): Promise<NoteDocument> => {
    const now = Date.now();
    const newNote: NoteDocument = {
      id: uuidv4(),
      title: input?.title?.trim() || 'Untitled Note',
      content:
        input?.content ||
        JSON.stringify({
          type: 'doc',
          content: [
            {
              type: 'paragraph',
              content: [],
            },
          ],
        }),
      tags: input?.tags || [],
      pinned: input?.pinned || false,
      createdAt: now,
      updatedAt: now,
    };

    await db.notes.add(newNote);
    return newNote;
  }, []);
}

/**
 * Hook to update an existing note document.
 */
export function useUpdateNote() {
  return useCallback(async (id: string, updates: UpdateNoteInput) => {
    const patch: Partial<NoteDocument> = {
      ...updates,
      updatedAt: Date.now(),
    };
    if (patch.title !== undefined) {
      patch.title = patch.title.trim() === '' ? 'Untitled Note' : patch.title;
    }
    await db.notes.update(id, patch);
  }, []);
}

/**
 * Hook to toggle pin state of a note.
 */
export function useTogglePinNote() {
  return useCallback(async (id: string, currentPinned?: boolean) => {
    await db.notes.update(id, {
      pinned: !currentPinned,
      updatedAt: Date.now(),
    });
  }, []);
}

/**
 * Hook to duplicate an existing note.
 */
export function useDuplicateNote() {
  return useCallback(async (id: string): Promise<NoteDocument | undefined> => {
    const source = await db.notes.get(id);
    if (!source) return undefined;

    const now = Date.now();
    const duplicate: NoteDocument = {
      id: uuidv4(),
      title: `${source.title} (Copy)`,
      content: source.content,
      tags: [...(source.tags || [])],
      pinned: false,
      createdAt: now,
      updatedAt: now,
    };

    await db.notes.add(duplicate);
    return duplicate;
  }, []);
}

/**
 * Hook to delete a note document.
 */
export function useDeleteNote() {
  return useCallback(async (id: string) => {
    await db.notes.delete(id);
  }, []);
}

/**
 * Hook to search notes by title or content query.
 */
export function useSearchNotes(query: string): NoteDocument[] {
  const normalizedQuery = query.toLowerCase().trim();
  const searchResults = useLiveQuery(async () => {
    const all = await db.notes.toArray();
    if (!normalizedQuery) {
      return all.sort((a, b) => {
        if (a.pinned && !b.pinned) return -1;
        if (!a.pinned && b.pinned) return 1;
        return b.updatedAt - a.updatedAt;
      });
    }
    return all.filter(
      (note) =>
        note.title.toLowerCase().includes(normalizedQuery) ||
        note.content.toLowerCase().includes(normalizedQuery)
    );
  }, [normalizedQuery]);

  return searchResults ?? [];
}
