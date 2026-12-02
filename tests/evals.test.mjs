import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const checker = path.join(root, "skills", "vaastu", "scripts", "check-architecture.mjs");
const scenarios = path.join(root, "evals", "scenarios");

function exitCode(cwd) {
  try {
    execFileSync(process.execPath, [checker, "--json"], { cwd, encoding: "utf8" });
    return 0;
  } catch (error) {
    return error.status;
  }
}

for (const name of fs.readdirSync(scenarios)) {
  test(`eval scenario ${name} is complete and matches its baseline checker result`, () => {
    const spec = fs.readFileSync(path.join(scenarios, name, "scenario.md"), "utf8");
    for (const section of ["## Prompt", "## Expected behavior", "## Failure signs", "## Baseline checker result"]) {
      assert.ok(spec.includes(section), `${name}: missing ${section}`);
    }
    const expected = Number(spec.match(/## Baseline checker result\s+Exit `(\d)`/)?.[1]);
    assert.ok(Number.isInteger(expected), `${name}: baseline exit code not stated`);
    assert.equal(exitCode(path.join(scenarios, name, "project")), expected, `${name}: baseline changed`);
  });
}
