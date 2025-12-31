import React from 'react';
import { formatCurrency } from '../constants';

interface SummaryCardProps {
  label: string;
  amount: number;
  type?: 'income' | 'expense' | 'neutral';
  icon?: string;
  compact?: boolean;
  hideBalance?: boolean;
}

export const SummaryCard: React.FC<SummaryCardProps> = ({ label, amount, type = 'neutral', icon, compact = false, hideBalance = false }) => {
  // Styles for Light/Dark mode
  const styles = {
    income: {
        text: 'text-green-600 dark:text-green-400',
        bg: 'bg-green-50/50 dark:bg-green-900/20 border-green-100 dark:border-green-900/30'
    },
    expense: {
        text: 'text-red-600 dark:text-rose-400',
        bg: 'bg-red-50/50 dark:bg-red-900/20 border-red-100 dark:border-red-900/30'
    },
    neutral: {
        text: 'text-slate-800 dark:text-blue-100',
        bg: 'bg-white dark:bg-slate-800 border-slate-100 dark:border-slate-700'
    }
  };

  const currentStyle = styles[type];

  return (
    <div className={`rounded-2xl shadow-sm border flex flex-col items-center justify-center transition-all duration-300 hover:shadow-md ${currentStyle.bg} w-full ${compact ? 'p-3' : 'p-5'}`}>
      <div className="flex items-center gap-2 mb-1">
         {icon && !compact && <i className={`fa-solid ${icon} text-slate-400 dark:text-slate-500 text-xs`}></i>}
         <span className="text-[10px] sm:text-xs text-slate-500 dark:text-slate-400 font-bold uppercase tracking-wider">{label}</span>
      </div>
      
      <div className={`${compact ? 'text-lg' : 'text-2xl'} font-bold ${currentStyle.text} tracking-tight`}>
        {type === 'expense' ? '-' : type === 'income' ? '+' : ''}
        {formatCurrency(amount, hideBalance)}
      </div>
    </div>
  );
};
