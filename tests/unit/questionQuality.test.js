import { readFileSync } from "node:fs";
import { describe, expect, test } from "vitest";

const sourceRefsPath = new URL("../../data/sources/sourceRefs.json", import.meta.url);
const questionsPath = new URL("../../data/questions/questions.jsonl", import.meta.url);

function loadSourceRefs() {
  return JSON.parse(readFileSync(sourceRefsPath, "utf8"));
}

function loadQuestions() {
  return readFileSync(questionsPath, "utf8")
    .trim()
    .split(/\r?\n/)
    .filter(Boolean)
    .map((line) => JSON.parse(line));
}

describe("v2 candidate question quality gate", () => {
  test("candidate questions bind to sourceRefs and disclose review status", () => {
    const refs = new Set(loadSourceRefs().map((item) => item.sourceRef));
    const questions = loadQuestions();
    expect(questions.length).toBeGreaterThanOrEqual(20);

    for (const question of questions) {
      expect(refs.has(question.sourceRef)).toBe(true);
      expect(question.originality).toBe("draft-original-with-source-anchor");
      expect(question.stem.length).toBeGreaterThanOrEqual(30);
      expect(question.options.length).toBeGreaterThanOrEqual(4);
      expect(question.answer.length).toBeGreaterThanOrEqual(1);
      expect(question.qualityReview).toMatchObject({
        reviewer: expect.any(String),
        reviewedAt: expect.stringMatching(/^\d{4}-\d{2}-\d{2}$/),
        similarityChecked: true,
        approved: false,
        status: "candidate-needs-human-review"
      });
      expect(question.sourceRef).not.toContain("SAMPLE");
    }
  });

  test("does not reuse one sourceRef more than twice", () => {
    const counts = new Map();
    for (const question of loadQuestions()) {
      counts.set(question.sourceRef, (counts.get(question.sourceRef) ?? 0) + 1);
    }
    expect([...counts.values()].every((count) => count <= 2)).toBe(true);
  });
});
