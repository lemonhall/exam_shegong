import { readFileSync } from "node:fs";

const refs = JSON.parse(readFileSync("data/sources/sourceRefs.json", "utf8"));
const errors = [];
const ids = new Set();
const pattern = /^SWEXAM-20(2[3-6])-(JUNIOR|MIDDLE)-(ABILITY|PRACTICE|POLICY)-(SINGLE|MULTIPLE)-\d{3}$/;

for (const ref of refs) {
  if (ids.has(ref.sourceRef)) errors.push(`duplicate sourceRef: ${ref.sourceRef}`);
  ids.add(ref.sourceRef);
  if (!pattern.test(ref.sourceRef)) errors.push(`invalid sourceRef: ${ref.sourceRef}`);
  if (ref.rawTextStored !== false) errors.push(`${ref.sourceRef} must not store raw text`);
  if (ref.licenseStatus !== "publish-anchor-only") errors.push(`${ref.sourceRef} invalid licenseStatus`);
  if (typeof ref.sourceLocator !== "string" || ref.sourceLocator.length <= 12) errors.push(`${ref.sourceRef} missing sourceLocator`);
  if (/(题干|选项A|正确答案)/.test(JSON.stringify(ref))) errors.push(`${ref.sourceRef} appears to contain raw exam text`);
}

if (refs.length < 500) errors.push(`expected at least 500 sourceRefs, got ${refs.length}`);

if (errors.length > 0) {
  console.error(errors.join("\n"));
  process.exit(1);
}

console.log(`SourceRefs OK: ${refs.length} refs`);
