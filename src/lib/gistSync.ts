import type { NoteDocument } from '../db/schema';
import { db } from '../db/database';

export interface GistSyncSettings {
  token: string;
  gistId?: string;
  lastSyncedAt?: number;
  autoSync?: boolean;
}

const STORAGE_KEY = 'digitalgarden:gistSync';

export function getGistSyncSettings(): GistSyncSettings {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : { token: '', gistId: '', lastSyncedAt: 0, autoSync: false };
  } catch {
    return { token: '', gistId: '', lastSyncedAt: 0, autoSync: false };
  }
}

export function saveGistSyncSettings(settings: GistSyncSettings) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
}

/**
 * Pushes all notes from IndexedDB to a private GitHub Gist.
 */
export async function pushNotesToGist(token: string, existingGistId?: string): Promise<{ gistId: string; count: number }> {
  const notes = await db.notes.toArray();
  const backupData = {
    appName: 'Digital Garden',
    exportedAt: new Date().toISOString(),
    totalNotes: notes.length,
    notes,
  };

  const payload = {
    description: 'Digital Garden — Developer Wiki Backup',
    public: false,
    files: {
      'digitalgarden_backup.json': {
        content: JSON.stringify(backupData, null, 2),
      },
    },
  };

  let response: Response;
  if (existingGistId) {
    response = await fetch(`https://api.github.com/gists/${existingGistId}`, {
      method: 'PATCH',
      headers: {
        Authorization: `token ${token}`,
        Accept: 'application/vnd.github.v3+json',
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
    });
  } else {
    response = await fetch('https://api.github.com/gists', {
      method: 'POST',
      headers: {
        Authorization: `token ${token}`,
        Accept: 'application/vnd.github.v3+json',
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
    });
  }

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`GitHub Gist API error: ${response.status} ${errorText}`);
  }

  const data = await response.json();
  const gistId = data.id as string;

  saveGistSyncSettings({
    token,
    gistId,
    lastSyncedAt: Date.now(),
    autoSync: true,
  });

  return { gistId, count: notes.length };
}

/**
 * Pulls notes from a GitHub Gist and merges into IndexedDB.
 */
export async function pullNotesFromGist(token: string, gistId: string): Promise<number> {
  const response = await fetch(`https://api.github.com/gists/${gistId}`, {
    headers: {
      Authorization: `token ${token}`,
      Accept: 'application/vnd.github.v3+json',
    },
  });

  if (!response.ok) {
    throw new Error(`Failed to fetch Gist: ${response.status}`);
  }

  const data = await response.json();
  const file = data.files?.['digitalgarden_backup.json'];
  if (!file || !file.content) {
    throw new Error('Gist does not contain valid digitalgarden_backup.json');
  }

  const parsed = JSON.parse(file.content);
  const notes: NoteDocument[] = parsed.notes || [];

  if (Array.isArray(notes) && notes.length > 0) {
    await db.notes.bulkPut(notes);
  }

  saveGistSyncSettings({
    token,
    gistId,
    lastSyncedAt: Date.now(),
    autoSync: true,
  });

  return notes.length;
}
