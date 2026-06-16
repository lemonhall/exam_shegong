# v1: 静态社工题库站

## 愿景

关联 PRD：[PRD-0001: 全国社工考试在线题库站](../prd/PRD-0001-social-work-exam-bank.md)

v1 目标是交付一个可部署到 Vercel 的纯静态题库站。题库本身随静态资源发布，localStorage 只保存用户答题状态、错题、收藏和模拟考试历史。

## 里程碑

| 里程碑 | 范围 | DoD | 验证命令 | 状态 |
|---|---|---|---|---|
| M1 文档与架构 | PRD、v1 计划、文件边界 | PRD 含 Req ID；计划每条需求可追溯；DoD 均可二元判定 | `git diff --text -- docs/prd docs/plan` | done |
| M2 题库与核心引擎 | 1000+ 原创仿真题、组卷、判分、本地状态 | 题量 >= 1000；id 唯一；单选/多选存在；单元测试全绿 | `npm run validate:questions`; `npm run test:unit` | done |
| M3 静态 UI 与 E2E | 首页、练习、模拟考试、错题、收藏 | 构建成功；E2E 覆盖首页、答题、错题入口 | `npm run build`; `npm run test:e2e` | done |
| M4 收尾 | 回顾差异、提交、推送、部署、通知 | 文档同步；无乱码；git commit 成功；push 成功；Vercel 生产部署 HTTP 200 | `git status --porcelain=v1`; `git push`; `Invoke-WebRequest https://examshegong.vercel.app` | done |
| M5 质量边界止损 | 题库模板样例边界、ECN、线上文案修正 | 页面显式说明 v1 题库为模板样例；测试锁定元数据质量状态；生产重新部署 HTTP 200 | `npm run verify`; `git push`; Vercel deploy | done |

## 计划索引

- [v1-static-site.md](v1-static-site.md)

## 追溯矩阵

| Req ID | PRD | v1 Plan | 测试/命令 | 证据 | 状态 |
|---|---|---|---|---|---|
| REQ-0001-001 | PRD-0001 静态可部署 | v1-static-site M3 | `npm run build` | Vite build exit 0，生成 `dist/index.html` | done |
| REQ-0001-002 | PRD-0001 题库规模与结构 | v1-static-site M2 | `npm run validate:questions` | 1080 questions，1080 unique ids | done |
| REQ-0001-003 | PRD-0001 练习与模拟考试 | v1-static-site M2/M3 | `npm run test:unit`; `npm run test:e2e` | 10 unit tests passed；1 E2E passed | done |
| REQ-0001-004 | PRD-0001 错题与收藏 | v1-static-site M2/M3 | `npm run test:unit`; `npm run test:e2e` | localStorage 状态测试通过；E2E 错题入口通过 | done |
| REQ-0001-005 | PRD-0001 用户体验与信息边界 | v1-static-site M3 | `npm run test:e2e` | 首页标题、题量和原创仿真题说明可见 | done |

## ECN 索引

- [ECN-0001](../ecn/ECN-0001-question-bank-quality-boundary.md)：题库质量边界修正。

## 差异列表

### 已满足

- 纯静态构建完成，`npm run build` exit code 0。
- 题库生成 1080 道原创仿真题，`npm run validate:questions` exit code 0。
- 组卷、判分、错题、收藏和 localStorage 状态由 11 个单元测试覆盖，`npm run test:unit` exit code 0。
- 首页、模拟答题、错题入口由 Playwright 覆盖，`npm run test:e2e` exit code 0。
- 乱码特征扫描无命中，覆盖 `docs`、`src`、`tests`、入口文件、脚本和配置文件。
- Vercel 生产部署完成，生产地址为 `https://examshegong.vercel.app`，线上请求 HTTP 200。
- ECN-0001 已将 v1 题库口径修正为“功能原型 + 模板样例题库”，不再按正式备考题库宣称。
- 质量边界止损已重新部署到 `https://exam.lemonhall.me`，线上 HTML 返回 HTTP 200，JS bundle 包含“当前为功能原型”文案。

### 未满足

暂无。

### 新增发现

- Windows 下 Playwright `webServer` 启动 Vite preview 后可能不退出，已改为 `scripts/run-e2e.js` 显式启停预览服务。
- v1 原先只验证题库数量和结构，缺少题目实质质量门禁；v2 必须新增来源可审计、题干高差异、知识点覆盖矩阵、人工抽检记录。
