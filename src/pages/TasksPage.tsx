import { useMemo, useState, type FormEvent } from "react";
import type { AppState, Priority, Task } from "../types";
import { dateBR, isOverdue, today, uid } from "../utils";
import Modal from "../components/Modal";

type Filter = "all" | "open" | "done";
type Sort = "due" | "priority" | "created";

const prioOrder: Record<Priority, number> = { alta: 0, media: 1, baixa: 2 };

const emptyForm = (): Omit<Task, "id" | "createdAt"> => ({
  title: "",
  done: false,
  dueDate: today(),
  priority: "media",
  notes: "",
});

export default function TasksPage({
  state,
  onSave,
  onDelete,
  onToggle,
}: {
  state: AppState;
  onSave: (t: Task) => void;
  onDelete: (id: string) => void;
  onToggle: (id: string) => void;
}) {
  const [filter, setFilter] = useState<Filter>("open");
  const [sort, setSort] = useState<Sort>("due");
  const [q, setQ] = useState("");
  const [editing, setEditing] = useState<Task | null>(null);
  const [creating, setCreating] = useState(false);

  const list = useMemo(() => {
    return state.tasks
      .filter((t) => (filter === "all" ? true : filter === "open" ? !t.done : t.done))
      .filter((t) => !q.trim() || `${t.title} ${t.notes || ""}`.toLowerCase().includes(q.toLowerCase()))
      .sort((a, b) => {
        if (sort === "priority") return prioOrder[a.priority] - prioOrder[b.priority] || (a.dueDate || "9999").localeCompare(b.dueDate || "9999");
        if (sort === "created") return b.createdAt.localeCompare(a.createdAt);
        // due: undone first by due date
        if (a.done !== b.done) return a.done ? 1 : -1;
        return (a.dueDate || "9999").localeCompare(b.dueDate || "9999");
      });
  }, [state.tasks, filter, sort, q]);

  const openNew = () => { setEditing({ id: "", createdAt: "", ...emptyForm() }); setCreating(true); };
  const openEdit = (t: Task) => { setEditing({ ...t }); setCreating(false); };
  const close = () => setEditing(null);

  const save = (e: FormEvent) => {
    e.preventDefault();
    if (!editing || !editing.title.trim()) return;
    onSave({ ...editing, id: editing.id || uid(), createdAt: editing.createdAt || new Date().toISOString(), title: editing.title.trim(), notes: editing.notes?.trim() || "" });
    close();
  };

  const overdueCount = state.tasks.filter((t) => isOverdue(t.dueDate, t.done)).length;
  const openCount = state.tasks.filter((t) => !t.done).length;

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <p className="eyebrow">Tarefas</p>
          <h1>Suas tarefas do dia a dia</h1>
          <p className="muted">{openCount} pendente{openCount === 1 ? "" : "s"}{overdueCount ? ` · ${overdueCount} atrasada${overdueCount === 1 ? "" : "s"}` : ""}.</p>
        </div>
        <button className="btn primary" onClick={openNew}>+ Nova tarefa</button>
      </div>

      <div className="filters panel">
        <div className="segmented" role="radiogroup" aria-label="Filtro">
          {([["open", "Pendentes"], ["done", "Concluídas"], ["all", "Todas"]] as const).map(([id, label]) => (
            <button key={id} role="radio" aria-checked={filter === id} className={"seg" + (filter === id ? " active" : "")} onClick={() => setFilter(id)}>{label}</button>
          ))}
        </div>
        <input className="input search" placeholder="Buscar tarefa..." value={q} onChange={(e) => setQ(e.target.value)} />
        <select className="input sort-select" value={sort} onChange={(e) => setSort(e.target.value as Sort)} aria-label="Ordenar por">
          <option value="due">Ordenar: vencimento</option>
          <option value="priority">Ordenar: prioridade</option>
          <option value="created">Ordenar: recentes</option>
        </select>
      </div>

      <section className="panel">
        {list.length === 0 ? (
          <p className="empty">Nenhuma tarefa aqui. Que tal criar uma?</p>
        ) : (
          <ul className="task-list">
            {list.map((t) => {
              const overdue = isOverdue(t.dueDate, t.done);
              return (
                <li key={t.id} className={"task-item" + (t.done ? " done" : "") + (overdue ? " overdue" : "")}>
                  <label className="check">
                    <input type="checkbox" checked={t.done} onChange={() => onToggle(t.id)} aria-label={`Marcar "${t.title}" como ${t.done ? "pendente" : "concluída"}`} />
                    <span className="check-ui" aria-hidden />
                  </label>
                  <div className="task-body">
                    <span className="task-title">{t.title}</span>
                    <span className="muted small">
                      {t.dueDate ? `Vence: ${dateBR(t.dueDate)}` : "Sem data"}
                      {overdue ? " · atrasada" : ""}
                      {t.notes ? ` · ${t.notes}` : ""}
                    </span>
                  </div>
                  <span className={`pill priority-${t.priority}`}>{t.priority}</span>
                  <div className="row-actions">
                    <button className="icon-btn sm" aria-label="Editar" onClick={() => openEdit(t)}>✎</button>
                    <button className="icon-btn sm danger" aria-label="Excluir" onClick={() => { if (confirm("Excluir esta tarefa?")) onDelete(t.id); }}>🗑</button>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      {editing && (
        <Modal title={creating ? "Nova tarefa" : "Editar tarefa"} onClose={close}>
          <form className="form" onSubmit={save}>
            <div className="field">
              <label htmlFor="task-title">Título</label>
              <input id="task-title" className="input" required value={editing.title} onChange={(e) => setEditing({ ...editing, title: e.target.value })} placeholder="Ex.: Pagar conta de luz" />
            </div>
            <div className="form-row">
              <div className="field">
                <label htmlFor="task-due">Vencimento</label>
                <input id="task-due" className="input" type="date" value={editing.dueDate} onChange={(e) => setEditing({ ...editing, dueDate: e.target.value })} />
              </div>
              <div className="field">
                <label htmlFor="task-prio">Prioridade</label>
                <select id="task-prio" className="input" value={editing.priority} onChange={(e) => setEditing({ ...editing, priority: e.target.value as Priority })}>
                  <option value="alta">Alta</option>
                  <option value="media">Média</option>
                  <option value="baixa">Baixa</option>
                </select>
              </div>
            </div>
            <div className="field">
              <label htmlFor="task-notes">Observações (opcional)</label>
              <input id="task-notes" className="input" value={editing.notes || ""} onChange={(e) => setEditing({ ...editing, notes: e.target.value })} placeholder="Detalhes..." />
            </div>
            <label className="check-row">
              <input type="checkbox" checked={editing.done} onChange={(e) => setEditing({ ...editing, done: e.target.checked })} />
              <span>Marcar como concluída</span>
            </label>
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
