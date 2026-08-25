import Dexie, { type EntityTable } from 'dexie';
import { v4 as uuidv4 } from 'uuid';
import type { NoteDocument, NoteRevision, FolderDocument } from './schema';

class DevWikiDatabase extends Dexie {
  notes!: EntityTable<NoteDocument, 'id'>;
  revisions!: EntityTable<NoteRevision, 'id'>;
  folders!: EntityTable<FolderDocument, 'id'>;

  constructor() {
    super('DevGardenDB');
    this.version(1).stores({
      notes: 'id, title, createdAt, updatedAt',
    });
    this.version(2).stores({
      notes: 'id, title, createdAt, updatedAt, *tags',
      revisions: 'id, noteId, createdAt',
    });
    // Version 3 adding folders table and folderId indexing on notes
    this.version(3).stores({
      notes: 'id, title, folderId, createdAt, updatedAt, *tags',
      revisions: 'id, noteId, createdAt',
      folders: 'id, name, parentId, createdAt',
    });
  }
}

export const db = new DevWikiDatabase();

// Seed initial notes & sample folders if DB is brand new
export async function seedInitialNotesIfEmpty() {
  const count = await db.notes.count();
  if (count > 0) return;

  const now = Date.now();

  // Create sample folders
  const docsFolderId = uuidv4();
  const snippetsFolderId = uuidv4();

  const sampleFolders: FolderDocument[] = [
    {
      id: docsFolderId,
      name: '📖 Documentation',
      parentId: null,
      createdAt: now,
      updatedAt: now,
    },
    {
      id: snippetsFolderId,
      name: '⚡ Code Snippets',
      parentId: null,
      createdAt: now,
      updatedAt: now,
    },
  ];

  await db.folders.bulkAdd(sampleFolders);

  const welcomeNote: NoteDocument = {
    id: uuidv4(),
    title: '🌿 Welcome to Digital Garden',
    folderId: docsFolderId,
    tags: ['guide', 'getting-started'],
    content: JSON.stringify({
      type: 'doc',
      content: [
        {
          type: 'heading',
          attrs: { level: 1 },
          content: [{ type: 'text', text: 'Welcome to your Developer Wiki' }],
        },
        {
          type: 'paragraph',
          content: [
            {
              type: 'text',
              text: 'Digital Garden is an offline-first, lightning-fast developer wiki engineered for logging workflows, snippets, and structured notes. Everything is stored locally in IndexedDB with zero-latency auto-saving.',
            },
          ],
        },
        {
          type: 'heading',
          attrs: { level: 2 },
          content: [{ type: 'text', text: '🚀 Key Features' }],
        },
        {
          type: 'bulletList',
          content: [
            {
              type: 'listItem',
              content: [
                {
                  type: 'paragraph',
                  content: [
                    { type: 'text', marks: [{ type: 'bold' }], text: 'Folder Tree: ' },
                    { type: 'text', text: 'Organize notes hierarchically into folders & subfolders.' },
                  ],
                },
              ],
            },
            {
              type: 'listItem',
              content: [
                {
                  type: 'paragraph',
                  content: [
                    { type: 'text', marks: [{ type: 'bold' }], text: 'Slash Commands: ' },
                    { type: 'text', text: 'Type ' },
                    { type: 'text', marks: [{ type: 'code' }], text: '/' },
                    { type: 'text', text: ' on any line to insert Headings, Mermaid diagrams, Callouts, Tables, and Checklists.' },
                  ],
                },
              ],
            },
            {
              type: 'listItem',
              content: [
                {
                  type: 'paragraph',
                  content: [
                    { type: 'text', marks: [{ type: 'bold' }], text: 'Wiki Linking: ' },
                    { type: 'text', text: 'Type ' },
                    { type: 'text', marks: [{ type: 'code' }], text: '[[' },
                    { type: 'text', text: ' anywhere to autocomplete links to other notes.' },
                  ],
                },
              ],
            },
          ],
        },
        {
          type: 'heading',
          attrs: { level: 2 },
          content: [{ type: 'text', text: '💡 Code Highlighting Sample' }],
        },
        {
          type: 'codeBlock',
          attrs: { language: 'typescript' },
          content: [
            {
              type: 'text',
              text: `// Zero-latency reactive query with Dexie\nimport { useLiveQuery } from 'dexie-react-hooks';\nimport { db } from './db/database';\n\nexport function useNotes() {\n  return useLiveQuery(() => \n    db.notes.orderBy('updatedAt').reverse().toArray()\n  ) ?? [];\n}`,
            },
          ],
        },
      ],
    }),
    createdAt: now - 3600000,
    updatedAt: now - 3600000,
  };

  const codeSnippetNote: NoteDocument = {
    id: uuidv4(),
    title: '⚡ React Performance & Patterns',
    folderId: snippetsFolderId,
    tags: ['react', 'snippets', 'frontend'],
    content: JSON.stringify({
      type: 'doc',
      content: [
        {
          type: 'heading',
          attrs: { level: 1 },
          content: [{ type: 'text', text: 'React Performance Best Practices' }],
        },
        {
          type: 'paragraph',
          content: [
            {
              type: 'text',
              text: 'A quick cheat sheet of common performance patterns in modern React applications.',
            },
          ],
        },
        {
          type: 'heading',
          attrs: { level: 2 },
          content: [{ type: 'text', text: 'Custom Debounce Hook' }],
        },
        {
          type: 'codeBlock',
          attrs: { language: 'typescript' },
          content: [
            {
              type: 'text',
              text: `import { useEffect, useState } from 'react';\n\nexport function useDebounce<T>(value: T, delay: number = 300): T {\n  const [debouncedValue, setDebouncedValue] = useState<T>(value);\n\n  useEffect(() => {\n    const timer = setTimeout(() => setDebouncedValue(value), delay);\n    return () => clearTimeout(timer);\n  }, [value, delay]);\n\n  return debouncedValue;\n}`,
            },
          ],
        },
      ],
    }),
    createdAt: now - 1800000,
    updatedAt: now - 1800000,
  };

  await db.notes.bulkAdd([welcomeNote, codeSnippetNote]);
}
