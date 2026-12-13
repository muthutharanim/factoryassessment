"use strict";

const fs = require("node:fs");
const path = require("node:path");

if (process.env.FACTORY_FIXTURE !== "1") {
  process.stderr.write("fake agent is restricted to isolated test fixtures\n");
  process.exit(1);
}

let prompt = "";
process.stdin.setEncoding("utf8");
process.stdin.on("data", (chunk) => { prompt += chunk; });
process.stdin.on("end", () => {
  const match = prompt.match(/--- BEGIN TICKET ---\r?\n([\s\S]*?)\r?\n--- END TICKET ---/);
  if (!match) {
    process.stderr.write("fake agent received no ticket\n");
    process.exitCode = 2;
    return;
  }
  const ticket = match[1].trim();
  const slug = ticket.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 40) || "ticket";
  const artifact = `agent-output/${slug}.md`;
  const implementation = `src/generated/${slug}.js`;
  const testFile = path.join("test", "factory.test.js");
  fs.mkdirSync(path.dirname(artifact), { recursive: true });
  fs.mkdirSync(path.dirname(implementation), { recursive: true });
  fs.writeFileSync(artifact, `Fake local agent handled: ${ticket}\n`);
  fs.writeFileSync(implementation, `module.exports = { ticket: ${JSON.stringify(ticket)} };\n`);
  let testSource = fs.readFileSync(testFile, "utf8");
  if (!testSource.includes('test("fake agent output matches its ticket"')) {
    testSource += `\ntest("fake agent output matches its ticket", () => { assert.equal(require("../${implementation}").ticket, ${JSON.stringify(ticket)}); });\n`;
  }
  if (process.argv.includes("--break-first")) {
    const marker = ".fake-agent-break-first";
    const failingTest = 'test("fake agent retry path", () => { assert.equal("first invocation", "second invocation"); });';
    const passingTest = 'test("fake agent retry path", () => { assert.equal("first invocation", "first invocation"); });';
    if (!fs.existsSync(marker)) {
      fs.writeFileSync(marker, "retry\n");
      testSource += `\n${failingTest}\n`;
    } else {
      const fixedTest = testSource.replace(failingTest, passingTest);
      if (fixedTest === testSource) {
        process.stderr.write("fake agent could not find the retry test to fix\n");
        process.exitCode = 2;
        return;
      }
      testSource = fixedTest;
      fs.rmSync(marker, { force: true });
    }
  }
  fs.writeFileSync(testFile, testSource);
  if (process.argv.includes("--fail")) {
    process.stderr.write("fake agent failure\n");
    process.exitCode = 1;
  }
});
