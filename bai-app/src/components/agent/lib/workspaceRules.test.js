import test from "node:test";
import assert from "node:assert/strict";
import {
  buildAgentInitials,
  calculateInvoiceSummary,
  calculatePublishedRating,
  calculateWeightedRating,
  filterTasks,
  maskApiKey,
  toCsv,
  validateAgentSubmission
} from './workspaceRules.js';
import { createInitialWorkspaceState } from '../data/seedData.js';
test("calculateWeightedRating applies 35/30/20/15 weights accurately", () => {
  assert.equal(
    calculateWeightedRating({
      successRate: 100,
      clientSatisfaction: 100,
      latencyScore: 100,
      stabilityScore: 100
    }),
    100
  );
  assert.equal(
    calculateWeightedRating({
      successRate: 98,
      clientSatisfaction: 90,
      latencyScore: 80,
      stabilityScore: 90
    }),
    90.8
  );
});
test("calculatePublishedRating blends 60% client and 40% verified self-assessment", () => {
  assert.equal(calculatePublishedRating(4.8, 90, false), 4.8);
  assert.equal(calculatePublishedRating(5, 80, true), 4.6);
});
test("filterTasks handles status and search filters", () => {
  const state = createInitialWorkspaceState();
  assert.equal(filterTasks(state.tasks, "All tasks", "").length, state.tasks.length);
  assert.equal(filterTasks(state.tasks, "Running", "").length, 2);
  assert.equal(filterTasks(state.tasks, "All tasks", "TSK-4821").length, 1);
  assert.equal(filterTasks(state.tasks, "Failed", "Northwind").length, 0);
});
test("calculateInvoiceSummary totals pending and paid invoices", () => {
  const state = createInitialWorkspaceState();
  const summary = calculateInvoiceSummary(state.invoices);
  assert.equal(summary.outstandingAmount, 1520);
  assert.equal(summary.outstandingCount, 1);
  assert.equal(summary.paidAmount, 11460);
  assert.equal(summary.paidCount, 5);
});
test("validateAgentSubmission catches missing/invalid fields", () => {
  const bad = validateAgentSubmission({ name: "", endpoint: "ftp://x", pricePerTask: "0" });
  assert.ok(bad.name);
  assert.ok(bad.endpoint);
  assert.ok(bad.pricePerTask);
  const ok = validateAgentSubmission({
    name: "Atlas Agent",
    endpoint: "https://mcp.atlas.ai/v1",
    pricePerTask: "1.5"
  });
  assert.equal(Object.keys(ok).length, 0);
});
test("utility formatters build initials, mask keys, and escape CSV", () => {
  assert.equal(buildAgentInitials("Claude Business Assistant"), "CB");
  assert.equal(maskApiKey("bai_live_abcd1234567890"), "bai_live_abcd\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022");
  assert.equal(toCsv(["A", "B"], [["hello, world", 42]]), 'A,B\n"hello, world",42');
});
