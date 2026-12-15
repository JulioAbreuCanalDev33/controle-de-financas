# Controle de Finanças

Aplicativo web de **controle de finanças pessoais** e **tarefas do dia a dia**, feito com React + TypeScript + Vite.

## Funcionalidades

- **Dashboard** com saldo, receitas, despesas, contas a pagar e balanço do mês
- **Movimentações** (receitas/despesas) com categoria, status (pago/pendente), forma de pagamento e busca/filtro por mês
- **Tarefas** com prioridade, data de vencimento, conclusão e filtro
- **Orçamentos** por categoria com barra de progresso e alerta de estouro
- **Tema claro e escuro** (alternância no app, persistido)
- **Dados locais** no navegador (localStorage) — funciona sem backend
- **Exportar/Importar** backup em JSON e exportar movimentações em CSV
- **Supabase (opcional)**: schema SQL incluído para sincronização na nuvem

## Como rodar

```bash
npm install
npm run dev
```

Abra o endereço mostrado no terminal (por padrão http://localhost:5173).

## Scripts

- `npm run dev` — ambiente de desenvolvimento
- `npm run build` — checagem de tipos + build de produção
- `npm run preview` — prévia do build
- `npm test` — testes unitários (utilitários)

## Supabase (opcional)

O app funciona 100% localmente. Para habilitar sincronização na nuvem:

1. Crie um projeto no [Supabase](https://supabase.com).
2. Execute `supabase/schema.sql` no SQL Editor.
3. Copie `.env.example` para `.env.local` e preencha:

```env
VITE_SUPABASE_URL=https://SEU-PROJETO.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=sua-chave-publicavel
```

> Use apenas a chave **publicável** no frontend. Nunca exponha a `service_role`.

## Deploy (Vercel)

- Build command: `npm run build`
- Output: `dist`
- Variáveis de ambiente (opcionais): `VITE_SUPABASE_URL`, `VITE_SUPABASE_PUBLISHABLE_KEY`

## Estrutura

```
src/
  components/    # UI reutilizável (Modal, BottomNav)
  pages/         # Páginas (Dashboard, Movimentações, Tarefas, Orçamentos, Ajustes)
  hooks/         # Hooks (localStorage, tema)
  utils.ts       # Funções utilitárias
  defaults.ts    # Categorias e dados de demonstração
  types.ts       # Tipos TypeScript
  styles.css     # Estilos (tema claro/escuro)
supabase/
  schema.sql     # Schema opcional para Supabase
tests/
  utils.test.ts  # Testes
```

## Licença

Uso pessoal.
