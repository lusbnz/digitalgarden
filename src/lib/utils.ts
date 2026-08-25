/**
 * Formats a timestamp into a human-friendly relative or concise date string.
 */
export function formatRelativeTime(timestamp: number): string {
  const now = Date.now();
  const diffInSeconds = Math.floor((now - timestamp) / 1000);

  if (diffInSeconds < 60) {
    return 'Just now';
  }
  const diffInMinutes = Math.floor(diffInSeconds / 60);
  if (diffInMinutes < 60) {
    return `${diffInMinutes}m ago`;
  }
  const diffInHours = Math.floor(diffInMinutes / 60);
  if (diffInHours < 24) {
    return `${diffInHours}h ago`;
  }
  const diffInDays = Math.floor(diffInHours / 24);
  if (diffInDays < 7) {
    return `${diffInDays}d ago`;
  }

  return new Date(timestamp).toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
  });
}

/**
 * Standard debounce function.
 */
export function debounce<T extends (...args: unknown[]) => unknown>(
  fn: T,
  delay: number
): (...args: Parameters<T>) => void {
  let timer: ReturnType<typeof setTimeout> | null = null;
  return (...args: Parameters<T>) => {
    if (timer) clearTimeout(timer);
    timer = setTimeout(() => {
      fn(...args);
    }, delay);
  };
}

/**
 * Recursively extracts plain text from a TipTap JSON string or object.
 */
export function extractPlainText(rawJson: string): string {
  if (!rawJson) return '';
  try {
    const doc = JSON.parse(rawJson);
    const textPieces: string[] = [];

    const traverse = (node: { text?: string; content?: unknown[] }) => {
      if (node.text) {
        textPieces.push(node.text);
      }
      if (Array.isArray(node.content)) {
        node.content.forEach((child) => traverse(child as { text?: string; content?: unknown[] }));
      }
    };

    traverse(doc);
    return textPieces.join(' ').trim();
  } catch {
    return rawJson.replace(/<[^>]*>?/gm, '').trim();
  }
}

/**
 * Calculates word count and estimated reading time from text.
 */
export function getReadingStats(text: string): { words: number; characters: number; minutes: number } {
  const clean = text.trim();
  if (!clean) return { words: 0, characters: 0, minutes: 0 };
  const words = clean.split(/\s+/).filter(Boolean).length;
  const characters = clean.length;
  const minutes = Math.max(1, Math.ceil(words / 200));
  return { words, characters, minutes };
}
