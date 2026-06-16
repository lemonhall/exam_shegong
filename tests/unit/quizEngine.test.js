import { describe, expect, test } from "vitest";
import { buildPracticeSet, gradeAnswer, gradePaper } from "../../src/quizEngine.js";

const sampleQuestions = [
  {
    id: "q1",
    type: "single",
    level: "初级",
    subject: "综合能力",
    topic: "个案工作",
    answer: ["A"]
  },
  {
    id: "q2",
    type: "multiple",
    level: "初级",
    subject: "综合能力",
    topic: "小组工作",
    answer: ["A", "C"]
  },
  {
    id: "q3",
    type: "single",
    level: "中级",
    subject: "法规与政策",
    topic: "社会救助",
    answer: ["B"]
  }
];

describe("REQ-0001-003 quiz engine", () => {
  test("grades single and multiple choice answers strictly", () => {
    expect(gradeAnswer(sampleQuestions[0], ["A"]).correct).toBe(true);
    expect(gradeAnswer(sampleQuestions[0], ["B"]).correct).toBe(false);
    expect(gradeAnswer(sampleQuestions[1], ["C", "A"]).correct).toBe(true);
    expect(gradeAnswer(sampleQuestions[1], ["A"]).correct).toBe(false);
  });

  test("builds filtered practice sets without mutating the bank", () => {
    const set = buildPracticeSet(sampleQuestions, { level: "初级", limit: 2, seed: 7 });
    expect(set).toHaveLength(2);
    expect(set.every((q) => q.level === "初级")).toBe(true);
    expect(sampleQuestions).toHaveLength(3);
  });

  test("grades a paper with score and wrong question ids", () => {
    const result = gradePaper(sampleQuestions, {
      q1: ["A"],
      q2: ["A"],
      q3: ["B"]
    });
    expect(result.total).toBe(3);
    expect(result.correct).toBe(2);
    expect(result.score).toBe(67);
    expect(result.wrongIds).toEqual(["q2"]);
  });
});
