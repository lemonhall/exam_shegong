# v1 Static Site Plan

## Goal

交付满足 PRD-0001 的 Vercel 静态社工考试题库站。

## PRD Trace

- REQ-0001-001
- REQ-0001-002
- REQ-0001-003
- REQ-0001-004
- REQ-0001-005

## Scope

### 做什么

- 创建 Vite 静态前端项目。
- 创建原创仿真题库生成器，导出不少于 1000 道结构化题目。
- 创建组卷、判分、答题状态、错题/收藏存储模块。
- 创建首页、练习、模拟考试、错题、收藏的单页交互。
- 创建题库校验、Vitest 单元测试、Playwright E2E。

### 不做什么

- 不接入数据库、登录、后端 API。
- 不复制官方或培训机构真题原文。
- 不实现主观题自动评分。

## Acceptance

- `npm run validate:questions`：exit code 0；输出题量不少于 1000。
- `npm run test:unit`：exit code 0；核心引擎和 localStorage 适配测试全绿。
- `npm run build`：exit code 0；生成 `dist/index.html`。
- `npm run test:e2e`：exit code 0；首页、模拟考试、错题流程通过。
- 反作弊条款：如果题库少于 1000、只有单选没有多选、localStorage 保存题库正文、或 E2E 没有真实点击答题流程，v1 不算完成。

## Files

- Create: `index.html`
- Create: `src/app.js`
- Create: `src/quizEngine.js`
- Create: `src/storage.js`
- Create: `src/data/questionBank.js`
- Create: `src/data/syllabus.js`
- Create: `src/styles.css`
- Create: `scripts/validate-question-bank.js`
- Create: `tests/unit/questionBank.test.js`
- Create: `tests/unit/quizEngine.test.js`
- Create: `tests/unit/storage.test.js`
- Create: `tests/e2e/exam-flow.spec.js`
- Create: `playwright.config.js`
- Modify: `package.json`

## Steps

1. 写失败测试：题库数量、结构、题型覆盖。
2. 跑到红：`npm run test:unit` 预期因模块不存在失败。
3. 实现题库生成器与校验脚本。
4. 跑到绿：`npm run validate:questions` 和题库测试通过。
5. 写失败测试：组卷、判分、错题记录、收藏。
6. 跑到红：预期因核心模块缺失失败。
7. 实现 `quizEngine.js` 与 `storage.js`。
8. 跑到绿：`npm run test:unit` 通过。
9. 写 E2E：首页入口、模拟考试提交、错题入口。
10. 跑到红：预期因 UI 未实现失败。
11. 实现 `index.html`、`app.js`、`styles.css`。
12. 跑到绿：`npm run build` 与 `npm run test:e2e` 通过。
13. Review：更新 `v1-index.md` 证据与差异。
14. Ship：git init、add、commit、push；若 push 无 remote，记录失败原因。

## Risks

- **版权风险**：不复制真题原文，题库定位为原创仿真题。
- **题库质量风险**：用知识点矩阵和模板生成保证覆盖面，后续版本可引入人工审校。
- **localStorage 膨胀风险**：只保存 id 与用户状态，不保存题库正文。
- **E2E 环境风险**：Playwright 使用系统 Chrome channel；若不可用再调整配置。
