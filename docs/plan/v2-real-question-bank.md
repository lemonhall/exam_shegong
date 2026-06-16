# v2 Real Question Bank Plan

## Goal

建立一个真正可审计的千题题库方案：每一道原创题都绑定参考原题编号，但不复制或发布参考原题原文。

## PRD Trace

- PRD-0001 / REQ-0001-002
- PRD-0001 / REQ-0001-005
- ECN-0001

## Scope

### 做什么

- 建立题源索引 `data/sources/sourceRefs.json`。
- 建立正式题库文件 `data/questions/questions.jsonl`。
- 改造校验脚本，增加来源、质量和相似度门禁。
- 改造前端，每题显示参考锚点。
- 输出 v2 采题和原创改写流程。

### 不做什么

- 不把参考原题原文提交到 git。
- 不把第三方真题页面/PDF 打包进 Vercel。
- 不伪造不存在或未核验的原题编号。

## Data Model

### SourceRef

```json
{
  "sourceRef": "SWEXAM-2024-JUNIOR-ABILITY-SINGLE-017",
  "examYear": 2024,
  "level": "初级",
  "subject": "综合能力",
  "questionType": "single",
  "questionNo": 17,
  "sourceType": "official|authorized|private-owned|public-memory",
  "sourceLocator": "URL 或私有材料编号",
  "licenseStatus": "publish-anchor-only",
  "rawTextStored": false,
  "notes": "不含原题正文"
}
```

### PublishedQuestion

```json
{
  "id": "SWQ-2024-JUNIOR-ABILITY-0017-A",
  "sourceRef": "SWEXAM-2024-JUNIOR-ABILITY-SINGLE-017",
  "level": "初级",
  "subject": "综合能力",
  "type": "single",
  "stem": "原创题干，不复用参考原题表达",
  "options": [
    { "id": "A", "text": "原创选项" },
    { "id": "B", "text": "原创选项" },
    { "id": "C", "text": "原创选项" },
    { "id": "D", "text": "原创选项" }
  ],
  "answer": ["A"],
  "explanation": "原创解析，说明知识点和排除理由",
  "topic": "社会工作价值观",
  "originality": "human-reviewed-original",
  "qualityReview": {
    "reviewer": "manual",
    "reviewedAt": "2026-06-16",
    "similarityChecked": true,
    "approved": true
  }
}
```

## Generation Workflow

1. **题源索引**：只记录参考锚点，不保存原题正文到公开目录。
2. **知识点抽取**：从参考原题人工标注考点，例如“接纳”“保密例外”“危机介入顺序”。
3. **原创命题**：换场景、换服务对象、换干扰项逻辑，题干和选项不得复用原题措辞。
4. **差异检测**：候选题与私有原题材料做本地相似度检测；相似度超阈值退回重写。
5. **人工抽检**：至少 10% 抽检；抽检不通过则同批次退回。
6. **发布**：只发布原创题和 `sourceRef`，不发布原题文本。

## Quality Gates

- `validate:sources`：每个 `sourceRef` 唯一，字段完整，年份/级别/科目/题型合法。
- `validate:questions`：每题必须绑定存在的 `sourceRef`，不得使用模板样例 `qualityStatus`。
- `validate:quality`：
  - 题干长度不低于 30 个中文字符。
  - 同一批题题干 Jaccard 相似度不得超过 0.55。
  - 同一 `sourceRef` 最多派生 2 道发布题。
  - `qualityReview.approved` 必须为 true。
  - 参考原题原文不得出现在 `data/questions/`、`src/`、`public/`。

## Implementation Steps

1. 写 `tests/unit/sourceRefs.test.js` 红测，要求 sourceRef 唯一且字段完整。
2. 写 `tests/unit/questionQuality.test.js` 红测，要求正式题库每题绑定 sourceRef 并通过质量门禁。
3. 创建 `data/sources/sourceRefs.json`，先录入小批真实可核验参考锚点。
4. 创建 `data/questions/questions.jsonl`，用 20 道人工原创题跑通 schema。
5. 实现 `scripts/validate-source-refs.js`。
6. 实现 `scripts/validate-question-quality.js`。
7. 改造 `src/data/questionBank.js`，从正式 JSON 数据加载，不再模板循环生成正式题。
8. 改造前端题卡，显示 `参考：SWEXAM-...`。
9. 扩展到 1000+ 道时按批次提交，每批 100 道，每批都跑完整验证。

## Acceptance

- `npm run validate:sources` exit code 0。
- `npm run validate:questions` exit code 0。
- `npm run validate:quality` exit code 0。
- `npm run verify` exit code 0。
- 随机抽 20 道题，均可追溯到一个明确 `sourceRef`。
- 公开构建产物中不包含参考原题原文。

## Open Risk

2026 年考试刚结束不久，公开可核验题源可能不完整。若 2026 参考锚点无法合法确认，v2 不得伪造 2026 题源，应先覆盖 2023-2025 或等待合法材料。
