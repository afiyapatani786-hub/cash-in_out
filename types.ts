
export type TransactionType = 'income' | 'expense';

export interface Transaction {
  id: string;
  type: TransactionType;
  amount: number;
  category: string;
  note: string;
  date: string; // The actual date of the transaction
  loggedAt: string; // The date this entry was made
  createdAt: number; // System timestamp for sorting
  deletedAt?: number; // Timestamp when moved to trash
}

export interface User {
  username: string;
  isLoggedIn: boolean;
  preferences?: {
    hideBalance: boolean;
    darkMode: boolean;
  };
}

export type View = 'dashboard' | 'reports' | 'settings' | 'trash';

export interface CategoryMap {
  income: string[];
  expense: string[];
}

export interface BackupData {
  version: number;
  exportedAt: number;
  user: User;
  transactions: Transaction[];
  trash: Transaction[];
  categories: CategoryMap;
}

export type SortOption = 'newest' | 'oldest' | 'highest' | 'lowest';
