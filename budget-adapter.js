// Budget calendar ⇄ app-sync document.
// S: the app's state, { [collection]: { [id]: record } }.  T: deletion markers, { [collection]: { [id]: deletedAt } }.
// Classic script (no import/export): sets globalThis.BudgetAdapter; also loadable as an ES module in tests.
(() => {
  const APP = 'budget-calendar';

  function toDoc(S, T, colls) {
    const collections = {};
    for (const c of colls) {
      const out = (collections[c] = {});
      for (const [id, rec] of Object.entries(S[c] ?? {})) out[id] = { ...rec, updated: rec.updated ?? 0 };
      for (const [id, deletedAt] of Object.entries(T[c] ?? {})) {
        if (!out[id] || deletedAt > out[id].updated) out[id] = { id, deleted: true, updated: deletedAt };
      }
    }
    return { app: APP, v: 1, collections };
  }

  function fromDoc(doc, colls) {
    const S = {};
    const T = {};
    for (const c of colls) {
      S[c] = {};
      T[c] = {};
      for (const [id, rec] of Object.entries(doc.collections?.[c] ?? {})) {
        if (rec.deleted) T[c][id] = rec.updated;
        else S[c][id] = rec;
      }
    }
    return { S, T };
  }

  globalThis.BudgetAdapter = { toDoc, fromDoc };
})();
