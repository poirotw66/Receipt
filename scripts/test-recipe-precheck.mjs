import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { existsSync, mkdtempSync, mkdirSync, writeFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";

const cwd = mkdtempSync(join(tmpdir(), "bloom-precheck-"));
try {
  const dir = join(cwd, "src/content/recipes");
  mkdirSync(dir, { recursive: true });
  const content = [
    "---", "title: 測試", "servings: 1", "prepTime: 1", "cookTime: 2", "totalTime: 3",
    "ingredients:", "- name: 豆腐", "seasonings:", "- name: 白胡椒", "- name: 炸油",
    "customAdditions:", "- 青蔥", "- 香菜", "steps:", "- 豆腐切塊。", "- 倒入足量油。", "- 撒上白胡椒和香菜。", "---"
  ];
  const check = lines => {
    writeFileSync(join(dir, "sample.md"), lines);
    const result = execFileSync(process.execPath, [resolve("scripts/recipe-review-precheck.mjs"), "--stdout-only"], { cwd });
    return JSON.parse(result).recipes[0];
  };
  const record = check(content.join("\r\n"));
  assert.deepEqual(record, check(content.join("\n")));
  assert.deepEqual([record.ingredient_count, record.seasoning_count, record.step_count], [1, 2, 3]);
  assert.deepEqual(record.mechanical_issues, []);
  const mixed = content.join("\n").replace("- name: 白胡椒", "- name: 黑胡椒碎\n- name: 白芝麻")
    .replace("白胡椒和香菜", "黑胡椒碎、白芝麻和香菜");
  assert.equal(check(mixed).status, "Pass");
  for (const item of ["黑胡椒碎", "白芝麻"]) {
    const missing = check(mixed.replace("- name: " + item + "\n", ""));
    assert.equal(missing.mechanical_issues[0]?.code, "step_mentions_unknown");
  }
  assert.equal(check(content.filter(line => line !== "- 香菜").join("\r\n")).status, "Warning");
  const sample = execFileSync(process.execPath, [resolve("scripts/recipe-review-precheck.mjs"), "--slug", "sample"], { cwd });
  assert.equal(JSON.parse(sample).recipe_count, 1);
  assert.equal(existsSync(join(cwd, "docs/reviews/recipe-audit/latest-precheck.json")), false);
} finally {
  rmSync(cwd, { recursive: true, force: true });
}
