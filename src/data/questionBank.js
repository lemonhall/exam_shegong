import { PRINCIPLES, SUBJECTS } from "./syllabus.js";

const YEAR_TAGS = [2024, 2025, 2026];
const LETTERS = ["A", "B", "C", "D", "E"];

function option(letter, text) {
  return { id: letter, text };
}

function buildSingleQuestion(index, subject, topic, principle, yearTag) {
  const id = `SW-${String(index).padStart(4, "0")}`;
  return {
    id,
    level: subject.level,
    subject: subject.name,
    type: "single",
    stem: `【${yearTag}仿真】在${topic}服务中，最符合“${principle.key}”要求的做法是（ ）。`,
    options: [
      option("A", principle.correct),
      option("B", principle.distractors[0]),
      option("C", principle.distractors[1]),
      option("D", principle.distractors[2])
    ],
    answer: ["A"],
    explanation: `${principle.key}要求社工把服务对象的权利、处境和资源放在专业判断中心，A 项符合该要求。`,
    topic,
    yearTag,
    originality: "original-simulation"
  };
}

function buildMultipleQuestion(index, subject, topic, principle, yearTag) {
  const id = `SW-${String(index).padStart(4, "0")}`;
  return {
    id,
    level: subject.level,
    subject: subject.name,
    type: "multiple",
    stem: `【${yearTag}仿真】围绕${topic}开展服务时，下列哪些做法体现“${principle.key}”？`,
    options: [
      option("A", principle.correct),
      option("B", `在服务计划中说明${principle.key}的边界和例外情形`),
      option("C", principle.distractors[0]),
      option("D", principle.distractors[1]),
      option("E", principle.distractors[2])
    ],
    answer: ["A", "B"],
    explanation: `A、B 体现${principle.key}的专业要求；其余选项削弱服务对象权利或偏离专业流程。`,
    topic,
    yearTag,
    originality: "original-simulation"
  };
}

function createQuestionBank() {
  const questions = [];
  let index = 1;
  for (let round = 0; questions.length < 1080; round += 1) {
    for (const subject of SUBJECTS) {
      for (const topic of subject.topics) {
        const principle = PRINCIPLES[(round + topic.length + subject.name.length) % PRINCIPLES.length];
        const yearTag = YEAR_TAGS[(round + index) % YEAR_TAGS.length];
        const builder = index % 4 === 0 ? buildMultipleQuestion : buildSingleQuestion;
        questions.push(builder(index, subject, topic, principle, yearTag));
        index += 1;
        if (questions.length >= 1080) {
          return questions;
        }
      }
    }
  }
  return questions;
}

export const QUESTION_BANK = createQuestionBank();
export const QUESTION_META = {
  total: QUESTION_BANK.length,
  years: YEAR_TAGS,
  optionLetters: LETTERS,
  qualityStatus: "prototype-template-sample",
  sourcePolicy: "原创仿真题，不含官方真题原文；当前为功能原型，题库为模板样例，不能当作正式备考题库"
};
