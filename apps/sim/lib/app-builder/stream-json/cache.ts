type Entry<T> = { text: string; flag: boolean; value: T };

/**
 * Remembers the last result per key (for example a block id) and recomputes only when the
 * text or flag changes. Streaming updates otherwise re-parse every block on every chunk.
 */
export function createTextCache<T>(maxEntries = 200) {
  const entries = new Map<string, Entry<T>>();

  return {
    get(key: string, text: string, flag: boolean, compute: () => T): T {
      const cached = entries.get(key);
      if (cached && cached.flag === flag && cached.text === text) return cached.value;
      const value = compute();
      entries.delete(key);
      entries.set(key, { text, flag, value });
      if (entries.size > maxEntries) {
        const oldest = entries.keys().next().value;
        if (oldest !== undefined) entries.delete(oldest);
      }
      return value;
    },
    clear() {
      entries.clear();
    },
  };
}
