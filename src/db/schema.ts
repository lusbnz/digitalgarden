export interface NoteDocument {
  id: string; // UUID
  title: string;
  content: string; // Serialized TipTap JSON
  tags?: string[];
  pinned?: boolean;
  createdAt: number; // Unix timestamp in ms
  updatedAt: number; // Unix timestamp in ms
}

export type CreateNoteInput = {
  title?: string;
  content?: string;
  tags?: string[];
  pinned?: boolean;
};

export type UpdateNoteInput = {
  title?: string;
  content?: string;
  tags?: string[];
  pinned?: boolean;
};
