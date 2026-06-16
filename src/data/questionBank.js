import questionsRaw from "../../data/questions/questions.jsonl?raw";
import sourceRefs from "../../data/sources/sourceRefs.json";

function parseJsonl(raw) {
  return raw
    .trim()
    .split(/\r?\n/)
    .filter(Boolean)
    .map((line) => JSON.parse(line));
}

export const QUESTION_BANK = parseJsonl(questionsRaw);

export const QUESTION_META = {
  total: QUESTION_BANK.length,
  years: [...new Set(QUESTION_BANK.map((question) => question.yearTag))].sort(),
  optionLetters: ["A", "B", "C", "D", "E"],
  sourceRefTotal: sourceRefs.length,
  qualityStatus: "candidate-source-anchored",
  sourcePolicy: "原创改写候选题，不含官方真题原文；每题绑定参考原题锚点；当前未完成人工审定，不能当作正式备考题库"
};
