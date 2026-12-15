import { useMemo, useState, type FormEvent } from "react";
import type { AppState, Transaction, TxStatus, TxType } from "../types";
import { categoryById, clampMonth, dateBR, money, monthLabel, monthTransactions, parseAmount, today, uid } from "../utils";
import Modal from "../components/Modal";

const METHODS = ["PIX", "Dinheiro", "Débito", "Crédito", "Boleto", "Transferência", "Outro"];

type Filter = "all" | "income" | "expense";

const emptyForm = (): Omit<Transaction, "id" | "createdAt"> => ({
  description: "",
  amount: 0,
  type: "expense",
  categoryId: "cat-alimentacao",
  date: today(),
  status: "paid",
  method: "PIX",
  notes: "",
});

export default function TransactionsPage({
  state,
  month,
  setMonth,
  onSave,
  onDelete,
}: {
  state: AppState;
  month: string;
  setMonth: (m: string) => void;
  onSave: (t: Transaction) => void;
  onDelete: (id: string) => void;
}) {
  const [filter, setFilter] = useState<Filter>("all");
  const [q, setQ] = useState("");
  const [editing, setEditing] = useState<Transaction | null>(null);
  const [creating, setCreating] = useState(false);

  const list = useMemo(() => {
    return monthTransactions(state, month)
      .filter((t) => (filter === "all" ? true : t.type === filter))
      .filter((t) => {
        if (!q.trim()) return true;
        const cat = categoryById(state.categories, t.categoryId)?.name || "";
        return `${t.description} ${cat} ${t.method} ${t.notes || ""}`.toLowerCase().includes(q.toLowerCase());
      })
      .sort((a, b) => b.date.localeCompare(a.date) || b.createdAt.localeCompare(a.createdAt));
  }, [state, month, filter, q]);

  const totalIn = list.filter((t) => t.type === "income").reduce((a, t) => a + t.amount, 0);
  const totalOut = list.filter((t) => t.type === "expense").reduce((a, t) => a + t.amount, 0);

  const openNew = () => {
    setEditing({ id: "", createdAt: "", ...emptyForm() });
    setCreating(true);
  };
  const openEdit = (t: Transaction) => {
    setEditing({ ...t });
    setCreating(false);
  };
  const close = () => setEditing(null);

  const save = (e: FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    const amount = typeof editing.amount === "number" ? editing.amount : parseAmount(String(editing.amount));
    if (!editing.description.trim() || !Number.isFinite(amount) || amount <= 0 || !editing.date) return;
    onSave({
      ...editing,
      id: editing.id || uid(),
      createdAt: editing.createdAt || new Date().toISOString(),
      amount,
      description: editing.description.trim(),
      notes: editing.notes?.trim() || "",
    });
    close();
  };

  const categoriesFor = (type: TxType) => state.categories.filter((c) => c.type === type || c.type === "both");

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <p className="eyebrow">Movimentações</p>
          <h1>Entradas e saídas</h1>
          <p className="muted">Registre receitas e despesas do seu dia a dia.</p>
        </div>
        <div className="head-actions">
          <div className="month-picker">
            <button className="icon-btn" aria-label="Mês anterior" onClick={() => setMonth(clampMonth(month, -1))}>‹</button>
            <span className="month-label">{monthLabel(month)}</span>
            <button className="icon-btn" aria-label="Próximo mês" onClick={() => setMonth(clampMonth(month, 1))}>›</button>
          </div>
          <button className="btn primary" onClick={openNew}>+ Nova movimentação</button>
        </div>
      </div>

      <div className="filters panel">
        <div className="segmented" role="radiogroup" aria-label="Filtro de tipo">
          {([
            ["all", "Todas"],
            ["income", "Receitas"],
            ["expense", "Despesas"],
          ] as const).map(([id, label]) => (
            <button key={id} role="radio" aria-checked={filter === id} className={"seg" + (filter === id ? " active" : "")} onClick={() => setFilter(id)}>{label}</button>
          ))}
        </div>
        <input className="input search" placeholder="Buscar por descrição, categoria..." value={q} onChange={(e) => setQ(e.target.value)} />
        <div className="filter-totals">
          <span className="income">+ {money(totalIn)}</span>
          <span className="expense">- {money(totalOut)}</span>
        </div>
      </div>

      <section className="panel">
        {list.length === 0 ? (
          <p className="empty">Nenhuma movimentação encontrada para este mês.</p>
        ) : (
          <div className="tx-list">
            {list.map((t) => {
              const cat = categoryById(state.categories, t.categoryId);
              return (
                <div key={t.id} className="tx-row">
                  <div className="tx-icon" style={{ background: (cat?.color || "#888") + "22", color: cat?.color || "#888" }} aria-hidden>{cat?.icon || "•"}</div>
                  <div className="tx-body">
                    <span className="tx-title">{t.description}</span>
                    <span className="muted small">{cat?.name || "Sem categoria"} · {dateBR(t.date)} · {t.method}</span>
                  </div>
                  <div className="tx-right">
                    <span className={t.type === "income" ? "amount income" : "amount expense"}>
                      {t.type === "income" ? "+" : "-"} {money(t.amount)}
                    </span>
                    <span className={"pill " + (t.status === "paid" ? "status-paid" : "status-pending")}>
                      {t.status === "paid" ? "pago" : "pendente"}
                    </span>
                  </div>
                  <div className="row-actions">
                    <button className="icon-btn sm" aria-label="Editar" onClick={() => openEdit(t)}>✎</button>
                    <button className="icon-btn sm danger" aria-label="Excluir" onClick={() => { if (confirm("Excluir esta movimentação?")) onDelete(t.id); }}>🗑</button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {editing && (
        <Modal title={creating ? "Nova movimentação" : "Editar movimentação"} onClose={close}>
          <form className="form" onSubmit={save}>
            <div className="field">
              <label>Tipo</label>
              <div className="segmented">
                {(["expense", "income"] as const).map((tp) => (
                  <button type="button" key={tp} className={"seg" + (editing.type === tp ? " active" : "")}
                    onClick={() => {
                      const cats = categoriesFor(tp);
                      setEditing({ ...editing, type: tp, categoryId: cats.some((c) => c.id === editing.categoryId) ? editing.categoryId : (cats[0]?.id || "") });
                    }}>
                    {tp === "income" ? "Receita" : "Despesa"}
                  </button>
                ))}
              </div>
            </div>
            <div className="field">
              <label htmlFor="tx-desc">Descrição</label>
              <input id="tx-desc" className="input" required value={editing.description} onChange={(e) => setEditing({ ...editing, description: e.target.value })} placeholder="Ex.: Supermercado" />
            </div>
            <div className="form-row">
              <div className="field">
                <label htmlFor="tx-amount">Valor (R$)</label>
                <input id="tx-amount" className="input" required inputMode="decimal" placeholder="0,00"
                  value={String(editing.amount === 0 ? "" : editing.amount).replace(".", ",")}
                  onChange={(e) => setEditing({ ...editing, amount: (parseAmount(e.target.value) || 0) as number })} />
              </div>
              <div className="field">
                <label htmlFor="tx-date">Data</label>
                <input id="tx-date" className="input" type="date" required value={editing.date} onChange={(e) => setEditing({ ...editing, date: e.target.value })} />
              </div>
            </div>
            <div className="form-row">
              <div className="field">
                <label htmlFor="tx-cat">Categoria</label>
                <select id="tx-cat" className="input" value={editing.categoryId} onChange={(e) => setEditing({ ...editing, categoryId: e.target.value })}>
                  {categoriesFor(editing.type).map((c) => <option key={c.id} value={c.id}>{c.icon} {c.name}</option>)}
                </select>
              </div>
              <div className="field">
                <label htmlFor="tx-method">Forma de pagamento</label>
                <select id="tx-method" className="input" value={editing.method} onChange={(e) => setEditing({ ...editing, method: e.target.value })}>
                  {METHODS.map((m) => <option key={m} value={m}>{m}</option>)}
                </select>
              </div>
            </div>
            <div className="field">
              <label>Status</label>
              <div className="segmented">
                {([["paid", "Pago"], ["pending", "Pendente"]] as [TxStatus, string][]).map(([v, label]) => (
                  <button type="button" key={v} className={"seg" + (editing.status === v ? " active" : "")} onClick={() => setEditing({ ...editing, status: v })}>{label}</button>
                ))}
              </div>
            </div>
            <div className="field">
              <label htmlFor="tx-notes">Observações (opcional)</label>
              <input id="tx-notes" className="input" value={editing.notes || ""} onChange={(e) => setEditing({ ...editing, notes: e.target.value })} placeholder="Detalhes..." />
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
