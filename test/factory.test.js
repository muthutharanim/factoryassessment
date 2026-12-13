"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const demo = require("../src/demo");

test("website banner has accessible, responsive presentation metadata", () => {
  assert.deepEqual(demo.renderBanner("Demo"), { message: "Demo", ariaLive: "polite", responsive: true });
});

test("content publishing records a local publication and locale", () => {
  assert.equal(demo.publishContent("Campaign", "fr").status, "published-locally");
  assert.equal(demo.publishContent("Campaign", "fr").locale, "fr");
});

test("product validation reports absent technical fields", () => {
  assert.deepEqual(demo.validateProduct({ sku: "A" }), { valid: false, missing: ["name", "voltage"] });
});

test("search filters the local product catalogue", () => {
  assert.deepEqual(demo.filterProducts("industrial").map((product) => product.sku), ["DEMO-1"]);
});

test("lead capture requires consent and stays local", () => {
  assert.throws(() => demo.recordLead(false), /Consent is required/);
  assert.equal(demo.recordLead(true).destination, "local-only");
});

test("customer role permissions are allowlisted", () => {
  assert.equal(demo.authorizeRole("distributor", "read:products"), true);
  assert.equal(demo.authorizeRole("distributor", "create:quotes"), false);
});

test("document links are stable local links with encoded components", () => {
  assert.equal(demo.documentLink("A B", "en"), "local://documents/A%20B/en");
});

test("stock and cart operations reject unavailable quantities", () => {
  assert.equal(demo.stockFor("DEMO-1").quantity, 12);
  assert.throws(() => demo.addToCart("DEMO-1", 13), /Insufficient local stock/);
});

test("operations stand-in returns restrictive security headers", () => {
  assert.equal(demo.securityHeaders()["x-content-type-options"], "nosniff");
});
