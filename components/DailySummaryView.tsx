
import React, { useMemo } from 'react';
import { Transaction } from '../types';
import { formatCurrency } from '../constants';

interface DailySummaryViewProps {
  transactions: Transaction[];
  hideBalance: boolean;
}

interface DailyStats {
  date: string;
  income: number;
  expense: number;
  saving: number;
}

export const DailySummaryView: React.FC<DailySummaryViewProps> = ({ transactions, hideBalance }) => {
  const dailyData = useMemo(() => {
    const map: Record<string, { income: number; expense: number }> = {};

    transactions.forEach((t) => {
      if (!map[t.date]) {
        map[t.date] = { income: 0, expense: 0 };
      }
      if (t.type === 'income') map[t.date].income += t.amount;
      else map[t.date].expense += t.amount;
    });

    return Object.entries(map)
      .map(([date, stats]) => ({
        date,
        income: stats.income,
        expense: stats.expense,
        saving: stats.income - stats.expense,
      }))
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }, [transactions]);

  if (dailyData.length === 0) {
    return (
      <div className="text-center py-16 opacity-50">
        <i className="fa-solid fa-calendar-day text-4xl mb-3"></i>
        <p className="text-sm">No data for daily summary</p>
      </div>
    );
  }

  return (
    <div className="space-y-4 pb-4">
      {dailyData.map((day) => (
        <div 
          key={day.date} 
          className="bg-white dark:bg-slate-800 rounded-2xl p-4 shadow-sm border border-slate-100 dark:border-slate-700 animate-fade-in"
        >
          <div className="flex justify-between items-center mb-4 border-b border-slate-50 dark:border-slate-700/50 pb-2">
            <span className="text-sm font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
              <i className="fa-regular fa-calendar text-blue-500"></i>
              {new Date(day.date).toLocaleDateString('en-IN', { 
                weekday: 'short', 
                day: 'numeric', 
                month: 'short', 
                year: 'numeric' 
              })}
            </span>
            <span className={`text-xs font-bold px-2 py-1 rounded-lg ${day.saving >= 0 ? 'bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400' : 'bg-orange-50 dark:bg-orange-900/30 text-orange-600'}`}>
              Saving: {formatCurrency(day.saving, hideBalance)}
            </span>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="flex flex-col">
              <span className="text-[10px] text-slate-400 uppercase font-bold tracking-wider mb-1">Total Income</span>
              <span className="text-green-600 dark:text-green-400 font-bold text-base">
                +{formatCurrency(day.income, hideBalance)}
              </span>
            </div>
            <div className="flex flex-col items-end">
              <span className="text-[10px] text-slate-400 uppercase font-bold tracking-wider mb-1">Total Expense</span>
              <span className="text-red-600 dark:text-rose-400 font-bold text-base">
                -{formatCurrency(day.expense, hideBalance)}
              </span>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};
