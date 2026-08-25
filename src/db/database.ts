import Dexie, { type EntityTable } from 'dexie';
import { v4 as uuidv4 } from 'uuid';
import type { NoteDocument } from './schema';

class DevWikiDatabase extends Dexie {
  notes!: EntityTable<NoteDocument, 'id'>;

  constructor() {
    super('DevGardenDB');
    this.version(1).stores({
      notes: 'id, title, createdAt, updatedAt',
    });
  }
}

export const db = new DevWikiDatabase();

// Seed initial notes if DB is brand new
export async function seedInitialNotesIfEmpty() {
  const count = await db.notes.count();
  if (count > 0) return;

  const now = Date.now();

  const welcomeNote: NoteDocument = {
    id: uuidv4(),
    title: '🌿 Welcome to Digital Garden',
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
                    { type: 'text', marks: [{ type: 'bold' }], text: 'Offline-First: ' },
                    { type: 'text', text: 'Powered by Dexie.js (IndexedDB). Zero network latency.' },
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
                    { type: 'text', marks: [{ type: 'bold' }], text: 'Markdown Shortcuts: ' },
                    { type: 'text', text: 'Type # for H1, ## for H2, ``` for code blocks, > for blockquotes.' },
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
            {
              type: 'listItem',
              content: [
                {
                  type: 'paragraph',
                  content: [
                    { type: 'text', marks: [{ type: 'bold' }], text: 'Keyboard Shortcuts: ' },
                    { type: 'text', text: 'Use ' },
                    { type: 'text', marks: [{ type: 'code' }], text: 'Cmd/Ctrl + N' },
                    { type: 'text', text: ' for new note, ' },
                    { type: 'text', marks: [{ type: 'code' }], text: 'Cmd/Ctrl + \\' },
                    { type: 'text', text: ' to toggle sidebar.' },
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
        {
          type: 'blockquote',
          content: [
            {
              type: 'paragraph',
              content: [
                {
                  type: 'text',
                  text: '“Your mind is for having ideas, not holding them.” – Start growing your knowledge garden today.',
                },
              ],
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
              text: 'A quick cheat sheet of common performance patterns in modern React 18/19 applications.',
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
