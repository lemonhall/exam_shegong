import { describe, expect, test } from "vitest";
import { QUESTION_BANK, QUESTION_META } from "../../src/data/questionBank.js";

describe("REQ-0001-002 question bank", () => {
  test("contains at least 1000 explicit source-anchored candidate questions", () => {
    expect(QUESTION_BANK.length).toBeGreaterThanOrEqual(1000);
    expect(QUESTION_BANK.every((q) => q.originality === "draft-original-with-source-anchor")).toBe(true);
  });

  test("declares candidate status instead of claiming audited exam-bank quality", () => {
    expect(QUESTION_META.qualityStatus).toBe("candidate-source-anchored");
    expect(QUESTION_META.sourcePolicy).toContain("参考原题锚点");
    expect(QUESTION_META.sourcePolicy).toContain("不能当作正式备考题库");
  });

  test("has unique ids and required fields", () => {
    const ids = new Set(QUESTION_BANK.map((q) => q.id));
    expect(ids.size).toBe(QUESTION_BANK.length);
    for (const question of QUESTION_BANK.slice(0, 50)) {
      expect(question).toMatchObject({
        id: expect.any(String),
        sourceRef: expect.stringMatching(/^SWEXAM-/),
        level: expect.any(String),
        subject: expect.any(String),
        type: expect.stringMatching(/single|multiple/),
        stem: expect.any(String),
        options: expect.any(Array),
        answer: expect.any(Array),
        explanation: expect.any(String),
        topic: expect.any(String),
        yearTag: expect.any(Number)
      });
      expect(question.options.length).toBeGreaterThanOrEqual(4);
      expect(question.answer.length).toBeGreaterThanOrEqual(1);
    }
  });

  test("covers single choice, multiple choice, levels, and audited year tags", () => {
    expect(new Set(QUESTION_BANK.map((q) => q.type))).toEqual(new Set(["single", "multiple"]));
    expect(new Set(QUESTION_BANK.map((q) => q.level))).toEqual(new Set(["初级", "中级"]));
    expect(new Set(QUESTION_BANK.map((q) => q.yearTag))).toEqual(new Set([2023, 2024, 2025]));
  });
});
