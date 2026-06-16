const STORAGE_KEY = "exam-shegong-progress-v1";

function defaultState() {
  return {
    wrongIds: [],
    favoriteIds: [],
    answered: {},
    examHistory: [],
    preferences: {}
  };
}

function unique(items) {
  return [...new Set(items)];
}

export function memoryStorage() {
  const data = new Map();
  return {
    getItem: (key) => data.get(key) ?? null,
    setItem: (key, value) => data.set(key, String(value)),
    removeItem: (key) => data.delete(key)
  };
}

export function createProgressStore(storage = window.localStorage) {
  function read() {
    try {
      return { ...defaultState(), ...JSON.parse(storage.getItem(STORAGE_KEY) ?? "{}") };
    } catch {
      return defaultState();
    }
  }

  function write(state) {
    storage.setItem(STORAGE_KEY, JSON.stringify(state));
  }

  return {
    getState: read,
    dump: () => storage.getItem(STORAGE_KEY) ?? "",
    recordAnswer({ questionId, selected, correct }) {
      const state = read();
      state.answered[questionId] = { selected, correct, at: new Date().toISOString() };
      state.wrongIds = correct
        ? state.wrongIds.filter((id) => id !== questionId)
        : unique([...state.wrongIds, questionId]);
      write(state);
      return state;
    },
    toggleFavorite(questionId) {
      const state = read();
      state.favoriteIds = state.favoriteIds.includes(questionId)
        ? state.favoriteIds.filter((id) => id !== questionId)
        : [...state.favoriteIds, questionId];
      write(state);
      return state;
    },
    recordExam(result) {
      const state = read();
      state.examHistory = [{ ...result, at: new Date().toISOString() }, ...state.examHistory].slice(0, 20);
      write(state);
      return state;
    },
    savePreferences(preferences) {
      const state = read();
      state.preferences = { ...state.preferences, ...preferences };
      write(state);
      return state;
    }
  };
}
