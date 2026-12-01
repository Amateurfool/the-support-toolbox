"use strict";
window.toolboxPreferences = (() => {
  const key = "toolbox-workbench-v1";
  const defaults = () => ({ favourites: [], recent: [] });
  function read() {
    try {
      const value = JSON.parse(localStorage.getItem(key));
      const ids = new Set(window.toolboxRegistry.map(t => t.id));
      const clean = x => Array.isArray(x) ? [...new Set(x.filter(v => ids.has(v)))] : [];
      return { favourites: clean(value?.favourites), recent: clean(value?.recent).slice(0, 10) };
    } catch { return defaults(); }
  }
  let state = read();
  function save() { try { localStorage.setItem(key, JSON.stringify(state)); return true; } catch { return false; } }
  return Object.freeze({
    get: () => ({ favourites: [...state.favourites], recent: [...state.recent] }),
    toggle(id) {
      if (!window.toolboxRegistry.some(t => t.id === id)) return false;
      state.favourites = state.favourites.includes(id) ? state.favourites.filter(v => v !== id) : [...state.favourites, id];
      return save();
    },
    visit(id) {
      if (!window.toolboxRegistry.some(t => t.id === id)) return false;
      state.recent = [id, ...state.recent.filter(v => v !== id)].slice(0, 10);
      return save();
    },
    reset() { state = defaults(); try { localStorage.removeItem(key); return true; } catch { return false; } }
  });
})();