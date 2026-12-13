"use strict";

const fs = require("node:fs");
const path = require("node:path");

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
  fs.mkdirSync(path.dirname(artifact), { recursive: true });
  fs.mkdirSync(path.dirname(implementation), { recursive: true });
  fs.writeFileSync(artifact, `Fake local agent handled: ${ticket}\n`);
  fs.writeFileSync(implementation, `module.exports = { ticket: ${JSON.stringify(ticket)} };\n`);
  fs.appendFileSync(
    path.join("test", "factory.test.js"),
    `\ntest("fake agent output matches its ticket", () => { assert.equal(require("../${implementation}").ticket, ${JSON.stringify(ticket)}); });\n`
  );
  if (process.argv.includes("--fail")) {
    process.stderr.write("fake agent failure\n");
    process.exitCode = 1;
  }
});
