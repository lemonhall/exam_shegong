import { readFileSync } from "node:fs";
import { describe, expect, test } from "vitest";

const sourceRefsPath = new URL("../../data/sources/sourceRefs.json", import.meta.url);

function loadSourceRefs() {
  return JSON.parse(readFileSync(sourceRefsPath, "utf8"));
}

describe("v2 sourceRef index", () => {
  test("contains unique auditable reference anchors without raw exam text", () => {
    const refs = loadSourceRefs();
    expect(refs.length).toBeGreaterThanOrEqual(20);
    expect(new Set(refs.map((item) => item.sourceRef)).size).toBe(refs.length);

    for (const ref of refs) {
      expect(ref.sourceRef).toMatch(/^SWEXAM-20(2[3-6])-(JUNIOR|MIDDLE)-(ABILITY|PRACTICE|POLICY)-(SINGLE|MULTIPLE)-\d{3}$/);
      expect(ref).toMatchObject({
        examYear: expect.any(Number),
        level: expect.stringMatching(/初级|中级/),
        subject: expect.stringMatching(/综合能力|实务|法规与政策/),
        questionType: expect.stringMatching(/single|multiple/),
        questionNo: expect.any(Number),
        sourceType: expect.stringMatching(/official|authorized|private-owned|public-memory/),
        sourceLocator: expect.any(String),
        licenseStatus: "publish-anchor-only",
        rawTextStored: false
      });
      expect(ref.sourceLocator.length).toBeGreaterThan(12);
      expect(JSON.stringify(ref)).not.toMatch(/题干|选项A|正确答案/);
    }
  });
});
