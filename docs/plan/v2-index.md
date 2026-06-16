# v2: 可审计千题题库

## 愿景

v2 的目标是把 v1 的“功能原型 + 模板样例题库”替换为真正可审计的千题题库。每一道发布题都必须是原创改写题，并绑定一个明确的参考原题锚点；公开站点不发布参考原题原文。

## 里程碑

| 里程碑 | 范围 | DoD | 验证命令 | 状态 |
|---|---|---|---|---|
| M1 来源合规与题源索引 | 建立近三年题源清单、授权状态、参考编号规范 | 每个 `sourceRef` 有年份、级别、科目、题号、来源类型、来源 URL 或私有材料编号；无原题原文进入 public/source bundle | `npm run validate:sources` | done |
| M2 题库数据模型 | 将题库改为显式 JSONL/JSON，不再运行时模板循环生成 | 每题含 `id`、`sourceRef`、`originality`、`stem`、`options`、`answer`、`explanation`、`qualityReview`；禁止 `prototype-template-sample` 进入正式题库 | `npm run validate:questions` | done |
| M3 1000 题原创改写流水线 | 批量生成候选题、去重、高差异检测、人工抽检清单 | >= 1000 道；每道绑定一个 `sourceRef`；题干相似度门禁通过；抽检样本 >= 10% | `npm run validate:quality` | partial |
| M4 前端题源透明化 | 页面展示参考锚点和题库质量状态 | 每题详情显示“参考：年份-级别-科目-题号”；首页不再显示模板样例警告 | `npm run test:e2e` | done |
| M5 发布与回归 | 完整验证、提交、推送、Vercel 生产部署 | `npm run verify` 通过；线上 HTTP 200；v2 差异列表无未满足项 | `npm run verify`; `git push`; Vercel deploy | todo |

## 计划索引

- [v2-real-question-bank.md](v2-real-question-bank.md)

## 题源编号规范

`sourceRef` 格式：

```text
SWEXAM-<year>-<levelCode>-<subjectCode>-<questionType>-<questionNo>
```

示例：

```text
SWEXAM-2024-JUNIOR-ABILITY-SINGLE-017
SWEXAM-2025-MIDDLE-POLICY-MULTIPLE-042
```

字段说明：

- `year`：考试年份，v2 默认覆盖 2024、2025、2026；如 2026 公开/授权题源不足，则该年份不得虚构编号。
- `levelCode`：`JUNIOR` 初级、`MIDDLE` 中级。
- `subjectCode`：`ABILITY` 综合能力、`PRACTICE` 实务、`POLICY` 法规与政策。
- `questionType`：`SINGLE`、`MULTIPLE`。
- `questionNo`：原题在参考材料中的题号，三位补零。

## 合规边界

- 可以发布：原创改写题、答案、原创解析、参考锚点、来源类型、授权状态。
- 不发布：参考原题题干、原题选项、第三方解析原文、整套试卷图片/PDF。
- 私有采集目录建议：`private/source-materials/`，加入 `.gitignore`，只用于本地审计。

## ECN 索引

- [ECN-0001](../ecn/ECN-0001-question-bank-quality-boundary.md)：题库质量边界修正。

## 差异列表

- v1 现有 1080 道模板样例题必须整体退出“正式题库”口径。
- 已生成 960 个参考锚点和 1000 道显式候选题，题库已从运行时模板切换为 `data/questions/questions.jsonl`。
- 仍未完成人工审定和 10% 抽检，因此当前状态是“候选题库”，不是“正式备考题库”。
