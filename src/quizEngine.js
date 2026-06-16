function normalizeAnswer(answer) {
  return [...new Set(answer)].sort();
}

function seededRandom(seed) {
  let value = seed % 2147483647;
  return () => {
    value = (value * 16807) % 2147483647;
    return (value - 1) / 2147483646;
  };
}

export function gradeAnswer(question, selected) {
  const expected = normalizeAnswer(question.answer);
  const actual = normalizeAnswer(selected);
  const correct = expected.length === actual.length && expected.every((item, index) => item === actual[index]);
  return {
    questionId: question.id,
    correct,
    expected,
    selected: actual
  };
}

export function buildPracticeSet(bank, filters = {}) {
  const random = seededRandom(filters.seed ?? 2026);
  const limit = filters.limit ?? 20;
  const filtered = bank.filter((question) => {
    if (filters.level && question.level !== filters.level) return false;
    if (filters.subject && question.subject !== filters.subject) return false;
    if (filters.topic && question.topic !== filters.topic) return false;
    if (filters.ids && !filters.ids.includes(question.id)) return false;
    return true;
  });
  return [...filtered].sort(() => random() - 0.5).slice(0, limit);
}

export function gradePaper(questions, answersById) {
  const results = questions.map((question) => gradeAnswer(question, answersById[question.id] ?? []));
  const correct = results.filter((result) => result.correct).length;
  return {
    total: questions.length,
    correct,
    score: Math.round((correct / questions.length) * 100),
    wrongIds: results.filter((result) => !result.correct).map((result) => result.questionId),
    results
  };
}
