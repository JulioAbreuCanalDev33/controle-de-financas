import type { Tab } from "../types";

const items: { id: Tab; label: string; icon: string }[] = [
  { id: "dashboard", label: "Início", icon: "◔" },
  { id: "transactions", label: "Movimentos", icon: "⇄" },
  { id: "tasks", label: "Tarefas", icon: "✓" },
  { id: "budgets", label: "Orçamentos", icon: "◑" },
  { id: "settings", label: "Ajustes", icon: "⚙" },
];

export default function BottomNav({ tab, onChange }: { tab: Tab; onChange: (t: Tab) => void }) {
  return (
    <nav className="bottom-nav" aria-label="Navegação principal">
      {items.map((it) => (
        <button
          key={it.id}
          className={"nav-item" + (tab === it.id ? " active" : "")}
          onClick={() => onChange(it.id)}
          aria-current={tab === it.id ? "page" : undefined}
        >
          <span className="nav-icon" aria-hidden>{it.icon}</span>
          <span className="nav-label">{it.label}</span>
        </button>
      ))}
    </nav>
  );
}
