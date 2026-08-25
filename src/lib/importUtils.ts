import { v4 as uuidv4 } from 'uuid';
import { db } from '../db/database';
import type { NoteDocument } from '../db/schema';

/**
 * Parses markdown file content and extracts title and content.
 */
export function parseMarkdownFile(filename: string, rawText: string): { title: string; contentJson: string; tags: string[] } {
  let title = filename.replace(/\.(md|markdown|txt)$/i, '').trim();
  let text = rawText;
  const tags: string[] = [];

  // Extract YAML frontmatter if present
  if (text.startsWith('---')) {
    const endMatch = text.indexOf('---', 3);
    if (endMatch !== -1) {
      const frontmatter = text.slice(3, endMatch);
      text = text.slice(endMatch + 3).trim();

      const titleMatch = frontmatter.match(/title:\s*["']?([^"'\n\r]+)["']?/i);
      if (titleMatch && titleMatch[1]) {
        title = titleMatch[1].trim();
      }

      const tagsMatch = frontmatter.match(/tags:\s*\[(.*?)\]/i) || frontmatter.match(/tags:\s*(.*)/i);
      if (tagsMatch && tagsMatch[1]) {
        const extractedTags = tagsMatch[1]
          .split(/[,\s]+/)
          .map((t) => t.replace(/["'#]/g, '').trim())
          .filter(Boolean);
        tags.push(...extractedTags);
      }
    }
  }

  // If title was not in frontmatter, check for first # H1
  const h1Match = text.match(/^#\s+(.+)$/m);
  if (h1Match && h1Match[1]) {
    title = h1Match[1].trim();
    // Remove the title from text so it doesn't duplicate
    text = text.replace(/^#\s+.+$/m, '').trim();
  }

  // Extract inline #hashtags
  const hashtagMatches = text.matchAll(/#([a-zA-Z0-9_\u00C0-\u024F\u1EA0-\u1EF9]+)/g);
  for (const match of hashtagMatches) {
    if (match[1] && !tags.includes(match[1])) {
      tags.push(match[1]);
    }
  }

  return { title: title || 'Imported Note', contentJson: text, tags };
}

/**
 * Imports a list of File objects into IndexedDB.
 */
export async function importMarkdownFiles(files: File[]): Promise<number> {
  const now = Date.now();
  const newNotes: NoteDocument[] = [];

  for (const file of files) {
    if (!file.name.match(/\.(md|markdown|txt)$/i)) continue;

    const rawText = await file.text();
    const { title, tags } = parseMarkdownFile(file.name, rawText);

    newNotes.push({
      id: uuidv4(),
      title,
      content: rawText, // Will be parsed on load/save
      tags,
      createdAt: now,
      updatedAt: now,
    });
  }

  if (newNotes.length > 0) {
    await db.notes.bulkAdd(newNotes);
  }

  return newNotes.length;
}
