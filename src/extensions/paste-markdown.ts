import { Extension } from '@tiptap/react';
import { Plugin } from '@tiptap/pm/state';
import { marked } from 'marked';

/**
 * Escapes HTML entities for code block text.
 */
function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

/**
 * Detects if a plain text string contains Markdown syntax.
 */
function isMarkdown(text: string): boolean {
  const markdownPatterns = [
    /^#{1,6}\s+/m, // Headings: # H1, ## H2, etc.
    /\*\*[^*]+\*\*/, // Bold: **text**
    /\*[^*]+\*/, // Italic: *text*
    /__[^_]+__/, // Bold underline: __text__
    /`{3}[\s\S]*?`{3}/, // Code block: ```code```
    /`[^`]+`/, // Inline code: `code`
    /^>\s+/m, // Blockquote: > text
    /^[-*+]\s+/m, // Unordered lists: - item, * item
    /^\d+\.\s+/m, // Ordered lists: 1. item
    /\[.+\]\(.+\)/, // Links: [text](url)
    /^[-*_]{3,}\s*$/m, // Horizontal rules: --- or ***
    /^[-*]\s+\[[ xX]\]\s+/m, // Task lists: - [ ] or - [x]
    /\|.+\|.+\|/m, // Tables: | a | b |
  ];

  return markdownPatterns.some((pattern) => pattern.test(text));
}

/**
 * Normalizes HTML copied from ChatGPT, Claude, Gemini, VS Code, or Web UIs.
 * Extracts clean <pre><code class="language-xyz">...</code></pre> blocks,
 * removes copy buttons, language headers, and extraneous wrappers.
 */
function cleanAndNormalizeHtml(rawHtml: string): string {
  const parser = new DOMParser();
  const doc = parser.parseFromString(rawHtml, 'text/html');

  // 1. Remove copy buttons, action bars, svgs that often come with chat code blocks
  doc.querySelectorAll('button, svg, .copy-button, .code-actions, [aria-label*="Copy"]').forEach((el) => {
    el.remove();
  });

  // 2. Normalize code blocks: find all pre and code containers
  const pres = Array.from(doc.querySelectorAll('pre'));

  pres.forEach((pre) => {
    // Detect language from class or data attributes (e.g., class="language-typescript", data-language="ts", etc.)
    const codeEl = pre.querySelector('code') || pre;
    const classList = (pre.getAttribute('class') || '') + ' ' + (codeEl.getAttribute('class') || '');
    const langMatch = classList.match(/(?:language-|lang-)([a-zA-Z0-9_-]+)/);
    const dataLang = pre.getAttribute('data-language') || codeEl.getAttribute('data-language') || (langMatch ? langMatch[1] : '');

    // Extract exact code text preserving newlines
    let codeText = codeEl.textContent || pre.textContent || '';

    // Remove any trailing copy labels if captured
    codeText = codeText.replace(/^(Copy code|Copy|typescript|javascript|python|bash|json|sql|html|css)\s*\n/i, '');

    // Rebuild a clean pre element
    const cleanPre = doc.createElement('pre');
    const cleanCode = doc.createElement('code');
    if (dataLang) {
      cleanCode.setAttribute('class', `language-${dataLang}`);
    }
    cleanCode.innerHTML = escapeHtml(codeText);
    cleanPre.appendChild(cleanCode);

    // Replace the messy pre with our clean pre
    pre.parentNode?.replaceChild(cleanPre, pre);
  });

  return doc.body.innerHTML;
}

export const PasteMarkdownExtension = Extension.create({
  name: 'pasteMarkdown',

  addProseMirrorPlugins() {
    const editor = this.editor;

    return [
      new Plugin({
        props: {
          handlePaste(_view, event) {
            const clipboardData = event.clipboardData;
            if (!clipboardData) return false;

            // If user is already inside an active codeBlock, paste plain text directly
            if (editor.isActive('codeBlock')) {
              const text = clipboardData.getData('text/plain');
              if (text) {
                editor.commands.insertContent(text);
                return true;
              }
              return false;
            }

            const text = clipboardData.getData('text/plain');
            const html = clipboardData.getData('text/html');

            // CASE 1: HTML copied from AI chat, web, or editor containing <pre> or code blocks
            if (html && (html.includes('<pre') || html.includes('<code') || html.includes('hljs') || html.includes('language-'))) {
              event.preventDefault();
              const cleanHtml = cleanAndNormalizeHtml(html);
              editor.commands.insertContent(cleanHtml);
              return true;
            }

            // CASE 2: Raw Markdown copied (e.g. from raw markdown source with ``` or # or ** )
            if (text && isMarkdown(text)) {
              event.preventDefault();
              const parsedHtml = marked.parse(text, {
                async: false,
                gfm: true,
                breaks: true,
              }) as string;

              // Also normalize the parsed markdown HTML to guarantee code blocks are pristine
              const cleanHtml = cleanAndNormalizeHtml(parsedHtml);
              editor.commands.insertContent(cleanHtml);
              return true;
            }

            // CASE 3: Clean rich HTML without code blocks
            if (html && html.includes('<p')) {
              // Let default TipTap HTML handler paste standard rich text
              return false;
            }

            return false;
          },
        },
      }),
    ];
  },
});
