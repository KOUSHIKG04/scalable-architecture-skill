import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const skill = path.join(root, "skills", "vaastu");

test("skill is self-contained and every linked resource is shipped", () => {
  const entry = fs.readFileSync(path.join(skill, "SKILL.md"), "utf8");
  assert.match(entry, /^---\r?\nname: vaastu\r?\n/);
  const links = [...entry.matchAll(/\]\(([^)]+)\)/g)].map((match) => match[1]);
  assert.ok(links.length > 0);
  for (const link of links) {
    const resource = path.resolve(skill, link);
    assert.ok(resource.startsWith(skill + path.sep), "Resource must stay inside the skill: " + link);
    assert.ok(fs.statSync(resource).isFile(), "Missing resource: " + link);
  }
  assert.equal(fs.existsSync(path.join(skill, "tests")), false);
  assert.equal(fs.existsSync(path.join(skill, "package.json")), false);
  assert.equal(fs.existsSync(path.join(skill, ".github")), false);
  assert.ok(fs.existsSync(path.join(skill, "LICENSE.txt")));
});

const slug = (heading) => heading.trim().toLowerCase().replace(/[^a-z0-9 -]/g, "").replace(/ /g, "-");

function markdownFiles(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = path.join(dir, entry.name);
    return entry.isDirectory() ? markdownFiles(full) : entry.name.endsWith(".md") ? [full] : [];
  });
}

test("every relative link and anchor in the skill resolves", () => {
  for (const file of markdownFiles(skill)) {
    const text = fs.readFileSync(file, "utf8").replace(/```[\s\S]*?```/g, "");
    for (const [, link] of text.matchAll(/\]\(([^)\s]+)\)/g)) {
      if (/^[a-z]+:/i.test(link)) continue;
      const [target, anchor] = link.split("#");
      const resolved = target ? path.resolve(path.dirname(file), target) : file;
      const where = `${path.relative(skill, file)} -> ${link}`;
      assert.ok(resolved.startsWith(skill + path.sep), "Link leaves the skill: " + where);
      assert.ok(fs.existsSync(resolved), "Broken link: " + where);
      if (anchor && resolved.endsWith(".md")) {
        const headings = [...fs.readFileSync(resolved, "utf8").matchAll(/^#+\s+(.+)$/gm)].map((m) => slug(m[1]));
        assert.ok(headings.includes(anchor), "Broken anchor: " + where);
      }
    }
  }
});

test("skill version metadata matches package.json and the checker reports it", async () => {
  const pkg = JSON.parse(fs.readFileSync(path.join(root, "package.json"), "utf8"));
  const entry = fs.readFileSync(path.join(skill, "SKILL.md"), "utf8");
  const frontmatter = entry.match(/^---\r?\n([\s\S]*?)\r?\n---/)[1];
  assert.match(frontmatter, new RegExp(`version: "${pkg.version.replace(/\./g, "\\.")}"`));
  const { skillVersion } = await import(new URL("../skills/vaastu/scripts/check-architecture.mjs", import.meta.url));
  assert.equal(skillVersion(), pkg.version);
});

test("SKILL.md routes every request mode to a guide, and untangling covers file organization", () => {
  const entry = fs.readFileSync(path.join(skill, "SKILL.md"), "utf8");
  for (const mode of ["| Design |", "| Feature |", "| Untangle a workflow |", "| Untangle the codebase |", "| Reorganize files |", "| Review |"]) {
    assert.ok(entry.includes(mode), "Missing mode: " + mode);
  }
  assert.match(entry, /whole-codebase untangling request includes file organization/i);
  const untangling = fs.readFileSync(path.join(skill, "references", "codebase-untangling.md"), "utf8");
  assert.match(untangling, /^## Whole-codebase path$/m);
  assert.match(untangling, /^## Workflow path$/m);
  assert.match(untangling, /file-organization\.md/);
  const report = fs.readFileSync(path.join(skill, "templates", "UNTANGLING_REPORT.md"), "utf8");
  for (const section of ["## Move table", "## Before and after structure", "## Checks", "Vaastu version"]) {
    assert.ok(report.includes(section), "Report template missing: " + section);
  }
});

test("distribution contains the standard skill folder without a custom installer", () => {
  const pkg = JSON.parse(fs.readFileSync(path.join(root, "package.json"), "utf8"));
  assert.equal(pkg.bin, undefined);
  assert.deepEqual(pkg.files, ["skills", "README.md", "LICENSE", "assets"]);
  assert.equal(fs.existsSync(path.join(root, "SKILL.md")), false);
  assert.equal(fs.existsSync(path.join(root, "bin", "cli.js")), false);
});
