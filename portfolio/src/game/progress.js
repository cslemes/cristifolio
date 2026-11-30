const storageKey = 'crisfolio.scans.v1';

export function createProgress({ storage, validIds }) {
  const allowedIds = new Set(validIds);
  const discovered = new Set();

  try {
    const saved = JSON.parse(storage?.getItem(storageKey) ?? 'null');
    if (Array.isArray(saved)) {
      for (const id of saved) {
        if (allowedIds.has(id)) discovered.add(id);
      }
    }
  } catch {
    // Unavailable or malformed storage starts with empty in-memory progress.
  }

  return {
    getIds() {
      return [...discovered];
    },
    discover(id) {
      if (!allowedIds.has(id) || discovered.has(id)) return;
      discovered.add(id);
      try {
        storage?.setItem(storageKey, JSON.stringify([...discovered]));
      } catch {
        // The current visit can still track discoveries in memory.
      }
    },
    reset() {
      discovered.clear();
      try {
        storage?.removeItem(storageKey);
      } catch {
        // The in-memory reset still applies.
      }
    },
  };
}
