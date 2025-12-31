
import React, { useState, useEffect } from 'react';
import { TransactionType, Transaction } from '../types';
import { Button } from './Button';

interface EntryModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (data: any) => void;
  categories: string[];
  initialData?: Transaction | null;
}

export const EntryModal: React.FC<EntryModalProps> = ({ isOpen, onClose, onSave, categories, initialData }) => {
  const [type, setType] = useState<TransactionType>('expense');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState('');
  const [note, setNote] = useState('');
  
  // Two Date Fields
  const [transactionDate, setTransactionDate] = useState(new Date().toISOString().split('T')[0]);
  const [loggedDate, setLoggedDate] = useState(new Date().toISOString().split('T')[0]);

  const [error, setError] = useState('');

  // Reset or Populate form
  useEffect(() => {
    if (isOpen) {
      setError('');
      if (initialData) {
        setType(initialData.type);
        setAmount(initialData.amount.toString());
        setCategory(initialData.category);
        setNote(initialData.note);
        setTransactionDate(initialData.date);
        setLoggedDate(initialData.loggedAt || new Date().toISOString().split('T')[0]);
      } else {
        // Defaults for new entry
        const today = new Date().toISOString().split('T')[0];
        setAmount('');
        setCategory('');
        setNote('');
        setTransactionDate(today);
        setLoggedDate(today);
        setType('expense'); 
      }
    }
  }, [isOpen, initialData]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!amount || parseFloat(amount) <= 0) {
      setError('Please enter a valid amount.');
      return;
    }

    // Default to 'Uncategorized' if category is empty
    const finalCategory = category.trim() || 'Uncategorized';

    const payload = {
      type,
      amount: parseFloat(amount),
      category: finalCategory,
      note,
      date: transactionDate,
      loggedAt: loggedDate
    };

    if (initialData) {
        onSave({ ...payload, id: initialData.id, createdAt: initialData.createdAt });
    } else {
        onSave(payload);
    }
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/60 backdrop-blur-sm p-0 sm:p-4 animate-fade-in">
      <div className="bg-white dark:bg-slate-800 w-full max-w-md rounded-t-3xl sm:rounded-3xl p-6 shadow-2xl animate-slide-up border border-gray-100 dark:border-slate-700">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-xl font-bold text-gray-900 dark:text-white">
             {initialData ? 'Edit Entry' : 'New Entry'}
          </h2>
          <button onClick={onClose} className="w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-700 text-slate-500 dark:text-slate-300 flex items-center justify-center hover:bg-slate-200 dark:hover:bg-slate-600 transition-colors">
            <i className="fa-solid fa-times"></i>
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Type Toggle */}
          <div className="grid grid-cols-2 gap-2 p-1.5 bg-slate-100 dark:bg-slate-900 rounded-xl">
            <button
              type="button"
              className={`py-3 rounded-lg text-sm font-bold transition-all ${type === 'income' ? 'bg-green-600 text-white shadow-md' : 'text-slate-500 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-800'}`}
              onClick={() => { setType('income'); setCategory(''); }}
            >
              Income
            </button>
            <button
              type="button"
              className={`py-3 rounded-lg text-sm font-bold transition-all ${type === 'expense' ? 'bg-red-600 text-white shadow-md' : 'text-slate-500 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-800'}`}
              onClick={() => { setType('expense'); setCategory(''); }}
            >
              Expense
            </button>
          </div>

          {/* Amount */}
          <div>
            <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase mb-2">Amount (₹)</label>
            <div className="relative">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 font-bold">₹</span>
              <input 
                type="number" 
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="w-full pl-8 pr-4 py-4 text-3xl font-bold text-slate-900 dark:text-white bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="0"
                required
                autoFocus={!initialData}
              />
            </div>
          </div>

          {/* Category with Suggestions */}
          <div>
            <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase mb-2">
              Category <span className="text-[10px] lowercase italic opacity-60 font-normal">(Type or Select)</span>
            </label>
            <div className="relative">
              <input 
                type="text"
                list="category-suggestions"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                placeholder="e.g., Food, Salary, etc."
                className="w-full px-4 py-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-700 dark:text-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <datalist id="category-suggestions">
                {categories.map(cat => (
                  <option key={cat} value={cat} />
                ))}
              </datalist>
              <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none">
                 <i className="fa-solid fa-chevron-down text-[10px] text-slate-400 opacity-50"></i>
              </div>
            </div>
          </div>

          {/* Dual Dates */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase mb-2">Transaction Date</label>
              <input 
                type="date"
                value={transactionDate}
                onChange={(e) => setTransactionDate(e.target.value)}
                className="w-full px-3 py-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-700 dark:text-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase mb-2">Log Entry Date</label>
              <input 
                type="date"
                value={loggedDate}
                onChange={(e) => setLoggedDate(e.target.value)}
                className="w-full px-3 py-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-700 dark:text-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
              />
            </div>
          </div>

          {/* Note */}
          <div>
            <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase mb-2">Note (Optional)</label>
            <input 
              type="text"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="e.g., Coffee with John"
              className="w-full px-4 py-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-700 dark:text-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          {error && <p className="text-red-500 text-xs text-center font-medium">{error}</p>}

          <Button type="submit" fullWidth className="mt-2 bg-blue-600 hover:bg-blue-700 text-white py-4 rounded-xl shadow-lg shadow-blue-500/20">
            {initialData ? 'Update Transaction' : 'Save Entry'}
          </Button>
        </form>
      </div>
    </div>
  );
};
