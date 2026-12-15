import { useMemo, useState, type FormEvent } from "react";
import type { AppState, Budget } from "../types";
import { categoryById, clampMonth, money, monthLabel, monthTransactions, parseAmount, sum, uid } from "../utils";
import Modal from "../components/Modal";

export default function BudgetsPage({
  state,
  month,
  setMonth,
  onSave,
  onDelete,
}: {
  state: AppState;
  month: string;
  setMonth: (m: string) => void;
  onSave: (b: Budget) => void;
  onDelete: (id: string) => void;
}) {
  const [editing, setEditing] = useState<Budget | null>(null);
  const [creating, setCreating] = useState(false);

  const txs = useMemo(() => monthTransactions(state, month), [state, month]);
  const budgets = state.budgets.filter((b) => b.month === month);

  const rows = budgets.map((b) => {
    const cat = categoryById(state.categories, b.categoryId);
    const spent = sum(txs.filter((t) => t.type === "expense" && t.categoryId === b.categoryId).map((t) => t.amount));
    const pct = b.limit > 0 ? (spent / b.limit) * 100 : 0;
    return { b, cat, spent, pct };
  }).sort((a, b) => b.pct - a.pct);

  const totalLimit = sum(budgets.map((b) => b.limit));
  const totalSpent = sum(rows.map((r) => r.spent));

  const expenseCats = state.categories.filter((c) => c.type === "expense" || c.type === "both");

  const openNew = () => {
    const used = new Set(budgets.map((b) => b.categoryId));
    const first = expenseCats.find((c) => !used.has(c.id)) || expenseCats[0];
    setEditing({ id: "", categoryId: first?.id || "", month, limit: 0 });
    setCreating(true);
  };
  const openEdit = (b: Budget) => { setEditing({ ...b }); setCreating(false); };
  const close = () => setEditing(null);

  const save = (e: FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    const limit = typeof editing.limit === "number" ? editing.limit : parseAmount(String(editing.limit));
    if (!editing.categoryId || !Number.isFinite(limit) || limit <= 0) return;
    // enforce one budget per category/month: reuse existing id if any (and not the same being edited)
    const existing = state.budgets.find((x) => x.categoryId === editing.categoryId && x.month === month && x.id !== editing.id);
    const id = editing.id || existing?.id || uid();
    // if changing category to one that already exists, remove the duplicate
    if (existing && existing.id !== id) onDelete(existing.id);
    onSave({ ...editing, id, month, limit });
    close();
  };

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <p className="eyebrow">Orçamentos</p>
          <h1>Limites por categoria</h1>
          <p className="muted">Defina quanto quer gastar em cada área no mês.</p>
        </div>
        <div className="head-actions">
          <div className="month-picker">
            <button className="icon-btn" aria-label="Mês anterior" onClick={() => setMonth(clampMonth(month, -1))}>‹</button>
            <span className="month-label">{monthLabel(month)}</span>
            <button className="icon-btn" aria-label="Próximo mês" onClick={() => setMonth(clampMonth(month, 1))}>›</button>
          </div>
          <button className="btn primary" onClick={openNew}>+ Novo orçamento</button>
        </div>
      </div>

      <div className="cards-grid two">
        <div className="stat-card">
          <span className="stat-label">Total orçado</span>
          <span className="stat-value">{money(totalLimit)}</span>
          <span className="stat-note">para {monthLabel(month)}</span>
        </div>
        <div className="stat-card">
          <span className="stat-label">Total gasto (categorias orçadas)</span>
          <span className={"stat-value " + (totalSpent > totalLimit && totalLimit > 0 ? "expense" : "")}>{money(totalSpent)}</span>
          <span className="stat-note">{totalLimit > 0 ? `${Math.round((totalSpent / totalLimit) * 100)}% do orçamento` : "Defina um orçamento"}</span>
        </div>
      </div>

      <section className="panel">
        {rows.length === 0 ? (
          <p className="empty">Nenhum orçamento definido para este mês. Crie um para acompanhar seus limites.</p>
        ) : (
          <div className="budget-list">
            {rows.map(({ b, cat, spent, pct }) => {
              const over = spent > b.limit;
              const warn = !over && pct >= 80;
              return (
                <div key={b.id} className="budget-row">
                  <div className="budget-top">
                    <div className="budget-name">
                      <span className="budget-icon" style={{ background: (cat?.color || "#888") + "22", color: cat?.color }} aria-hidden>{cat?.icon || "•"}</span>
                      <div>
                        <strong>{cat?.name || "Categoria"}</strong>
                        <span className="muted small">{money(spent)} de {money(b.limit)}</span>
                      </div>
                    </div>
                    <div className="budget-right">
                      <span className={"pill " + (over ? "status-over" : warn ? "status-warn" : "status-ok")}>
                        {over ? "Estourou" : warn ? "Atenção" : "Dentro"}
                      </span>
                      <div className="row-actions">
                        <button className="icon-btn sm" aria-label="Editar" onClick={() => openEdit(b)}>✎</button>
                        <button className="icon-btn sm danger" aria-label="Excluir" onClick={() => { if (confirm("Excluir este orçamento?")) onDelete(b.id); }}>🗑</button>
                      </div>
                    </div>
                  </div>
                  <div className="bar-track">
                    <div className={"bar-fill " + (over ? "over" : warn ? "warn" : "")} style={{ width: `${Math.min(pct, 100)}%`, background: over ? undefined : cat?.color }} />
                  </div>
                  <div className="budget-meta">
                    <span className="muted small">{Math.round(pct)}% usado</span>
                    <span className="muted small">{over ? `Excedeu ${money(spent - b.limit)}` : `Restam ${money(b.limit - spent)}`}</span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {editing && (
        <Modal title={creating ? "Novo orçamento" : "Editar orçamento"} onClose={close}>
          <form className="form" onSubmit={save}>
            <div className="field">
              <label htmlFor="bud-cat">Categoria</label>
              <select id="bud-cat" className="input" value={editing.categoryId} onChange={(e) => setEditing({ ...editing, categoryId: e.target.value })}>
                {expenseCats.map((c) => <option key={c.id} value={c.id}>{c.icon} {c.name}</option>)}
              </select>
            </div>
            <div className="field">
              <label htmlFor="bud-limit">Limite mensal (R$)</label>
              <input id="bud-limit" className="input" required inputMode="decimal" placeholder="0,00"
                value={String(editing.limit === 0 ? "" : editing.limit).replace(".", ",")}
                onChange={(e) => setEditing({ ...editing, limit: (parseAmount(e.target.value) || 0) as number })} />
              <p className="help">Mês: {monthLabel(month)}</p>
            </div>
            <div className="form-actions">
              <button type="button" className="btn ghost" onClick={close}>Cancelar</button>
              <button type="submit" className="btn primary">Salvar</button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}
