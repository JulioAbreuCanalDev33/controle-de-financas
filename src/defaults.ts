import type { AppState, Category } from "./types";
import { today, uid, currentMonth } from "./utils";

export const DEFAULT_CATEGORIES: Category[] = [
  { id: "cat-salario", name: "Salário", color: "#2f9e6f", icon: "💼", type: "income" },
  { id: "cat-freela", name: "Freelance", color: "#4c8bf5", icon: "💻", type: "income" },
  { id: "cat-invest", name: "Investimentos", color: "#8b6be8", icon: "📈", type: "income" },
  { id: "cat-outros-rec", name: "Outras receitas", color: "#3bb3a9", icon: "➕", type: "income" },
  { id: "cat-alimentacao", name: "Alimentação", color: "#f08a24", icon: "🍽️", type: "expense" },
  { id: "cat-moradia", name: "Moradia", color: "#7a8a99", icon: "🏠", type: "expense" },
  { id: "cat-transporte", name: "Transporte", color: "#3b82c4", icon: "🚗", type: "expense" },
  { id: "cat-saude", name: "Saúde", color: "#e05a6a", icon: "🩺", type: "expense" },
  { id: "cat-educacao", name: "Educação", color: "#6a7de8", icon: "📚", type: "expense" },
  { id: "cat-lazer", name: "Lazer", color: "#e0a23a", icon: "🎮", type: "expense" },
  { id: "cat-contas", name: "Contas", color: "#9a7b5a", icon: "🧾", type: "expense" },
  { id: "cat-compras", name: "Compras", color: "#d16ba5", icon: "🛍️", type: "expense" },
  { id: "cat-outros-desp", name: "Outras despesas", color: "#8a8f98", icon: "📦", type: "expense" },
];

function isoDaysAgo(n: number): string {
  const d = new Date();
  d.setDate(d.getDate() - n);
  return d.toISOString().slice(0, 10);
}
function isoDaysFromNow(n: number): string {
  const d = new Date();
  d.setDate(d.getDate() + n);
  return d.toISOString().slice(0, 10);
}

export function makeDemoState(): AppState {
  const m = currentMonth();
  return {
    theme: "light",
    categories: DEFAULT_CATEGORIES,
    budgets: [
      { id: uid(), categoryId: "cat-alimentacao", month: m, limit: 900 },
      { id: uid(), categoryId: "cat-transporte", month: m, limit: 450 },
      { id: uid(), categoryId: "cat-lazer", month: m, limit: 300 },
      { id: uid(), categoryId: "cat-contas", month: m, limit: 800 },
    ],
    transactions: [
      { id: uid(), description: "Salário", amount: 4500, type: "income", categoryId: "cat-salario", date: isoDaysAgo(10), status: "paid", method: "Transferência", createdAt: new Date().toISOString() },
      { id: uid(), description: "Freela design", amount: 850, type: "income", categoryId: "cat-freela", date: isoDaysAgo(5), status: "paid", method: "PIX", createdAt: new Date().toISOString() },
      { id: uid(), description: "Supermercado", amount: 386.4, type: "expense", categoryId: "cat-alimentacao", date: isoDaysAgo(2), status: "paid", method: "Débito", createdAt: new Date().toISOString() },
      { id: uid(), description: "Aluguel", amount: 1400, type: "expense", categoryId: "cat-moradia", date: isoDaysAgo(12), status: "paid", method: "PIX", createdAt: new Date().toISOString() },
      { id: uid(), description: "Internet", amount: 119.9, type: "expense", categoryId: "cat-contas", date: isoDaysAgo(8), status: "paid", method: "Boleto", createdAt: new Date().toISOString() },
      { id: uid(), description: "Combustível", amount: 220, type: "expense", categoryId: "cat-transporte", date: isoDaysAgo(3), status: "paid", method: "Crédito", createdAt: new Date().toISOString() },
      { id: uid(), description: "Cinema", amount: 78, type: "expense", categoryId: "cat-lazer", date: isoDaysAgo(1), status: "paid", method: "PIX", createdAt: new Date().toISOString() },
      { id: uid(), description: "Farmácia", amount: 64.5, type: "expense", categoryId: "cat-saude", date: isoDaysAgo(4), status: "paid", method: "Débito", createdAt: new Date().toISOString() },
      { id: uid(), description: "Conta de luz", amount: 185, type: "expense", categoryId: "cat-contas", date: isoDaysFromNow(5), status: "pending", method: "Boleto", createdAt: new Date().toISOString() },
      { id: uid(), description: "Academia", amount: 99.9, type: "expense", categoryId: "cat-saude", date: isoDaysFromNow(2), status: "pending", method: "Crédito", createdAt: new Date().toISOString() },
    ],
    tasks: [
      { id: uid(), title: "Pagar conta de luz", done: false, dueDate: isoDaysFromNow(5), priority: "alta", createdAt: new Date().toISOString() },
      { id: uid(), title: "Revisar gastos do cartão", done: false, dueDate: isoDaysFromNow(1), priority: "media", createdAt: new Date().toISOString() },
      { id: uid(), title: "Separar valor da reserva", done: true, dueDate: isoDaysAgo(1), priority: "alta", createdAt: new Date().toISOString() },
      { id: uid(), title: "Pesquisar preço do seguro", done: false, dueDate: isoDaysFromNow(10), priority: "baixa", createdAt: new Date().toISOString() },
    ],
  };
}

export function makeEmptyState(): AppState {
  return {
    theme: "light",
    categories: DEFAULT_CATEGORIES,
    budgets: [],
    transactions: [],
    tasks: [],
  };
}
