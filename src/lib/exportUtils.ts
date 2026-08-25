import type { NoteDocument } from '../db/schema';
import { tipTapJsonToMarkdown } from './markdownSerializer';
import { extractPlainText } from './utils';
import { marked } from 'marked';

/**
 * Triggers a browser download for a Blob content.
 */
export function downloadFile(content: string, filename: string, mimeType: string) {
  const blob = new Blob([content], { type: `${mimeType};charset=utf-8` });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

/**
 * Sanitizes note title for use as a valid filename.
 */
function sanitizeFilename(title: string, fallback: string, extension: string): string {
  const clean = title.replace(/[/\\?%*:|"<>]/g, '-').trim();
  return `${clean || fallback}.${extension}`;
}

/**
 * Exports a single note as a Markdown file (.md).
 */
export function exportNoteAsMarkdown(note: NoteDocument) {
  const markdownBody = tipTapJsonToMarkdown(note.content);
  const fullMarkdown = `# ${note.title}\n\n${markdownBody}\n`;
  const filename = sanitizeFilename(note.title, 'note', 'md');
  downloadFile(fullMarkdown, filename, 'text/markdown');
}

/**
 * Exports a single note as a standalone styled HTML file (.html).
 */
export function exportNoteAsHTML(note: NoteDocument) {
  const markdownBody = tipTapJsonToMarkdown(note.content);
  const contentHtml = marked.parse(`# ${note.title}\n\n${markdownBody}`, {
    async: false,
    gfm: true,
    breaks: true,
  }) as string;

  const fullHtml = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${note.title || 'Untitled Note'}</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500;600&display=swap" rel="stylesheet">
  <style>
    body {
      font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
      background-color: #faf8f5;
      color: #2c2824;
      line-height: 1.7;
      max-width: 860px;
      margin: 0 auto;
      padding: 40px 24px;
    }
    h1, h2, h3, h4 { color: #1c1917; font-weight: 700; line-height: 1.3; }
    h1 { font-size: 2.2rem; margin-bottom: 1.5rem; border-bottom: 1px solid #e7e1d5; padding-bottom: 0.5rem; }
    h2 { font-size: 1.5rem; margin-top: 2rem; margin-bottom: 0.75rem; }
    h3 { font-size: 1.25rem; margin-top: 1.5rem; margin-bottom: 0.5rem; }
    p { margin-bottom: 1rem; }
    code {
      font-family: 'JetBrains Mono', monospace;
      background: #eee9df;
      color: #9a4820;
      padding: 0.2em 0.4em;
      border-radius: 4px;
      font-size: 0.9em;
    }
    pre {
      background: #f4f0e6;
      border: 1px solid #e2dbce;
      border-radius: 8px;
      padding: 1.2rem;
      overflow-x: auto;
      font-family: 'JetBrains Mono', monospace;
      font-size: 0.9rem;
      line-height: 1.6;
    }
    pre code { background: none; color: inherit; padding: 0; }
    blockquote {
      border-left: 3px solid #c26d41;
      padding-left: 1rem;
      margin: 1.5rem 0;
      color: #635e58;
      font-style: italic;
      background: rgba(194, 109, 65, 0.05);
      padding: 0.5rem 1rem;
      border-radius: 0 4px 4px 0;
    }
    ul, ol { padding-left: 1.5rem; margin-bottom: 1rem; }
    li { margin-bottom: 0.35rem; }
    table {
      width: 100%;
      border-collapse: collapse;
      margin: 1.5rem 0;
      border: 1px solid #e7e1d5;
      border-radius: 6px;
      overflow: hidden;
    }
    th, td { padding: 0.75rem 1rem; border-bottom: 1px solid #e7e1d5; text-align: left; font-size: 0.9rem; }
    th { background: #f5f1e8; font-weight: 600; }
    hr { border: none; border-top: 1px solid #e7e1d5; margin: 2rem 0; }
    a { color: #ad5a2d; text-decoration: underline; }
    @media print {
      body { background: white; color: black; max-width: 100%; padding: 0; }
      pre { border: 1px solid #ccc; }
    }
  </style>
</head>
<body>
  ${contentHtml}
</body>
</html>`;

  const filename = sanitizeFilename(note.title, 'note', 'html');
  downloadFile(fullHtml, filename, 'text/html');
}

/**
 * Exports a single note as plain text (.txt).
 */
export function exportNoteAsText(note: NoteDocument) {
  const plainText = extractPlainText(note.content);
  const fullText = `${note.title}\n\n${plainText}\n`;
  const filename = sanitizeFilename(note.title, 'note', 'txt');
  downloadFile(fullText, filename, 'text/plain');
}

/**
 * Exports a single note as raw JSON (.json).
 */
export function exportNoteAsJSON(note: NoteDocument) {
  const jsonString = JSON.stringify(note, null, 2);
  const filename = sanitizeFilename(note.title, 'note', 'json');
  downloadFile(jsonString, filename, 'application/json');
}

/**
 * Triggers native browser print dialog (which allows saving to PDF).
 */
export function printNoteAsPDF() {
  window.print();
}

/**
 * Exports all notes in the database as a single backup JSON file.
 */
export function exportAllNotesAsBackup(notes: NoteDocument[]) {
  const backupData = {
    appName: 'Digital Garden',
    exportedAt: new Date().toISOString(),
    totalNotes: notes.length,
    notes,
  };
  const jsonString = JSON.stringify(backupData, null, 2);
  const dateStr = new Date().toISOString().split('T')[0];
  downloadFile(jsonString, `digital-garden-backup-${dateStr}.json`, 'application/json');
}
