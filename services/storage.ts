
import { Transaction, User, CategoryMap, BackupData } from '../types';
import { DEFAULT_CATEGORIES } from '../constants';

const STORAGE_KEYS = {
  USER: 'vt_user',
  TRANSACTIONS: 'vt_transactions',
  CATEGORIES: 'vt_categories',
  TRASH: 'vt_trash'
};

export const storageService = {
  getUser: (): User | null => {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.USER);
      return data ? JSON.parse(data) : null;
    } catch (e) { return null; }
  },

  updateUser: (user: User) => {
    localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(user));
  },

  login: (username: string): User => {
    const user = { 
        username, 
        isLoggedIn: true, 
        preferences: { hideBalance: false, darkMode: true } 
    };
    localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(user));
    
    if (!localStorage.getItem(STORAGE_KEYS.CATEGORIES)) {
      localStorage.setItem(STORAGE_KEYS.CATEGORIES, JSON.stringify(DEFAULT_CATEGORIES));
    }
    if (!localStorage.getItem(STORAGE_KEYS.TRANSACTIONS)) {
      localStorage.setItem(STORAGE_KEYS.TRANSACTIONS, JSON.stringify([]));
    }
    if (!localStorage.getItem(STORAGE_KEYS.TRASH)) {
      localStorage.setItem(STORAGE_KEYS.TRASH, JSON.stringify([]));
    }
    return user;
  },

  logout: () => {
    localStorage.removeItem(STORAGE_KEYS.USER);
  },

  getTransactions: (): Transaction[] => {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.TRANSACTIONS);
      return data ? JSON.parse(data) : [];
    } catch { return []; }
  },

  getTrash: (): Transaction[] => {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.TRASH);
      return data ? JSON.parse(data) : [];
    } catch { return []; }
  },

  addTransaction: (transaction: Omit<Transaction, 'id' | 'createdAt'>): Transaction => {
    const newTx: Transaction = {
      ...transaction,
      id: crypto.randomUUID(),
      createdAt: Date.now()
    };
    const current = storageService.getTransactions();
    const updated = [newTx, ...current];
    localStorage.setItem(STORAGE_KEYS.TRANSACTIONS, JSON.stringify(updated));
    return newTx;
  },

  updateTransaction: (updatedTx: Transaction) => {
    const current = storageService.getTransactions();
    const index = current.findIndex(t => t.id === updatedTx.id);
    if (index !== -1) {
      current[index] = updatedTx;
      localStorage.setItem(STORAGE_KEYS.TRANSACTIONS, JSON.stringify(current));
    }
  },

  moveToTrash: (id: string) => {
    const current = storageService.getTransactions();
    const txToMove = current.find(t => t.id === id);
    if (txToMove) {
      const updatedMain = current.filter(t => t.id !== id);
      const currentTrash = storageService.getTrash();
      const trashedTx = { ...txToMove, deletedAt: Date.now() };
      
      localStorage.setItem(STORAGE_KEYS.TRANSACTIONS, JSON.stringify(updatedMain));
      localStorage.setItem(STORAGE_KEYS.TRASH, JSON.stringify([trashedTx, ...currentTrash]));
    }
  },

  restoreFromTrash: (id: string) => {
    const currentTrash = storageService.getTrash();
    const txToRestore = currentTrash.find(t => t.id === id);
    if (txToRestore) {
      const updatedTrash = currentTrash.filter(t => t.id !== id);
      const currentMain = storageService.getTransactions();
      const { deletedAt, ...restoredTx } = txToRestore;
      
      localStorage.setItem(STORAGE_KEYS.TRASH, JSON.stringify(updatedTrash));
      localStorage.setItem(STORAGE_KEYS.TRANSACTIONS, JSON.stringify([restoredTx, ...currentMain]));
    }
  },

  permanentlyDelete: (id: string) => {
    const currentTrash = storageService.getTrash();
    const updatedTrash = currentTrash.filter(t => t.id !== id);
    localStorage.setItem(STORAGE_KEYS.TRASH, JSON.stringify(updatedTrash));
  },

  emptyTrash: () => {
    localStorage.setItem(STORAGE_KEYS.TRASH, JSON.stringify([]));
  },
  
  clearData: () => {
     localStorage.setItem(STORAGE_KEYS.TRANSACTIONS, JSON.stringify([]));
     localStorage.setItem(STORAGE_KEYS.TRASH, JSON.stringify([]));
  },

  getCategories: (): CategoryMap => {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.CATEGORIES);
      return data ? JSON.parse(data) : DEFAULT_CATEGORIES;
    } catch { return DEFAULT_CATEGORIES; }
  },

  saveCategories: (categories: CategoryMap) => {
    localStorage.setItem(STORAGE_KEYS.CATEGORIES, JSON.stringify(categories));
  },

  exportDataValues: (): string => {
      const backup: BackupData = {
          version: 1,
          exportedAt: Date.now(),
          user: storageService.getUser()!,
          transactions: storageService.getTransactions(),
          trash: storageService.getTrash(),
          categories: storageService.getCategories()
      };
      return JSON.stringify(backup, null, 2);
  },

  exportToCSV: (): string => {
      const transactions = storageService.getTransactions();
      if (transactions.length === 0) return "";
      
      const headers = ["Date", "Type", "Category", "Amount", "Note", "Logged At"];
      const rows = transactions.map(t => [
          t.date,
          t.type.toUpperCase(),
          t.category,
          t.amount,
          `"${(t.note || "").replace(/"/g, '""')}"`,
          t.loggedAt || t.date
      ]);
      
      return [headers.join(","), ...rows.map(r => r.join(","))].join("\n");
  },

  importDataValues: (jsonString: string): boolean => {
      try {
          const data: BackupData = JSON.parse(jsonString);
          if (!data.transactions || !data.categories) throw new Error("Invalid Data");
          
          localStorage.setItem(STORAGE_KEYS.TRANSACTIONS, JSON.stringify(data.transactions));
          localStorage.setItem(STORAGE_KEYS.CATEGORIES, JSON.stringify(data.categories));
          localStorage.setItem(STORAGE_KEYS.TRASH, JSON.stringify(data.trash || []));
          if(data.user) localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(data.user));
          
          return true;
      } catch (e) {
          console.error("Import Failed", e);
          return false;
      }
  }
};
