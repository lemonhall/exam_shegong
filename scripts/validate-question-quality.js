import { readFileSync } from "node:fs";

function loadJsonl(path) {
  return readFileSync(path, "utf8")
    .trim()
    .split(/\r?\n/)
    .filter(Boolean)
    .map((line, index) => {
      try {
        return JSON.parse(line);
      } catch (error) {
        throw new Error(`${path}:${index + 1}: ${error.message}`);
      }
    });
}

function tokens(text) {
  const normalized = String(text).replace(/[^\p{Script=Han}A-Za-z0-9]/gu, "");
  const grams = [];
  for (let index = 0; index < normalized.length - 1; index += 1) {
    grams.push(normalized.slice(index, index + 2));
  }
  return new Set(grams);
}

function jaccard(a, b) {
  const left = tokens(a);
  const right = tokens(b);
  const intersection = [...left].filter((item) => right.has(item)).length;
  const union = new Set([...left, ...right]).size;
  return union === 0 ? 0 : intersection / union;
}

const refs = new Set(JSON.parse(readFileSync("data/sources/sourceRefs.json", "utf8")).map((ref) => ref.sourceRef));
const questions = loadJsonl("data/questions/questions.jsonl");
const errors = [];
const ids = new Set();
const counts = new Map();

for (const question of questions) {
  if (ids.has(question.id)) errors.push(`duplicate question id: ${question.id}`);
  ids.add(question.id);
  if (!refs.has(question.sourceRef)) errors.push(`${question.id} references missing sourceRef ${question.sourceRef}`);
  counts.set(question.sourceRef, (counts.get(question.sourceRef) ?? 0) + 1);
  if (question.stem.length < 30) errors.push(`${question.id} stem too short`);
  if (!["single", "multiple"].includes(question.type)) errors.push(`${question.id} invalid type`);
  if (!Array.isArray(question.options) || question.options.length < 4) errors.push(`${question.id} missing options`);
  if (!Array.isArray(question.answer) || question.answer.length === 0) errors.push(`${question.id} missing answer`);
  if (question.originality !== "draft-original-with-source-anchor" && question.originality !== "human-reviewed-original") {
    errors.push(`${question.id} invalid originality ${question.originality}`);
  }
  if (question.qualityReview?.similarityChecked !== true) errors.push(`${question.id} must mark similarityChecked`);
}

for (const [sourceRef, count] of counts) {
  if (count > 2) errors.push(`${sourceRef} used ${count} times`);
}

for (let i = 1; i < Math.min(questions.length, 200); i += 1) {
  const score = jaccard(questions[i - 1].stem, questions[i].stem);
  if (score > 0.75) errors.push(`adjacent stems too similar: ${questions[i - 1].id} / ${questions[i].id}`);
}

if (questions.length < 1000) errors.push(`expected at least 1000 questions, got ${questions.length}`);

if (errors.length > 0) {
  console.error(errors.slice(0, 50).join("\n"));
  if (errors.length > 50) console.error(`... ${errors.length - 50} more errors`);
  process.exit(1);
}

console.log(`Question quality OK: ${questions.length} candidate questions, ${refs.size} sourceRefs`);
