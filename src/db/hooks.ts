import { useLiveQuery } from 'dexie-react-hooks';
import { useCallback } from 'react';
import { v4 as uuidv4 } from 'uuid';
import { db } from './database';
import type { CreateNoteInput, NoteDocument, NoteRevision, UpdateNoteInput, FolderDocument, CreateFolderInput } from './schema';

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
      folderId: input?.folderId || null,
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
      isLocked: input?.isLocked || false,
      passwordHash: input?.passwordHash,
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
      folderId: source.folderId,
      content: source.content,
      tags: [...(source.tags || [])],
      pinned: false,
      isLocked: source.isLocked,
      passwordHash: source.passwordHash,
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
    await db.revisions.where('noteId').equals(id).delete();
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
        note.content.toLowerCase().includes(normalizedQuery) ||
        note.tags?.some((t) => t.toLowerCase().includes(normalizedQuery))
    );
  }, [normalizedQuery]);

  return searchResults ?? [];
}

/**
 * Hook to fetch all unique tags across all notes.
 */
export function useAllTags(): string[] {
  const tags = useLiveQuery(async () => {
    const all = await db.notes.toArray();
    const set = new Set<string>();
    all.forEach((note) => {
      note.tags?.forEach((t) => set.add(t));
    });
    return Array.from(set).sort();
  });

  return tags ?? [];
}

/**
 * Hook to fetch notes that reference a specific note (Backlinks).
 */
export function useBacklinks(noteId?: string, noteTitle?: string): NoteDocument[] {
  const backlinks = useLiveQuery(async () => {
    if (!noteId) return [];
    const all = await db.notes.toArray();
    const linkPattern = `#note-${noteId}`;
    const titlePattern = noteTitle ? `[[${noteTitle.toLowerCase()}]]` : '';

    return all.filter((n) => {
      if (n.id === noteId) return false;
      const lowerContent = n.content.toLowerCase();
      return (
        lowerContent.includes(linkPattern) ||
        (titlePattern && lowerContent.includes(titlePattern))
      );
    });
  }, [noteId, noteTitle]);

  return backlinks ?? [];
}

/**
 * Hook to fetch revisions of a note.
 */
export function useRevisions(noteId?: string): NoteRevision[] {
  const revisions = useLiveQuery(async () => {
    if (!noteId) return [];
    const list = await db.revisions.where('noteId').equals(noteId).toArray();
    return list.sort((a, b) => b.createdAt - a.createdAt);
  }, [noteId]);

  return revisions ?? [];
}

/**
 * Hook to save a snapshot revision of a note.
 */
export function useSaveRevision() {
  return useCallback(async (note: NoteDocument) => {
    const revision: NoteRevision = {
      id: uuidv4(),
      noteId: note.id,
      title: note.title,
      content: note.content,
      createdAt: Date.now(),
    };
    await db.revisions.add(revision);
  }, []);
}

// ----------------------------------------------------
// FOLDERS HOOKS
// ----------------------------------------------------

/**
 * Hook to fetch all folders.
 */
export function useFolders(): { folders: FolderDocument[]; isLoading: boolean } {
  const folders = useLiveQuery(async () => {
    const all = await db.folders.toArray();
    return all.sort((a, b) => a.name.localeCompare(b.name));
  });

  return {
    folders: folders ?? [],
    isLoading: folders === undefined,
  };
}

/**
 * Hook to create a folder.
 */
export function useCreateFolder() {
  return useCallback(async (input: CreateFolderInput): Promise<FolderDocument> => {
    const now = Date.now();
    const folder: FolderDocument = {
      id: uuidv4(),
      name: input.name.trim() || 'New Folder',
      parentId: input.parentId || null,
      createdAt: now,
      updatedAt: now,
    };
    await db.folders.add(folder);
    return folder;
  }, []);
}

/**
 * Hook to rename a folder.
 */
export function useRenameFolder() {
  return useCallback(async (folderId: string, newName: string) => {
    await db.folders.update(folderId, {
      name: newName.trim() || 'Folder',
      updatedAt: Date.now(),
    });
  }, []);
}

/**
 * Hook to delete a folder (unlinks all notes in that folder back to root).
 */
export function useDeleteFolder() {
  return useCallback(async (folderId: string) => {
    await db.folders.delete(folderId);
    // Unlink notes in this folder
    const notesInFolder = await db.notes.where('folderId').equals(folderId).toArray();
    for (const note of notesInFolder) {
      await db.notes.update(note.id, { folderId: null });
    }
  }, []);
}

/**
 * Hook to move a note into a folder.
 */
export function useMoveNoteToFolder() {
  return useCallback(async (noteId: string, folderId: string | null) => {
    await db.notes.update(noteId, {
      folderId,
      updatedAt: Date.now(),
    });
  }, []);
}
