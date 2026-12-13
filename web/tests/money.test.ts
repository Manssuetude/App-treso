import { test } from "node:test";
import assert from "node:assert/strict";

import { formatCents, toCents } from "../src/utils/money.ts";

test("toCents convertit sans erreur d'arrondi", () => {
  assert.equal(toCents("10.00"), 1000);
  assert.equal(toCents("0.1"), 10);
  assert.equal(toCents(15.5), 1550);
  assert.equal(toCents("-0.40"), -40);
});

test("toCents refuse un montant mal formé", () => {
  assert.throws(() => toCents("10,5"));
  assert.throws(() => toCents("1.234"));
});

test("formatCents affiche en euros au format français", () => {
  assert.equal(formatCents(123450).replace(/\s/g, " "), "1 234,50 €");
  assert.throws(() => formatCents(10.5));
});
