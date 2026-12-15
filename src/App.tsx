import { useMemo, useState } from "react";
import type { AppState, Budget, Tab, Task, Transaction } from "./types";
import { DEFAULT_CATEGORIES, makeDemoState, makeEmptyState } from "./defaults";
import { useLocalStorageState } from "./hooks/useLocalStorageState";
import { useTheme } from "./hooks/useTheme";
import { currentMonth } from "./utils";
import BottomNav from "./components/BottomNav";
import Dashboard from "./pages/Dashboard";
import TransactionsPage from "./pages/TransactionsPage";
import TasksPage from "./pages/TasksPage";
import BudgetsPage from "./pages/BudgetsPage";
import SettingsPage from "./pages/SettingsPage";

const STORAGE_KEY = "controle-financas-v1";

function normalizeState(s: AppState): AppState {
  // ensure categories exist (migration safety)
  const cats = s.categories && s.categories.length ? s.categories : DEFAULT_CATEGORIES;
  return { ...makeEmptyState(), ...s, categories: cats };
}

export default function App() {
  const [state, setState] = useLocalStorageState<AppState>(STORAGE_KEY, () => makeDemoState());
  const safe = useMemo(() => normalizeState(state), [state]);
  const [tab, setTab] = useState<Tab>("dashboard");
  const [month, setMonth] = useState(currentMonth());
  const { toggle } = useTheme(safe.theme, (theme) => setState((p) => ({ ...normalizeState(p), theme })));

  const patch = (fn: (prev: AppState) => AppState) => setState((p) => normalizeState(fn(normalizeState(p))));

  const upsertTransaction = (tx: Transaction) =>
    patch((p) => {
      const exists = p.transactions.some((t) => t.id === tx.id);
      return { ...p, transactions: exists ? p.transactions.map((t) => (t.id === tx.id ? tx : t)) : [tx, ...p.transactions] };
    });
  const deleteTransaction = (id: string) => patch((p) => ({ ...p, transactions: p.transactions.filter((t) => t.id !== id) }));

  const upsertTask = (task: Task) =>
    patch((p) => {
      const exists = p.tasks.some((t) => t.id === task.id);
      return { ...p, tasks: exists ? p.tasks.map((t) => (t.id === task.id ? task : t)) : [task, ...p.tasks] };
    });
  const deleteTask = (id: string) => patch((p) => ({ ...p, tasks: p.tasks.filter((t) => t.id !== id) }));
  const toggleTask = (id: string) => patch((p) => ({ ...p, tasks: p.tasks.map((t) => (t.id === id ? { ...t, done: !t.done } : t)) }));

  const upsertBudget = (b: Budget) =>
    patch((p) => {
      const exists = p.budgets.some((x) => x.id === b.id);
      return { ...p, budgets: exists ? p.budgets.map((x) => (x.id === b.id ? b : x)) : [...p.budgets, b] };
    });
  const deleteBudget = (id: string) => patch((p) => ({ ...p, budgets: p.budgets.filter((b) => b.id !== id) }));

  const replaceAll = (next: AppState) => setState(normalizeState(next));
  const resetDemo = () => setState(makeDemoState());
  const clearAll = () => setState(makeEmptyState());

  return (
    <div className="app">
      <a className="skip" href="#conteudo">Pular para o conteúdo</a>
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-mark" aria-hidden>R$</div>
          <div>
            <div className="brand-name">Controle de Finanças</div>
            <div className="brand-sub">pessoal & tarefas</div>
          </div>
        </div>
        <nav className="side-nav" aria-label="Navegação principal">
          {([
            ["dashboard", "◔", "Visão geral"],
            ["transactions", "⇄", "Movimentações"],
            ["tasks", "✓", "Tarefas"],
            ["budgets", "◑", "Orçamentos"],
            ["settings", "⚙", "Ajustes"],
          ] as const).map(([id, icon, label]) => (
            <button key={id} className={"side-item" + (tab === id ? " active" : "")} onClick={() => setTab(id)} aria-current={tab === id ? "page" : undefined}>
              <span className="side-icon" aria-hidden>{icon}</span>{label}
            </button>
          ))}
        </nav>
        <div className="sidebar-foot">
          <button className="btn ghost full" onClick={toggle} aria-label="Alternar tema">
            {safe.theme === "dark" ? "☀ Tema claro" : "☾ Tema escuro"}
          </button>
          <p className="muted small">Dados salvos neste navegador.</p>
        </div>
      </aside>

      <main id="conteudo" className="main">
        <header className="topbar">
          <div className="topbar-left">
            <div className="brand-inline">
              <span className="brand-mark sm" aria-hidden>R$</span>
              <span className="brand-name">Controle de Finanças</span>
            </div>
            <p className="topbar-sub">Organize seu dinheiro e seu dia.</p>
          </div>
          <button className="btn ghost theme-toggle" onClick={toggle} aria-label="Alternar tema claro/escuro" title="Alternar tema">
            <span aria-hidden>{safe.theme === "dark" ? "☀" : "☾"}</span>
            <span className="hide-mobile">{safe.theme === "dark" ? "Claro" : "Escuro"}</span>
          </button>
        </header>

        <div className="content">
          {tab === "dashboard" && (
            <Dashboard state={safe} month={month} setMonth={setMonth} onGo={setTab} onToggleTask={toggleTask} />
          )}
          {tab === "transactions" && (
            <TransactionsPage state={safe} month={month} setMonth={setMonth} onSave={upsertTransaction} onDelete={deleteTransaction} />
          )}
          {tab === "tasks" && (
            <TasksPage state={safe} onSave={upsertTask} onDelete={deleteTask} onToggle={toggleTask} />
          )}
          {tab === "budgets" && (
            <BudgetsPage state={safe} month={month} setMonth={setMonth} onSave={upsertBudget} onDelete={deleteBudget} />
          )}
          {tab === "settings" && (
            <SettingsPage state={safe} onReplace={replaceAll} onResetDemo={resetDemo} onClear={clearAll} />
          )}
        </div>
      </main>

      <BottomNav tab={tab} onChange={setTab} />
    </div>
  );
}
