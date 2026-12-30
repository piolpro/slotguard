import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterAll, expect, it } from "vitest";
import { cli } from "../integration/helpers.js";

const dir = mkdtempSync(join(tmpdir(), "slotguard-config-"));
const config = join(dir, "custom.json");
const snapshot = join(dir, "snapshot.json");
afterAll(() => rmSync(dir, {recursive: true, force: true}));
it("diff accepts an absolute config and rejects non-object config files", () => {
  writeFileSync(snapshot, JSON.stringify({tool: "slotguard", version: 1, framework: "solc", contracts: {}}));
  const run = () => cli(dir, ["diff", snapshot, snapshot, "--config", config]);
  writeFileSync(config, "{}");
  expect(run().status).toBe(0);
  for (const bad of ["[]", "null", '{"rules":[]}']) {
    writeFileSync(config, bad);
    const result = run();
    expect(result.status).toBe(2);
    expect(result.stderr).toMatch(/object/);
  }
});
