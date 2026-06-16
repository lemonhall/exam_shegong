import { beforeEach, describe, expect, test, vi } from "vitest";
import {
  createProgressStore,
  memoryStorage
} from "../../src/storage.js";

describe("REQ-0001-004 localStorage progress store", () => {
  let store;

  beforeEach(() => {
    store = createProgressStore(memoryStorage());
  });

  test("stores only user state and not question body text", () => {
    store.recordAnswer({
      questionId: "q1",
      selected: ["B"],
      correct: false,
      stem: "this field must never be persisted"
    });
    const raw = store.dump();
    expect(raw).toContain("q1");
    expect(raw).not.toContain("this field must never be persisted");
  });

  test("deduplicates wrong answers and removes them after correct redo", () => {
    store.recordAnswer({ questionId: "q1", selected: ["B"], correct: false });
    store.recordAnswer({ questionId: "q1", selected: ["C"], correct: false });
    expect(store.getState().wrongIds).toEqual(["q1"]);
    store.recordAnswer({ questionId: "q1", selected: ["A"], correct: true });
    expect(store.getState().wrongIds).toEqual([]);
  });

  test("toggles favorite question ids", () => {
    store.toggleFavorite("q2");
    expect(store.getState().favoriteIds).toEqual(["q2"]);
    store.toggleFavorite("q2");
    expect(store.getState().favoriteIds).toEqual([]);
  });

  test("stores bounded mock exam history", () => {
    store.recordExam({ total: 20, correct: 16, score: 80, wrongIds: ["q1"] });
    expect(store.getState().examHistory[0]).toMatchObject({
      total: 20,
      correct: 16,
      score: 80,
      wrongIds: ["q1"]
    });
  });

  test("survives corrupted localStorage payloads", () => {
    const backing = memoryStorage();
    backing.setItem("exam-shegong-progress-v1", "{bad json");
    const safeStore = createProgressStore(backing);
    expect(safeStore.getState().wrongIds).toEqual([]);
    expect(vi.isMockFunction(safeStore.getState)).toBe(false);
  });
});
