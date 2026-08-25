interface TipTapNode {
  type: string;
  attrs?: Record<string, unknown>;
  content?: TipTapNode[];
  text?: string;
  marks?: Array<{ type: string; attrs?: Record<string, unknown> }>;
}

/**
 * Converts inline text with marks (bold, italic, code, strike, link) into Markdown string.
 */
function serializeInlineNode(node: TipTapNode): string {
  let text = node.text || '';
  if (!node.marks || node.marks.length === 0) {
    return text;
  }

  node.marks.forEach((mark) => {
    switch (mark.type) {
      case 'bold':
        text = `**${text}**`;
        break;
      case 'italic':
        text = `*${text}*`;
        break;
      case 'strike':
        text = `~~${text}~~`;
        break;
      case 'code':
        text = `\`${text}\``;
        break;
      case 'link': {
        const href = (mark.attrs?.href as string) || '';
        text = `[${text}](${href})`;
        break;
      }
      default:
        break;
    }
  });

  return text;
}

/**
 * Serializes inline content array into Markdown.
 */
function serializeInlineContent(content?: TipTapNode[]): string {
  if (!content || content.length === 0) return '';
  return content.map(serializeInlineNode).join('');
}

/**
 * Serializes a TipTap document JSON object/string into authentic Markdown.
 */
export function tipTapJsonToMarkdown(rawJson: string | object): string {
  let doc: TipTapNode;
  try {
    doc = typeof rawJson === 'string' ? JSON.parse(rawJson) : rawJson;
  } catch {
    return typeof rawJson === 'string' ? rawJson : '';
  }

  if (!doc || !Array.isArray(doc.content)) {
    return '';
  }

  const lines: string[] = [];

  const processNode = (node: TipTapNode, depth = 0) => {
    switch (node.type) {
      case 'heading': {
        const level = (node.attrs?.level as number) || 1;
        const hashes = '#'.repeat(level);
        const text = serializeInlineContent(node.content);
        lines.push(`${hashes} ${text}\n`);
        break;
      }

      case 'paragraph': {
        const text = serializeInlineContent(node.content);
        lines.push(`${text}\n`);
        break;
      }

      case 'codeBlock': {
        const lang = (node.attrs?.language as string) || '';
        const codeText = node.content?.map((c) => c.text || '').join('') || '';
        lines.push(`\`\`\`${lang}\n${codeText}\n\`\`\`\n`);
        break;
      }

      case 'blockquote': {
        const quoteLines: string[] = [];
        node.content?.forEach((child) => {
          if (child.type === 'paragraph') {
            quoteLines.push(`> ${serializeInlineContent(child.content)}`);
          } else {
            quoteLines.push(`> ${serializeInlineContent(child.content)}`);
          }
        });
        lines.push(quoteLines.join('\n') + '\n');
        break;
      }

      case 'bulletList': {
        node.content?.forEach((listItem) => {
          const itemText = listItem.content
            ?.map((p) => serializeInlineContent(p.content))
            .join(' ') || '';
          const indent = '  '.repeat(depth);
          lines.push(`${indent}* ${itemText}`);
        });
        lines.push('');
        break;
      }

      case 'orderedList': {
        const start = (node.attrs?.start as number) || 1;
        node.content?.forEach((listItem, index) => {
          const itemText = listItem.content
            ?.map((p) => serializeInlineContent(p.content))
            .join(' ') || '';
          const indent = '  '.repeat(depth);
          lines.push(`${indent}${start + index}. ${itemText}`);
        });
        lines.push('');
        break;
      }

      case 'taskList': {
        node.content?.forEach((taskItem) => {
          const checked = !!taskItem.attrs?.checked;
          const box = checked ? '[x]' : '[ ]';
          const itemText = taskItem.content
            ?.map((p) => serializeInlineContent(p.content))
            .join(' ') || '';
          const indent = '  '.repeat(depth);
          lines.push(`${indent}- ${box} ${itemText}`);
        });
        lines.push('');
        break;
      }

      case 'horizontalRule': {
        lines.push('---\n');
        break;
      }

      case 'table': {
        const rows = node.content || [];
        rows.forEach((rowNode, rowIndex) => {
          const cells = rowNode.content || [];
          const cellTexts = cells.map((cell) =>
            cell.content?.map((p) => serializeInlineContent(p.content)).join(' ') || ''
          );
          lines.push(`| ${cellTexts.join(' | ')} |`);

          // Insert table header separator after row 0 if row contains tableHeader or is first row
          if (rowIndex === 0) {
            const separators = cells.map(() => '---');
            lines.push(`| ${separators.join(' | ')} |`);
          }
        });
        lines.push('');
        break;
      }

      default: {
        if (node.content) {
          node.content.forEach((child) => processNode(child, depth + 1));
        }
        break;
      }
    }
  };

  doc.content.forEach((node) => processNode(node));

  return lines.join('\n').trim();
}
