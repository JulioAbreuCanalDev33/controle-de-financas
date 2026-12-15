export type TxType = "income" | "expense";
export type TxStatus = "paid" | "pending";
export type Priority = "baixa" | "media" | "alta";

export interface Category {
  id: string;
  name: string;
  color: string;
  icon: string;
  type: TxType | "both";
}

export interface Transaction {
  id: string;
  description: string;
  amount: number;
  type: TxType;
  categoryId: string;
  date: string; // YYYY-MM-DD
  status: TxStatus;
  method: string;
  notes?: string;
  createdAt: string;
}

export interface Task {
  id: string;
  title: string;
  done: boolean;
  dueDate: string; // YYYY-MM-DD or ""
  priority: Priority;
  notes?: string;
  createdAt: string;
}

export interface Budget {
  id: string;
  categoryId: string;
  month: string; // YYYY-MM
  limit: number;
}

export type Tab = "dashboard" | "transactions" | "tasks" | "budgets" | "settings";
export type Theme = "light" | "dark";

export interface AppState {
  transactions: Transaction[];
  tasks: Task[];
  categories: Category[];
  budgets: Budget[];
  theme: Theme;
}
