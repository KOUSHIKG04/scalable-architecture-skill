import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const checker = path.join(root, "skills", "vaastu", "scripts", "check-architecture.mjs");

function project(files) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "vaastu-check-"));
  for (const [rel, content] of Object.entries(files)) {
    const file = path.join(dir, rel);
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, content);
  }
  return dir;
}

function run(dir, ...args) {
  try {
    const stdout = execFileSync(process.execPath, [checker, "--json", ...args], { cwd: dir, encoding: "utf8" });
    return { code: 0, result: JSON.parse(stdout) };
  } catch (error) {
    return { code: error.status, result: JSON.parse(error.stdout) };
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
}

const tsconfig = JSON.stringify({ compilerOptions: { paths: { "@/*": ["./*"] } } });

test("an empty project is reported as not enforced, never as a pass", () => {
  const { code, result } = run(project({ "README.md": "# empty" }));
  assert.equal(code, 2);
  assert.equal(result.status, "not-enforced");
  assert.equal(result.files.total, 0);
});

test("a flat folder with no detectable boundaries is not enforced", () => {
  const { code, result } = run(project({
    "components/agency/hero.tsx": 'import "./hero.css";\nexport const Hero = () => null;',
    "components/agency/hero.css": ".hero{}",
    "components/agency/faq.tsx": "export const Faq = () => null;",
  }));
  assert.equal(code, 2);
  assert.equal(result.status, "not-enforced");
  assert.equal(result.files.total, 3);
});

test("cross-feature internals via a tsconfig alias are violations; public entries are allowed", () => {
  const { code, result } = run(project({
    "tsconfig.json": tsconfig,
    "features/hero/hero.tsx": 'import { x } from "@/features/faq/internal";\nimport { y } from "@/features/faq";\nexport const a = x + y;',
    "features/faq/internal.ts": "export const x = 1;",
    "features/faq/index.ts": "export const y = 2;",
  }));
  assert.equal(code, 1);
  assert.equal(result.violations.length, 1);
  assert.equal(result.violations[0].target, "features/faq/internal.ts");
  assert.match(result.violations[0].rule, /another feature's internals/);
});

test("shared folders must not import features or routes", () => {
  const { code, result } = run(project({
    "tsconfig.json": tsconfig,
    "app/page.tsx": 'import { Hero } from "@/features/hero/hero";\nexport default Hero;',
    "features/hero/hero.tsx": "export const Hero = () => null;",
    "components/button.tsx": 'import { Hero } from "../features/hero/hero";\nexport const B = Hero;',
    "lib/content.ts": 'import page from "@/app/page";\nexport default page;',
  }));
  assert.equal(code, 1);
  const pairs = result.violations.map((v) => `${v.file}->${v.target}`).sort();
  assert.deepEqual(pairs, ["components/button.tsx->features/hero/hero.tsx", "lib/content.ts->app/page.tsx"]);
});

test("a clean feature layout passes and reports what it checked", () => {
  const { code, result } = run(project({
    "tsconfig.json": tsconfig,
    "app/page.tsx": 'import { Hero } from "@/features/hero";\nexport default Hero;',
    "features/hero/index.ts": 'export { Hero } from "./hero";',
    "features/hero/hero.tsx": 'import "./hero.css";\nimport { Button } from "@/components/button";\nexport const Hero = Button;',
    "features/hero/hero.css": ".hero{}",
    "components/button.tsx": "export const Button = () => null;",
  }));
  assert.equal(code, 0);
  assert.equal(result.status, "pass");
  assert.ok(result.rules.some((r) => r.files > 0));
  assert.equal(result.files.style, 1);
});

test("runtime cycles fail; type-only and commented imports do not count", () => {
  const cyclic = run(project({
    "features/a/a.ts": 'import { b } from "./b";\nexport const a = b;',
    "features/a/b.ts": 'import { a } from "./a";\nexport const b = a;',
  }));
  assert.equal(cyclic.code, 1);
  assert.deepEqual(cyclic.result.cycles, [["features/a/a.ts", "features/a/b.ts"]]);

  const typeOnly = run(project({
    "features/a/a.ts": 'import type { B } from "./b";\nexport type A = B;',
    "features/a/b.ts": 'import { type A } from "./a";\nexport type B = A;',
    "features/a/c.ts": '// import { x } from "../b/x";\n/* import y from "../b/y"; */\nexport const c = 1;',
    "features/b/x.ts": "export const x = 1;",
  }));
  assert.equal(typeOnly.code, 0);
  assert.equal(typeOnly.result.cycles.length, 0);
  assert.equal(typeOnly.result.violations.length, 0);
});

test("stylesheet @import across features is checked", () => {
  const { code, result } = run(project({
    "features/hero/hero.css": '@import "../faq/faq.css";\n.hero{}',
    "features/faq/faq.css": ".faq{}",
  }));
  assert.equal(code, 1);
  assert.equal(result.violations[0].file, "features/hero/hero.css");
});

test("monorepo apps and packages rules are detected", () => {
  const { code, result } = run(project({
    "apps/web/src/page.ts": 'import x from "../../admin/src/x";\nexport default x;',
    "apps/admin/src/x.ts": "export default 1;",
    "packages/ui/button.ts": 'import x from "../../apps/web/src/page";\nexport default x;',
  }));
  assert.equal(code, 1);
  const rules = result.violations.map((v) => v.rule).sort();
  assert.deepEqual(rules, [
    "Applications must not import another application's source",
    "Workspace packages must not import application source",
  ]);
});

test("config rules, except lists, include filters and JSONC are honored", () => {
  const { code, result } = run(project({
    "vaastu.boundaries.json": `{
      // project rules
      "autoDetect": false,
      "include": ["src"],
      "rules": [
        { "name": "UI must not touch data", "from": "src/ui/**", "disallow": ["src/data/**"], "except": ["src/data/types.ts"] },
      ],
    }`,
    "src/ui/view.ts": 'import t from "../data/types";\nimport d from "../data/db";\nexport default [t, d];',
    "src/data/types.ts": "export default 1;",
    "src/data/db.ts": "export default 2;",
    "scripts/ignored.ts": 'import d from "../src/data/db";',
  }));
  assert.equal(code, 1);
  assert.equal(result.files.total, 3);
  assert.deepEqual(result.violations.map((v) => v.target), ["src/data/db.ts"]);
});

test("invalid configuration exits 2 with an error", () => {
  const { code, result } = run(project({
    "vaastu.boundaries.json": '{ "rules": [{ "name": "broken" }] }',
    "src/a.ts": "export {};",
  }));
  assert.equal(code, 2);
  assert.equal(result.status, "error");
  assert.match(result.errors[0], /isolate/);
});

test("--strict fails on unresolved internal imports", () => {
  const dir = project({ "features/a/a.ts": 'import x from "./missing";\nexport default x;' });
  const { code, result } = run(dir, "--strict");
  assert.equal(code, 1);
  assert.equal(result.unresolved.length, 1);
});
