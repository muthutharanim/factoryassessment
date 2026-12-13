"use strict";

const products = [
  { sku: "DEMO-1", name: "Industrial power supply", category: "industrial" },
  { sku: "DEMO-2", name: "Control accessory", category: "accessory" }
];

function renderBanner(message) {
  if (!message.trim()) throw new Error("Banner text is required");
  return { message, ariaLive: "polite", responsive: true };
}

function publishContent(title, locale) {
  if (!title.trim()) throw new Error("Content title is required");
  return { title, locale, status: "published-locally" };
}

function validateProduct(product) {
  const missing = ["sku", "name", "voltage"].filter((key) => !product[key]);
  return { valid: missing.length === 0, missing };
}

function filterProducts(category) {
  return products.filter((product) => product.category === category);
}

function recordLead(consent) {
  if (consent !== true) throw new Error("Consent is required");
  return { id: "LOCAL-LEAD-1", consent, destination: "local-only" };
}

function authorizeRole(role, permission) {
  const permissions = { distributor: ["read:products"], sales: ["read:products", "create:quotes"] };
  return (permissions[role] || []).includes(permission);
}

function documentLink(id, locale) {
  return `local://documents/${encodeURIComponent(id)}/${encodeURIComponent(locale)}`;
}

function stockFor(sku) {
  return { sku, quantity: sku === "DEMO-1" ? 12 : 0, source: "local-inventory" };
}

function addToCart(sku, quantity) {
  if (!Number.isInteger(quantity) || quantity < 1) throw new Error("Quantity must be a positive integer");
  const stock = stockFor(sku);
  if (quantity > stock.quantity) throw new Error("Insufficient local stock");
  return { sku, quantity, totalItems: quantity };
}

function securityHeaders() {
  return {
    "content-security-policy": "default-src 'self'",
    "x-content-type-options": "nosniff",
    "referrer-policy": "strict-origin-when-cross-origin"
  };
}

function runDemoAction(area, action, ticket) {
  switch (area + ":" + action) {
    case "website:banner":
      return renderBanner(ticket);
    case "content:publish":
      return publishContent(ticket, /\bfrench\b|\bfr\b/i.test(ticket) ? "fr" : "en");
    case "product-data:validate":
      return validateProduct({ sku: "DEMO-1", name: "Local demo product", voltage: 24 });
    case "search:filter":
      return filterProducts("industrial");
    case "leads:consent":
      return recordLead(true);
    case "customer-login:roles":
      return { role: "distributor", canReadProducts: authorizeRole("distributor", "read:products") };
    case "documents:stable-link":
      return { url: documentLink("DEMO-DOC", "en") };
    case "prices-stock:stock":
      return stockFor("DEMO-1");
    case "webshop:cart":
      return addToCart("DEMO-1", 1);
    case "operations-security:security-headers":
      return securityHeaders();
    default:
      throw new Error(`Unsupported local demo operation: ${area}/${action}`);
  }
}

module.exports = {
  addToCart,
  authorizeRole,
  documentLink,
  filterProducts,
  publishContent,
  recordLead,
  renderBanner,
  runDemoAction,
  securityHeaders,
  stockFor,
  validateProduct
};
