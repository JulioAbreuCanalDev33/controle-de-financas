<div align="center">

# 💰 Controle de Finanças

### Organize seu dinheiro e suas tarefas em um só lugar.

Aplicativo web de **finanças pessoais** + **tarefas do dia a dia** — simples, rápido e com tema claro/escuro. Funciona direto no navegador (sem backend obrigatório) e pode sincronizar na nuvem com Supabase.

![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white)
![React](https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)
![Vite](https://img.shields.io/badge/Vite-646CFF?style=for-the-badge&logo=vite&logoColor=white)
![Supabase](https://img.shields.io/badge/Supabase-3FCF8E?style=for-the-badge&logo=supabase&logoColor=white)
![Vercel](https://img.shields.io/badge/Vercel-000000?style=for-the-badge&logo=vercel&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=for-the-badge&logo=css3&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-339933?style=for-the-badge&logo=node.js&logoColor=white)

</div>

---

## ✨ Funcionalidades

| Área | O que você pode fazer |
|---|---|
| **📊 Visão geral** | Saldo atual (pagos), receitas e despesas do mês, contas a pagar, balanço mensal e gastos por categoria |
| **⇄ Movimentações** | Cadastrar/editar/excluir receitas e despesas, com categoria, data, status (pago/pendente), forma de pagamento e notas. Busca e filtros por mês/tipo |
| **✅ Tarefas** | Tarefas do dia a dia com prioridade (alta/média/baixa), vencimento, marcar concluída, filtro e ordenação — com destaque de atrasadas |
| **◑ Orçamentos** | Limite mensal por categoria, barra de progresso e alerta (dentro / atenção / estourou) |
| **🌗 Tema claro/escuro** | Alternância no app, com preferência salva no navegador |
| **💾 Dados locais** | Persistência no `localStorage` — funciona offline, sem cadastro |
| **📤 Backup** | Exportar/importar backup em JSON e exportar movimentações em CSV |
| **☁️ Supabase (opcional)** | Schema SQL pronto para sincronização na nuvem (com RLS) |

## 🧰 Ferramentas e tecnologias

| Camada | Tecnologia | Uso |
|---|---|---|
| Linguagem | **TypeScript** | Tipagem estática em toda a aplicação |
| Interface | **React 18** | Componentes e estado da UI |
| Build / Dev server | **Vite** | Desenvolvimento rápido e build de produção |
| Estilos | **CSS** (variáveis) | Tema claro/escuro e layout responsivo |
| Persistência local | **localStorage** | Armazenamento no navegador (sem backend) |
| Backend (opcional) | **Supabase** (Postgres + Auth + RLS) | Sincronização na nuvem (schema em `supabase/schema.sql`) |
| Deploy | **Vercel** | Hospedagem do front-end |
| Testes | **Node.js test runner** (`node:test`) | Testes unitários dos utilitários |
| Controle de versão | **Git + GitHub** | Versionamento e repositório |

## 🚀 Como rodar localmente

### Pré-requisitos
- [Node.js](https://nodejs.org/) 18+ (recomendado 20+)
- npm

### Passo a passo

```bash
# 1. Clone o repositório
git clone https://github.com/JulioAbreuCanalDev33/controle-de-financas.git
cd controle-de-financas

# 2. Instale as dependências
npm install

# 3. Inicie o servidor de desenvolvimento
npm run dev
```

Abra no navegador: **http://localhost:5173**

## 📜 Scripts disponíveis

| Comando | Descrição |
|---|---|
| `npm run dev` | Inicia o ambiente de desenvolvimento |
| `npm run build` | Checagem de tipos (TypeScript) + build de produção |
| `npm run preview` | Pré-visualiza o build de produção localmente |
| `npm test` | Executa os testes unitários |

## ☁️ Supabase (opcional)

O app funciona **100% local**. Para habilitar sincronização na nuvem:

1. Crie um projeto no [Supabase](https://supabase.com/dashboard).
2. No **SQL Editor**, execute o conteúdo de [`supabase/schema.sql`](supabase/schema.sql).
3. Copie `.env.example` para `.env.local` e preencha:

```env
VITE_SUPABASE_URL=https://SEU-PROJETO.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=sua-chave-publicavel
```

> ⚠️ Use apenas a chave **publicável** (`publishable/anon`) no frontend. Nunca exponha a chave `service_role`.

## 🌐 Deploy (Vercel)

1. Importe o repositório na [Vercel](https://vercel.com/new).
2. Configurações:
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
3. (Opcional) Adicione as variáveis de ambiente do Supabase.
4. Publique.

## 📁 Estrutura do projeto

```text
.
├── index.html
├── package.json
├── vite.config.ts
├── tsconfig.json
├── .env.example
├── supabase/
│   └── schema.sql          # Schema opcional (tabelas + RLS)
├── tests/
│   └── utils.test.ts       # Testes unitários
└── src/
    ├── main.tsx            # Entrada da aplicação
    ├── App.tsx             # Estado global e navegação
    ├── types.ts            # Tipos TypeScript
    ├── utils.ts            # Funções utilitárias
    ├── defaults.ts         # Categorias e dados de demonstração
    ├── styles.css          # Estilos + tema claro/escuro
    ├── components/
    │   ├── BottomNav.tsx
    │   └── Modal.tsx
    ├── hooks/
    │   ├── useLocalStorageState.ts
    │   └── useTheme.ts
    └── pages/
        ├── Dashboard.tsx
        ├── TransactionsPage.tsx
        ├── TasksPage.tsx
        ├── BudgetsPage.tsx
        └── SettingsPage.tsx
```

## 🧪 Testes

Os testes cobrem os utilitários principais (formatação/parse de valores, datas, CSV, etc.):

```bash
npm test
```

## 📄 Licença

Projeto de uso pessoal. Sinta-se à vontade para adaptar.

---

<div align="center">
  Feito com 💚 para ajudar no controle do dia a dia.
</div>
