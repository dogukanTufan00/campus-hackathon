// Data layer. Everything is kept in the browser's localStorage so the demo
// needs no server. Student and staff pages share the same data in one browser.

const Store = (() => {
  const KEYS = {
    applications: 'osa.applications',
    documents: 'osa.documents',
    profile: 'osa.profile',
  };

  function read(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch {
      return fallback;
    }
  }

  function write(key, value) {
    localStorage.setItem(key, JSON.stringify(value));
  }

  function newId() {
    return Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  }

  // Human-friendly reference number, e.g. OIS-2026-0003.
  // Uses the highest number so far (not the list length), so numbers stay unique after deletions.
  function nextReference(prefix, list) {
    const year = new Date().getFullYear();
    const max = list.reduce((m, x) => Math.max(m, Number((x.reference || '').split('-').pop()) || 0), 0);
    return `${prefix}-${year}-${String(max + 1).padStart(4, '0')}`;
  }

  function addTo(key, prefix, item) {
    const list = read(key, []);
    const record = {
      id: newId(),
      reference: nextReference(prefix, list),
      createdAt: new Date().toISOString(),
      ...item,
    };
    list.unshift(record);
    write(key, list);
    return record;
  }

  function updateIn(key, id, patch) {
    const list = read(key, []);
    const index = list.findIndex((x) => x.id === id);
    if (index === -1) return null;
    list[index] = { ...list[index], ...patch, updatedAt: new Date().toISOString() };
    write(key, list);
    return list[index];
  }

  return {
    listApplications: () => read(KEYS.applications, []),
    addApplication: (app) => addTo(KEYS.applications, 'OIS', { status: 'PENDING', ...app }),
    updateApplication: (id, patch) => updateIn(KEYS.applications, id, patch),
    removeApplications: (predicate) => write(KEYS.applications, read(KEYS.applications, []).filter((a) => !predicate(a))),

    listDocuments: () => read(KEYS.documents, []),
    addDocument: (doc) => addTo(KEYS.documents, 'EVR', { status: 'ROUTED', ...doc }),
    updateDocument: (id, patch) => updateIn(KEYS.documents, id, patch),

    getProfile: () => read(KEYS.profile, { name: '', studentNo: '', department: '' }),
    saveProfile: (profile) => write(KEYS.profile, profile),

    // Also forget that samples were loaded, so the staff panel is filled again on the next visit.
    clearAll: () => [...Object.values(KEYS), 'osa.samplesSeeded'].forEach((k) => localStorage.removeItem(k)),
  };
})();
