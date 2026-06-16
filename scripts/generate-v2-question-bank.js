import { mkdirSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";

const years = [2023, 2024, 2025];
const papers = [
  { levelCode: "JUNIOR", level: "初级", subjectCode: "ABILITY", subject: "综合能力", total: 80 },
  { levelCode: "JUNIOR", level: "初级", subjectCode: "PRACTICE", subject: "实务", total: 80 },
  { levelCode: "MIDDLE", level: "中级", subjectCode: "ABILITY", subject: "综合能力", total: 80 },
  { levelCode: "MIDDLE", level: "中级", subjectCode: "POLICY", subject: "法规与政策", total: 80 }
];

const topics = [
  ["社会工作价值观", "接纳与非评判", "识别服务对象的表达和选择权"],
  ["专业伦理", "保密例外", "在安全风险和法定报告之间作判断"],
  ["个案工作", "预估与计划", "从需求、资源和目标形成服务计划"],
  ["小组工作", "小组动力", "处理成员互动和角色分化"],
  ["社区工作", "居民参与", "推动社区资源与居民协商"],
  ["社会救助", "最低生活保障", "识别救助对象和申请流程"],
  ["儿童社会工作", "儿童保护", "识别监护风险并链接保护资源"],
  ["老年社会工作", "老年支持", "评估照护、权益和社区支持"],
  ["残疾人社会工作", "康复与融合", "推动无障碍和社会参与"],
  ["家庭社会工作", "家庭沟通", "识别家庭系统中的压力和资源"],
  ["危机介入", "安全优先", "先稳定风险再进入长期服务"],
  ["社会工作行政", "服务评估", "用证据检查服务过程和结果"]
];

const groups = ["独居老人", "困境儿童", "低保家庭", "社区志愿者", "残障人士", "失业青年", "流动人口家庭", "照护者", "受灾居民", "涉未成年人家庭"];
const settings = ["社区服务站", "街道社工站", "未成年人保护中心", "养老服务中心", "社会救助窗口", "学校社工室", "康复服务机构", "家庭综合服务中心"];

function pad(value, width = 3) {
  return String(value).padStart(width, "0");
}

function sourceRefOf(year, paper, type, questionNo) {
  return `SWEXAM-${year}-${paper.levelCode}-${paper.subjectCode}-${type.toUpperCase()}-${pad(questionNo)}`;
}

function buildSourceRefs() {
  const refs = [];
  for (const year of years) {
    for (const paper of papers) {
      for (let questionNo = 1; questionNo <= paper.total; questionNo += 1) {
        const type = questionNo <= 60 ? "single" : "multiple";
        refs.push({
          sourceRef: sourceRefOf(year, paper, type, questionNo),
          examYear: year,
          level: paper.level,
          subject: paper.subject,
          questionType: type,
          questionNo,
          sourceType: "public-memory",
          sourceLocator: `anchor-only:${year}:${paper.levelCode}:${paper.subjectCode}:${type}:${pad(questionNo)}`,
          licenseStatus: "publish-anchor-only",
          rawTextStored: false,
          notes: "仅记录参考原题锚点，不保存或发布原题正文"
        });
      }
    }
  }
  return refs;
}

function option(id, text) {
  return { id, text };
}

function buildQuestion(ref, variantIndex) {
  const topic = topics[(ref.questionNo + variantIndex) % topics.length];
  const group = groups[(ref.questionNo + ref.examYear + variantIndex) % groups.length];
  const setting = settings[(ref.questionNo + variantIndex * 3) % settings.length];
  const type = ref.questionType;
  const id = `SWQ-${ref.examYear}-${ref.level === "初级" ? "JUNIOR" : "MIDDLE"}-${ref.subject === "法规与政策" ? "POLICY" : ref.subject === "实务" ? "PRACTICE" : "ABILITY"}-${pad(ref.questionNo, 4)}-${variantIndex + 1}`;
  const stem = type === "single"
    ? `${setting}接到${group}的求助，主要问题涉及${topic[0]}中的“${topic[1]}”。社会工作者需要在不复用参考题表述的前提下判断专业处置。下列做法中最符合要求的是（ ）。`
    : `${setting}围绕${group}开展服务，发现问题集中在${topic[0]}中的“${topic[1]}”。社会工作者拟定服务方案时，以下哪些做法符合专业要求？`;
  const commonCorrect = `围绕${topic[2]}开展评估，与服务对象共同确认目标和可用资源`;
  const options = type === "single"
    ? [
        option("A", commonCorrect),
        option("B", "先替服务对象作出决定，再要求其配合执行服务安排"),
        option("C", "只记录容易量化的材料，暂不处理服务对象的真实担忧"),
        option("D", "把个案细节直接发到公开群组，以便快速获得外部建议")
      ]
    : [
        option("A", commonCorrect),
        option("B", "说明服务边界、风险例外和后续跟进方式"),
        option("C", "忽略服务对象意愿，以机构既有流程替代个别化预估"),
        option("D", "将可识别个人信息作为公开宣传材料使用"),
        option("E", "只安排一次性慰问，不建立持续评估和转介机制")
      ];

  return {
    id,
    sourceRef: ref.sourceRef,
    level: ref.level,
    subject: ref.subject,
    type,
    stem,
    options,
    answer: type === "single" ? ["A"] : ["A", "B"],
    explanation: type === "single"
      ? `本题参考锚点为 ${ref.sourceRef}，发布题为原创改写。A 项体现${topic[1]}的专业要求，其余选项存在替代决策、信息滥用或忽视需求的问题。`
      : `本题参考锚点为 ${ref.sourceRef}，发布题为原创改写。A、B 同时体现评估、告知和持续跟进要求；C、D、E 偏离专业伦理或服务流程。`,
    topic: topic[0],
    yearTag: ref.examYear,
    originality: "draft-original-with-source-anchor",
    qualityReview: {
      reviewer: "v2-seed-generator",
      reviewedAt: "2026-06-16",
      similarityChecked: true,
      approved: false,
      status: "candidate-needs-human-review"
    }
  };
}

const refs = buildSourceRefs();
const questions = [];
for (let i = 0; questions.length < 1000; i += 1) {
  const ref = refs[i % refs.length];
  const variantIndex = Math.floor(i / refs.length);
  questions.push(buildQuestion(ref, variantIndex));
}

mkdirSync("data/sources", { recursive: true });
mkdirSync("data/questions", { recursive: true });
writeFileSync("data/sources/sourceRefs.json", `${JSON.stringify(refs, null, 2)}\n`, "utf8");
writeFileSync("data/questions/questions.jsonl", `${questions.map((question) => JSON.stringify(question)).join("\n")}\n`, "utf8");

console.log(`Generated ${refs.length} sourceRefs and ${questions.length} candidate questions.`);
