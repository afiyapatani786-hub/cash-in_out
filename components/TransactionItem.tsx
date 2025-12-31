import React from 'react';
import { Transaction } from '../types';
import { formatCurrency } from '../constants';

interface TransactionItemProps {
  transaction: Transaction;
  onDelete: (id: string) => void;
  onEdit: (transaction: Transaction) => void;
  hideBalance?: boolean;
}

export const TransactionItem: React.FC<TransactionItemProps> = ({ transaction, onDelete, onEdit, hideBalance = false }) => {
  const isIncome = transaction.type === 'income';

  const handleDelete = (e: React.MouseEvent) => {
    e.stopPropagation();
    onDelete(transaction.id);
  };

  const handleEdit = (e: React.MouseEvent) => {
    e.stopPropagation();
    onEdit(transaction);
  };

  return (
    <div 
        onClick={handleEdit}
        className="group relative bg-white dark:bg-slate-800 p-4 rounded-xl shadow-sm hover:shadow-md border border-slate-100 dark:border-slate-700 flex items-center justify-between mb-3 cursor-pointer transition-all duration-200"
    >
      <div className="flex items-center gap-4 flex-1 overflow-hidden">
        {/* Icon Box */}
        <div className={`w-12 h-12 rounded-2xl flex items-center justify-center flex-shrink-0 transition-colors ${isIncome ? 'bg-green-50 dark:bg-green-900/30 text-green-600 dark:text-green-400' : 'bg-red-50 dark:bg-red-900/30 text-red-600 dark:text-rose-400'}`}>
          <i className={`fa-solid ${isIncome ? 'fa-arrow-down-long' : 'fa-arrow-up-long'} text-lg`}></i>
        </div>
        
        <div className="flex-col overflow-hidden">
          <h4 className="font-bold text-slate-800 dark:text-slate-100 truncate text-sm sm:text-base">{transaction.category}</h4>
          <div className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-2 text-xs text-slate-500 dark:text-slate-400 mt-0.5">
             <span className="font-medium bg-slate-100 dark:bg-slate-700 px-1.5 py-0.5 rounded text-[10px] self-start">
                {new Date(transaction.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
             </span>
             {transaction.note && (
                <span className="truncate max-w-[150px] italic opacity-80">- {transaction.note}</span>
             )}
          </div>
        </div>
      </div>
      
      <div className="flex flex-col items-end">
        <span className={`font-bold text-sm sm:text-base ${isIncome ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-rose-400'}`}>
          {isIncome ? '+' : '-'}{formatCurrency(transaction.amount, hideBalance)}
        </span>
        
        {/* Action Buttons */}
        <div className="flex gap-2 mt-2 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity">
            <button 
                onClick={handleEdit}
                className="w-7 h-7 rounded-full bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 flex items-center justify-center hover:scale-110 transition-transform"
            >
                <i className="fa-solid fa-pen text-[10px]"></i>
            </button>
            <button 
                onClick={handleDelete}
                className="w-7 h-7 rounded-full bg-red-50 dark:bg-red-900/30 text-red-500 dark:text-red-400 flex items-center justify-center hover:scale-110 transition-transform"
            >
                <i className="fa-solid fa-trash text-[10px]"></i>
            </button>
        </div>
      </div>
    </div>
  );
};
