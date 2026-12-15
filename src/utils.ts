import type { AppState, Category, Transaction } from "./types";

export function uid(): string {
  return Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);
}

export function today(): string {
  return new Date().toISOString().slice(0, 10);
}

export function monthOf(date: string): string {
  return date.slice(0, 7);
}

export function currentMonth(): string {
  return today().slice(0, 7);
}

export function money(v: number): string {
  return v.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

export function dateBR(iso: string): string {
  if (!iso) return "—";
  const [y, m, d] = iso.split("-");
  if (!y || !m || !d) return iso;
  return `${d}/${m}/${y}`;
}

export function monthLabel(ym: string): string {
  const [y, m] = ym.split("-").map(Number);
  const d = new Date(y, (m || 1) - 1, 1);
  return d.toLocaleDateString("pt-BR", { month: "long", year: "numeric" });
}

export function clampMonth(ym: string, delta: number): string {
  const [y, m] = ym.split("-").map(Number);
  const d = new Date(y, (m || 1) - 1 + delta, 1);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
}

export function isOverdue(date: string, doneOrPaid?: boolean): boolean {
  if (!date || doneOrPaid) return false;
  return date < today();
}

export function sum(nums: number[]): number {
  return nums.reduce((a, b) => a + b, 0);
}

export function categoryById(categories: Category[], id: string): Category | undefined {
  return categories.find((c) => c.id === id);
}

export function txSigned(t: Transaction): number {
  return t.type === "income" ? t.amount : -t.amount;
}

export function monthTransactions(state: AppState, month: string): Transaction[] {
  return state.transactions.filter((t) => monthOf(t.date) === month);
}

export function balanceAll(state: AppState): number {
  return sum(state.transactions.filter((t) => t.status === "paid").map(txSigned));
}

export function downloadJson(filename: string, data: unknown) {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export function parseAmount(raw: string): number {
  // accepts "1.234,56" or "1234.56" or "1234,56"
  const cleaned = raw.replace(/\s/g, "").replace(/R\$/g, "");
  if (!cleaned) return NaN;
  const hasComma = cleaned.includes(",");
  const hasDot = cleaned.includes(".");
  let normalized = cleaned;
  if (hasComma && hasDot) {
    // assume dot thousand, comma decimal
    normalized = cleaned.replace(/\./g, "").replace(",", ".");
  } else if (hasComma) {
    normalized = cleaned.replace(",", ".");
  }
  const n = Number(normalized);
  return Number.isFinite(n) ? Math.round(n * 100) / 100 : NaN;
}

export function escapeCsv(v: string | number): string {
  const s = String(v ?? "");
  if (/[",\n]/.test(s)) return `"${s.replace(/"/g, '""')}"`;
  return s;
}

export function transactionsToCsv(transactions: Transaction[], categories: Category[]): string {
  const header = ["data", "descricao", "tipo", "categoria", "valor", "status", "metodo", "notas"];
  const rows = transactions.map((t) => {
    const cat = categoryById(categories, t.categoryId)?.name || "";
    return [t.date, t.description, t.type, cat, t.amount.toFixed(2), t.status, t.method, t.notes || ""].map(escapeCsv).join(",");
  });
  return [header.join(","), ...rows].join("\n");
}
