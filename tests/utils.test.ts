import test from "node:test";
import assert from "node:assert/strict";
import { parseAmount, money, monthOf, clampMonth, isOverdue, sum, transactionsToCsv, escapeCsv } from "../src/utils.ts";
import type { Transaction, Category } from "../src/types.ts";

test("parseAmount handles pt-BR formats", () => {
  assert.equal(parseAmount("1.234,56"), 1234.56);
  assert.equal(parseAmount("1234,56"), 1234.56);
  assert.equal(parseAmount("1234.56"), 1234.56);
  assert.equal(parseAmount("R$ 99,90"), 99.9);
  assert.equal(parseAmount("0"), 0);
  assert.equal(Number.isNaN(parseAmount("")), true);
  assert.equal(Number.isNaN(parseAmount("abc")), true);
});

test("money formats BRL", () => {
  const v = money(1234.5);
  assert.ok(v.includes("1.234,50"));
  assert.ok(v.includes("R$"));
});

test("month helpers", () => {
  assert.equal(monthOf("2026-12-15"), "2026-12");
  assert.equal(clampMonth("2026-01", -1), "2025-12");
  assert.equal(clampMonth("2026-12", 1), "2027-01");
});

test("isOverdue", () => {
  assert.equal(isOverdue("2000-01-01", false), true);
  assert.equal(isOverdue("2999-01-01", false), false);
  assert.equal(isOverdue("2000-01-01", true), false);
  assert.equal(isOverdue("", false), false);
});

test("sum", () => {
  assert.equal(sum([1, 2, 3.5]), 6.5);
  assert.equal(sum([]), 0);
});

test("csv export", () => {
  const cats: Category[] = [{ id: "c1", name: "Comida", color: "#000", icon: "x", type: "expense" }];
  const txs: Transaction[] = [
    { id: "t1", description: "Pizza, grande", amount: 50, type: "expense", categoryId: "c1", date: "2026-12-01", status: "paid", method: "PIX", notes: "nota \"ok\"", createdAt: "" },
  ];
  const csv = transactionsToCsv(txs, cats);
  const lines = csv.split("\n");
  assert.equal(lines[0], "data,descricao,tipo,categoria,valor,status,metodo,notas");
  assert.ok(lines[1].includes("\"Pizza, grande\""));
  assert.ok(lines[1].includes("Comida"));
  assert.ok(lines[1].includes("50.00"));
});

test("escapeCsv", () => {
  assert.equal(escapeCsv("simples"), "simples");
  assert.equal(escapeCsv("a,b"), '"a,b"');
  assert.equal(escapeCsv('a"b'), '"a""b"');
});
