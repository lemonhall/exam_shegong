import "./styles.css";
import { QUESTION_BANK, QUESTION_META } from "./data/questionBank.js";
import { buildPracticeSet, gradeAnswer, gradePaper } from "./quizEngine.js";
import { createProgressStore } from "./storage.js";

const store = createProgressStore();

let mode = "home";
let activeSet = buildPracticeSet(QUESTION_BANK, { limit: 12, seed: 43 });
let currentIndex = 0;
let selected = new Set();
let lastResult = null;
let sessionAnswers = {};

function byId(id) {
  return document.getElementById(id);
}

function getCurrentQuestion() {
  return activeSet[currentIndex] ?? activeSet[0];
}

function syncStats() {
  const state = store.getState();
  byId("wrongCount").textContent = String(state.wrongIds.length);
  byId("favoriteCount").textContent = String(state.favoriteIds.length);
}

function renderShell() {
  document.querySelector("#app").innerHTML = `
    <header class="site-header">
      <div class="site-header__inner">
        <a class="brand" href="#" data-action="home">
          <span class="brand__mark">社</span>
          <span class="brand__text">Shegong Exam Studio</span>
        </a>
        <nav class="nav" aria-label="题库导航">
          <button type="button" data-action="practice">章节练习</button>
          <button type="button" data-action="mock">开始模拟</button>
          <button type="button" data-action="wrong">错题 <span id="wrongCount" data-testid="wrong-count">0</span></button>
          <button type="button" data-action="favorite">收藏 <span id="favoriteCount">0</span></button>
        </nav>
      </div>
    </header>
    <main class="page-shell">
      <section class="hero">
        <div class="hero__content">
          <p class="eyebrow">2024-2026 备考区间</p>
          <h1>全国社工考试题库</h1>
          <p class="hero__copy">原创改写候选题，不含官方真题原文。每题绑定参考原题锚点；当前未完成人工审定，不能当作正式备考题库。错题、收藏、进度保存在你的浏览器 localStorage。</p>
          <div class="hero__actions">
            <button class="primary" type="button" data-action="mock">开始模拟</button>
            <button class="secondary" type="button" data-action="practice">进入练习</button>
          </div>
        </div>
        <div class="metrics" aria-label="题库概览">
          <div>
            <strong data-testid="question-total">${QUESTION_META.total}</strong>
            <span>道候选题</span>
          </div>
          <div>
            <strong>${QUESTION_META.sourceRefTotal}</strong>
            <span>参考锚点</span>
          </div>
          <div>
            <strong>本机</strong>
            <span>错题进度</span>
          </div>
        </div>
      </section>
      <section class="workspace">
        <aside class="panel">
          <p class="eyebrow">筛选</p>
          <div class="filter-grid">
            <button type="button" data-filter-level="初级">初级</button>
            <button type="button" data-filter-level="中级">中级</button>
            <button type="button" data-filter-subject="综合能力">综合能力</button>
            <button type="button" data-filter-subject="实务">实务</button>
            <button type="button" data-filter-subject="法规与政策">法规与政策</button>
          </div>
        </aside>
        <section id="quizArea" class="quiz-area" aria-live="polite"></section>
      </section>
    </main>
  `;
  document.addEventListener("click", handleClick);
  syncStats();
  renderHomeCard();
}

function renderHomeCard() {
  byId("quizArea").innerHTML = `
    <article class="empty-state">
      <p class="eyebrow">今日建议</p>
      <h2>先做一组 12 题模拟，再集中处理错题。</h2>
      <p>单选严格单项判分，多选必须完全一致才算正确。答题后会立即显示解析，并自动维护错题列表。</p>
      <button class="primary" type="button" data-action="mock">开始模拟</button>
    </article>
  `;
}

function startSet(nextMode, questions) {
  mode = nextMode;
  activeSet = questions.length > 0 ? questions : buildPracticeSet(QUESTION_BANK, { limit: 12, seed: Date.now() % 9999 });
  currentIndex = 0;
  selected = new Set();
  lastResult = null;
  sessionAnswers = {};
  renderQuestion();
}

function renderQuestion() {
  const question = getCurrentQuestion();
  const state = store.getState();
  const favorite = state.favoriteIds.includes(question.id);
  byId("quizArea").innerHTML = `
    <article class="question-card" data-testid="question-card">
      <div class="question-card__meta">
        <span>${mode === "mock" ? "模拟考试" : "练习模式"}</span>
        <span>${currentIndex + 1} / ${activeSet.length}</span>
        <span>${question.level} · ${question.subject}</span>
        <span>参考：${question.sourceRef}</span>
      </div>
      <h2>${question.stem}</h2>
      <div class="options">
        ${question.options.map((item) => `
          <button type="button" class="option" data-option="${item.id}" data-testid="option-${item.id}">
            <strong>${item.id}</strong><span>${item.text}</span>
          </button>
        `).join("")}
      </div>
      <div id="answerResult" class="answer-result" data-testid="answer-result" hidden></div>
      <div class="question-actions">
        <button class="primary" type="button" data-action="submit">提交本题</button>
        ${mode === "mock" ? '<button class="primary" type="button" data-action="finish-exam">交卷</button>' : ""}
        <button class="secondary" type="button" data-action="next">下一题</button>
        <button class="secondary" type="button" data-action="favorite-question">${favorite ? "取消收藏" : "收藏本题"}</button>
        <button class="secondary" type="button" data-action="wrong">查看错题</button>
      </div>
    </article>
  `;
}

function submitCurrent() {
  const question = getCurrentQuestion();
  lastResult = gradeAnswer(question, [...selected]);
  sessionAnswers[question.id] = [...selected];
  store.recordAnswer({
    questionId: question.id,
    selected: lastResult.selected,
    correct: lastResult.correct
  });
  const result = byId("answerResult");
  result.hidden = false;
  result.innerHTML = `
    <strong>${lastResult.correct ? "回答正确" : "回答错误"}</strong>
    <p>正确答案：${question.answer.join("、")}</p>
    <p>${question.explanation}</p>
  `;
  syncStats();
}

function finishExam() {
  const result = gradePaper(activeSet, sessionAnswers);
  store.recordExam(result);
  const panel = byId("answerResult");
  panel.hidden = false;
  panel.innerHTML = `
    <strong data-testid="exam-score">模拟得分：${result.score} 分</strong>
    <p>本次共 ${result.total} 题，答对 ${result.correct} 题，错题 ${result.wrongIds.length} 题。</p>
  `;
  syncStats();
}

function handleClick(event) {
  const target = event.target.closest("button, a");
  if (!target) return;
  const action = target.dataset.action;
  if (action === "home") {
    event.preventDefault();
    renderHomeCard();
  }
  if (action === "practice") startSet("practice", buildPracticeSet(QUESTION_BANK, { limit: 12, seed: 2026 }));
  if (action === "mock") startSet("mock", buildPracticeSet(QUESTION_BANK, { limit: 20, seed: 616 }));
  if (action === "wrong") {
    const wrongIds = store.getState().wrongIds;
    startSet("wrong", buildPracticeSet(QUESTION_BANK, { ids: wrongIds, limit: Math.max(wrongIds.length, 1), seed: 1 }));
  }
  if (action === "favorite") {
    const favoriteIds = store.getState().favoriteIds;
    startSet("favorite", buildPracticeSet(QUESTION_BANK, { ids: favoriteIds, limit: Math.max(favoriteIds.length, 1), seed: 1 }));
  }
  if (target.dataset.option) {
    const question = getCurrentQuestion();
    if (question.type === "single") selected.clear();
    selected.has(target.dataset.option) ? selected.delete(target.dataset.option) : selected.add(target.dataset.option);
    document.querySelectorAll(".option").forEach((node) => {
      node.classList.toggle("is-selected", selected.has(node.dataset.option));
    });
  }
  if (action === "submit") submitCurrent();
  if (action === "finish-exam") finishExam();
  if (action === "next") {
    currentIndex = (currentIndex + 1) % activeSet.length;
    selected = new Set();
    lastResult = null;
    renderQuestion();
  }
  if (action === "favorite-question") {
    store.toggleFavorite(getCurrentQuestion().id);
    syncStats();
    renderQuestion();
  }
  if (target.dataset.filterLevel) {
    startSet("practice", buildPracticeSet(QUESTION_BANK, { level: target.dataset.filterLevel, limit: 12, seed: 13 }));
  }
  if (target.dataset.filterSubject) {
    startSet("practice", buildPracticeSet(QUESTION_BANK, { subject: target.dataset.filterSubject, limit: 12, seed: 17 }));
  }
}

renderShell();
