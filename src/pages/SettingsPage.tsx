import { useRef, useState } from "react";
import type { AppState } from "../types";
import { downloadJson, transactionsToCsv } from "../utils";

export default function SettingsPage({
  state,
  onReplace,
  onResetDemo,
  onClear,
}: {
  state: AppState;
  onReplace: (s: AppState) => void;
  onResetDemo: () => void;
  onClear: () => void;
}) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [msg, setMsg] = useState<{ kind: "ok" | "err"; text: string } | null>(null);

  const exportJson = () => {
    downloadJson(`controle-financas-backup-${new Date().toISOString().slice(0, 10)}.json`, state);
    setMsg({ kind: "ok", text: "Backup exportado com sucesso." });
  };

  const exportCsv = () => {
    const csv = transactionsToCsv(state.transactions, state.categories);
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `movimentacoes-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    setMsg({ kind: "ok", text: "CSV exportado com sucesso." });
  };

  const importJson = async (file: File) => {
    try {
      const text = await file.text();
      const data = JSON.parse(text) as unknown;
      if (!isValidState(data)) {
        setMsg({ kind: "err", text: "Arquivo inválido. Use um backup exportado pelo app." });
        return;
      }
      onReplace(data);
      setMsg({ kind: "ok", text: "Dados importados com sucesso." });
    } catch {
      setMsg({ kind: "err", text: "Não foi possível ler o arquivo." });
    } finally {
      if (fileRef.current) fileRef.current.value = "";
    }
  };

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <p className="eyebrow">Ajustes</p>
          <h1>Configurações</h1>
          <p className="muted">Gerencie seus dados e preferências.</p>
        </div>
      </div>

      {msg && <div className={"notice " + msg.kind} role="status">{msg.text}</div>}

      <section className="panel">
        <div className="panel-head">
          <h2>Dados</h2>
        </div>
        <p className="muted" style={{ marginTop: 0 }}>Seus dados ficam salvos neste navegador (localStorage). Você pode exportar um backup a qualquer momento.</p>
        <div className="settings-actions">
          <button className="btn" onClick={exportJson}>Exportar backup (JSON)</button>
          <button className="btn" onClick={exportCsv}>Exportar movimentações (CSV)</button>
          <label className="btn ghost file-btn">
            Importar backup (JSON)
            <input ref={fileRef} type="file" accept="application/json,.json" hidden onChange={(e) => { const f = e.target.files?.[0]; if (f) importJson(f); }} />
          </label>
        </div>
      </section>

      <section className="panel">
        <div className="panel-head">
          <h2>Sobre o app</h2>
        </div>
        <div className="about-grid">
          <div className="about-item"><span className="muted">Nome</span><strong>Controle de Finanças</strong></div>
          <div className="about-item"><span className="muted">Versão</span><strong>1.0.0</strong></div>
          <div className="about-item"><span className="muted">Armazenamento</span><strong>Local (navegador) + Supabase opcional</strong></div>
          <div className="about-item"><span className="muted">Moeda</span><strong>Real (BRL)</strong></div>
        </div>
      </section>

      <section className="panel">
        <div className="panel-head">
          <h2>Zona de cuidado</h2>
        </div>
        <p className="muted" style={{ marginTop: 0 }}>Ações que afetam seus dados locais.</p>
        <div className="settings-actions">
          <button className="btn ghost" onClick={() => { if (confirm("Restaurar os dados de demonstração? Seus dados atuais serão substituídos.")) { onResetDemo(); setMsg({ kind: "ok", text: "Dados de demonstração restaurados." }); } }}>Restaurar dados de demonstração</button>
          <button className="btn danger-btn" onClick={() => { if (confirm("Apagar TODOS os seus dados locais? Essa ação não pode ser desfeita.")) { onClear(); setMsg({ kind: "ok", text: "Dados apagados." }); } }}>Apagar todos os dados</button>
        </div>
      </section>

      <section className="panel">
        <div className="panel-head">
          <h2>Sincronização com Supabase (opcional)</h2>
        </div>
        <p className="muted" style={{ marginTop: 0 }}>
          Este app funciona 100% offline no navegador. Para sincronizar na nuvem, crie um projeto no Supabase,
          execute o arquivo <code>supabase/schema.sql</code> e configure as variáveis <code>VITE_SUPABASE_URL</code> e
          <code> VITE_SUPABASE_PUBLISHABLE_KEY</code> no ambiente (ou arquivo <code>.env.local</code>).
        </p>
        <p className="muted small">Status: <strong>{import.meta.env.VITE_SUPABASE_URL ? "Configurado (URL detectada)" : "Não configurado (modo local)"}</strong></p>
      </section>
    </div>
  );
}

function isValidState(v: unknown): v is AppState {
  if (!v || typeof v !== "object") return false;
  const o = v as Record<string, unknown>;
  return Array.isArray(o.transactions) && Array.isArray(o.tasks) && Array.isArray(o.categories) && Array.isArray(o.budgets);
}
