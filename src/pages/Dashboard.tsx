import type { AppState, Tab } from "../types";
import { balanceAll, categoryById, clampMonth, dateBR, isOverdue, money, monthLabel, monthTransactions, sum } from "../utils";

export default function Dashboard({
  state,
  month,
  setMonth,
  onGo,
  onToggleTask,
}: {
  state: AppState;
  month: string;
  setMonth: (m: string) => void;
  onGo: (t: Tab) => void;
  onToggleTask: (id: string) => void;
}) {
  const txs = monthTransactions(state, month);
  const income = sum(txs.filter((t) => t.type === "income" && t.status === "paid").map((t) => t.amount));
  const expense = sum(txs.filter((t) => t.type === "expense" && t.status === "paid").map((t) => t.amount));
  const pending = sum(txs.filter((t) => t.type === "expense" && t.status === "pending").map((t) => t.amount));
  const balance = balanceAll(state);
  const monthBalance = income - expense;

  const byCat = state.categories
    .filter((c) => c.type === "expense" || c.type === "both")
    .map((c) => ({
      cat: c,
      total: sum(txs.filter((t) => t.type === "expense" && t.categoryId === c.id).map((t) => t.amount)),
    }))
    .filter((x) => x.total > 0)
    .sort((a, b) => b.total - a.total)
    .slice(0, 6);
  const maxCat = Math.max(1, ...byCat.map((x) => x.total));

  const recent = [...txs].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 5);
  const upcomingTasks = state.tasks
    .filter((t) => !t.done)
    .sort((a, b) => (a.dueDate || "9999").localeCompare(b.dueDate || "9999"))
    .slice(0, 5);

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <p className="eyebrow">Visão geral</p>
          <h1>Seu resumo financeiro</h1>
          <p className="muted">Acompanhe saldo, gastos e tarefas em um só lugar.</p>
        </div>
        <div className="month-picker">
          <button className="icon-btn" aria-label="Mês anterior" onClick={() => setMonth(clampMonth(month, -1))}>‹</button>
          <span className="month-label">{monthLabel(month)}</span>
          <button className="icon-btn" aria-label="Próximo mês" onClick={() => setMonth(clampMonth(month, 1))}>›</button>
        </div>
      </div>

      <div className="cards-grid">
        <div className="stat-card accent">
          <span className="stat-label">Saldo atual (pago)</span>
          <span className="stat-value">{money(balance)}</span>
          <span className="stat-note">Todas as contas pagas</span>
        </div>
        <div className="stat-card">
          <span className="stat-label">Receitas do mês</span>
          <span className="stat-value income">{money(income)}</span>
          <span className="stat-note">Entradas pagas</span>
        </div>
        <div className="stat-card">
          <span className="stat-label">Despesas do mês</span>
          <span className="stat-value expense">{money(expense)}</span>
          <span className="stat-note">Saídas pagas</span>
        </div>
        <div className="stat-card">
          <span className="stat-label">A pagar</span>
          <span className="stat-value warn">{money(pending)}</span>
          <span className="stat-note">Pendentes no mês</span>
        </div>
      </div>

      <div className="panel balance-strip">
        <div>
          <span className="muted">Balanço do mês</span>
          <strong className={monthBalance >= 0 ? "income" : "expense"} style={{ fontSize: 22, display: "block" }}>{money(monthBalance)}</strong>
        </div>
        <div className="strip-bar" aria-hidden>
          <div className="strip-income" style={{ flex: income || 1 }} />
          <div className="strip-expense" style={{ flex: expense || 0.0001 }} />
        </div>
        <div className="strip-legend">
          <span><i className="dot dot-income" /> Receitas</span>
          <span><i className="dot dot-expense" /> Despesas</span>
        </div>
      </div>

      <div className="two-col">
        <section className="panel">
          <div className="panel-head">
            <h2>Gastos por categoria</h2>
            <button className="btn ghost sm" onClick={() => onGo("transactions")}>Ver tudo</button>
          </div>
          {byCat.length === 0 ? (
            <p className="empty">Nenhuma despesa neste mês.</p>
          ) : (
            <ul className="cat-bars">
              {byCat.map(({ cat, total }) => (
                <li key={cat.id} className="cat-bar-row">
                  <div className="cat-bar-label">
                    <span>{cat.icon} {cat.name}</span>
                    <span className="muted">{money(total)}</span>
                  </div>
                  <div className="bar-track">
                    <div className="bar-fill" style={{ width: `${(total / maxCat) * 100}%`, background: cat.color }} />
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="panel">
          <div className="panel-head">
            <h2>Próximas tarefas</h2>
            <button className="btn ghost sm" onClick={() => onGo("tasks")}>Ver tudo</button>
          </div>
          {upcomingTasks.length === 0 ? (
            <p className="empty">Nenhuma tarefa pendente. Bom trabalho!</p>
          ) : (
            <ul className="task-list compact">
              {upcomingTasks.map((t) => (
                <li key={t.id} className={"task-item" + (isOverdue(t.dueDate, t.done) ? " overdue" : "")}>
                  <label className="check">
                    <input type="checkbox" checked={t.done} onChange={() => onToggleTask(t.id)} />
                    <span className="check-ui" aria-hidden />
                  </label>
                  <div className="task-body">
                    <span className="task-title">{t.title}</span>
                    <span className="muted small">
                      {t.dueDate ? dateBR(t.dueDate) : "Sem data"}
                      {isOverdue(t.dueDate, t.done) ? " · atrasada" : ""}
                    </span>
                  </div>
                  <span className={`pill priority-${t.priority}`}>{t.priority}</span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      <section className="panel">
        <div className="panel-head">
          <h2>Movimentações recentes</h2>
          <button className="btn ghost sm" onClick={() => onGo("transactions")}>Ver tudo</button>
        </div>
        {recent.length === 0 ? (
          <p className="empty">Nenhuma movimentação neste mês.</p>
        ) : (
          <div className="tx-list">
            {recent.map((t) => {
              const cat = categoryById(state.categories, t.categoryId);
              return (
                <div key={t.id} className="tx-row">
                  <div className="tx-icon" style={{ background: (cat?.color || "#888") + "22", color: cat?.color || "#888" }} aria-hidden>{cat?.icon || "•"}</div>
                  <div className="tx-body">
                    <span className="tx-title">{t.description}</span>
                    <span className="muted small">{cat?.name || "Sem categoria"} · {dateBR(t.date)}</span>
                  </div>
                  <div className="tx-right">
                    <span className={t.type === "income" ? "amount income" : "amount expense"}>
                      {t.type === "income" ? "+" : "-"} {money(t.amount)}
                    </span>
                    <span className={"pill " + (t.status === "paid" ? "status-paid" : "status-pending")}>
                      {t.status === "paid" ? "pago" : "pendente"}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
