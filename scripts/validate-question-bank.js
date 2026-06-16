import { readFileSync } from "node:fs";

const QUESTION_BANK = readFileSync("data/questions/questions.jsonl", "utf8")
  .trim()
  .split(/\r?\n/)
  .filter(Boolean)
  .map((line) => JSON.parse(line));

const errors = [];
const ids = new Set();
const requiredFields = [
  "id",
  "sourceRef",
  "level",
  "subject",
  "type",
  "stem",
  "options",
  "answer",
  "explanation",
  "topic",
  "yearTag"
];

if (QUESTION_BANK.length < 1000) {
  errors.push(`Expected at least 1000 questions, got ${QUESTION_BANK.length}`);
}

for (const question of QUESTION_BANK) {
  if (ids.has(question.id)) {
    errors.push(`Duplicate question id: ${question.id}`);
  }
  ids.add(question.id);

  for (const field of requiredFields) {
    if (!(field in question)) {
      errors.push(`${question.id} missing ${field}`);
    }
  }

  if (!["single", "multiple"].includes(question.type)) {
    errors.push(`${question.id} invalid type ${question.type}`);
  }
  if (!Array.isArray(question.options) || question.options.length < 4) {
    errors.push(`${question.id} needs at least 4 options`);
  }
  if (!Array.isArray(question.answer) || question.answer.length === 0) {
    errors.push(`${question.id} needs answer array`);
  }
}

const types = new Set(QUESTION_BANK.map((q) => q.type));
if (!types.has("single") || !types.has("multiple")) {
  errors.push("Question bank must include single and multiple choice questions");
}

if (errors.length > 0) {
  console.error(errors.join("\n"));
  process.exit(1);
}

console.log(`Question bank OK: ${QUESTION_BANK.length} questions, ${ids.size} unique ids`);
