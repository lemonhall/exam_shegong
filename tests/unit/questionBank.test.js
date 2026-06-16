import { describe, expect, test } from "vitest";
import { QUESTION_BANK, QUESTION_META } from "../../src/data/questionBank.js";

describe("REQ-0001-002 question bank", () => {
  test("contains at least 1000 structured original simulation questions", () => {
    expect(QUESTION_BANK.length).toBeGreaterThanOrEqual(1000);
    expect(QUESTION_BANK.every((q) => q.originality === "original-simulation")).toBe(true);
  });

  test("declares generated prototype status instead of claiming audited exam-bank quality", () => {
    expect(QUESTION_META.qualityStatus).toBe("prototype-template-sample");
    expect(QUESTION_META.sourcePolicy).toContain("模板样例");
    expect(QUESTION_META.sourcePolicy).toContain("不能当作正式备考题库");
  });

  test("has unique ids and required fields", () => {
    const ids = new Set(QUESTION_BANK.map((q) => q.id));
    expect(ids.size).toBe(QUESTION_BANK.length);
    for (const question of QUESTION_BANK.slice(0, 50)) {
      expect(question).toMatchObject({
        id: expect.any(String),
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

  test("covers single choice, multiple choice, levels, and recent year tags", () => {
    expect(new Set(QUESTION_BANK.map((q) => q.type))).toEqual(new Set(["single", "multiple"]));
    expect(new Set(QUESTION_BANK.map((q) => q.level))).toEqual(new Set(["初级", "中级"]));
    expect(new Set(QUESTION_BANK.map((q) => q.yearTag))).toEqual(new Set([2024, 2025, 2026]));
  });
});
