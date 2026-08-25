export interface FolderDocument {
  id: string; // UUID
  name: string;
  parentId?: string | null; // For nested subfolders
  createdAt: number;
  updatedAt: number;
}

export interface NoteDocument {
  id: string; // UUID
  title: string;
  content: string; // Serialized TipTap JSON or ciphertext
  folderId?: string | null; // ID of the parent folder or null/undefined
  tags?: string[];
  pinned?: boolean;
  isLocked?: boolean; // True if note requires password to enter
  passwordHash?: string; // SHA-256 hash with salt for verification
  createdAt: number; // Unix timestamp in ms
  updatedAt: number; // Unix timestamp in ms
}

export interface NoteRevision {
  id: string; // UUID
  noteId: string;
  title: string;
  content: string;
  createdAt: number;
}

export type CreateNoteInput = {
  title?: string;
  content?: string;
  folderId?: string | null;
  tags?: string[];
  pinned?: boolean;
  isLocked?: boolean;
  passwordHash?: string;
};

export type UpdateNoteInput = {
  title?: string;
  content?: string;
  folderId?: string | null;
  tags?: string[];
  pinned?: boolean;
  isLocked?: boolean;
  passwordHash?: string;
};

export type CreateFolderInput = {
  name: string;
  parentId?: string | null;
};
