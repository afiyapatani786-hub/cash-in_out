import React, { useMemo, useState } from 'react';
import { 
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, 
  PieChart, Pie, Cell, Legend, AreaChart, Area, CartesianGrid
} from 'recharts';
import { Transaction } from '../types';
import { COLORS, formatCurrency } from '../constants';
import { SummaryCard } from './SummaryCard';

interface ChartsProps {
  transactions: Transaction[];
  isDark: boolean;
}

type ReportType = 'daily' | 'monthly' | 'yearly';

export const Charts: React.FC<ChartsProps> = ({ transactions, isDark }) => {
  const [reportType, setReportType] = useState<ReportType>('monthly');

  // --- Data Processing Logic ---

  const reportData = useMemo(() => {
    const data: any[] = [];
    const now = new Date();
    const currentYear = now.getFullYear();

    if (reportType === 'daily') {
       // Last 7 Days
       for(let i=6; i>=0; i--) {
           const d = new Date(now);
           d.setDate(d.getDate() - i);
           const dateStr = d.toISOString().split('T')[0];
           const label = d.toLocaleDateString('en-IN', { weekday: 'short' });
           
           const txs = transactions.filter(t => t.date === dateStr);
           const inc = txs.filter(t => t.type === 'income').reduce((s,t) => s+t.amount, 0);
           const exp = txs.filter(t => t.type === 'expense').reduce((s,t) => s+t.amount, 0);
           
           data.push({ name: label, income: inc, expense: exp, fullDate: dateStr });
       }
    } 
    else if (reportType === 'monthly') {
        // All months of current year
        const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
        months.forEach((m, idx) => {
            const txs = transactions.filter(t => {
                const d = new Date(t.date);
                return d.getMonth() === idx && d.getFullYear() === currentYear;
            });
            const inc = txs.filter(t => t.type === 'income').reduce((s,t) => s+t.amount, 0);
            const exp = txs.filter(t => t.type === 'expense').reduce((s,t) => s+t.amount, 0);
            data.push({ name: m, income: inc, expense: exp });
        });
    }
    else if (reportType === 'yearly') {
        // Group by years found in data
        const years = Array.from(new Set(transactions.map(t => new Date(t.date).getFullYear()))).sort();
        if (years.length === 0) years.push(currentYear); // default
        
        years.forEach(yr => {
            const txs = transactions.filter(t => new Date(t.date).getFullYear() === yr);
            const inc = txs.filter(t => t.type === 'income').reduce((s,t) => s+t.amount, 0);
            const exp = txs.filter(t => t.type === 'expense').reduce((s,t) => s+t.amount, 0);
            data.push({ name: yr.toString(), income: inc, expense: exp });
        });
    }

    return data;
  }, [transactions, reportType]);

  // Category Data (Always Global or filtered by Year? Let's do Current Month for relevance)
  const categoryData = useMemo(() => {
     const now = new Date();
     // Filter for current month expense
     const filtered = transactions.filter(t => {
         const d = new Date(t.date);
         return t.type === 'expense' && d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
     });
     
     const map: Record<string, number> = {};
     filtered.forEach(t => {
         map[t.category] = (map[t.category] || 0) + t.amount;
     });

     return Object.entries(map)
        .map(([name, value]) => ({ name, value }))
        .sort((a,b) => b.value - a.value);

  }, [transactions]);

  // Overall Stats based on selection
  const totalIncome = reportData.reduce((s, d) => s + d.income, 0);
  const totalExpense = reportData.reduce((s, d) => s + d.expense, 0);
  const savings = totalIncome - totalExpense;

  const tooltipStyle = {
      backgroundColor: isDark ? '#1E293B' : '#FFFFFF',
      border: isDark ? '1px solid #334155' : '1px solid #E2E8F0',
      borderRadius: '12px',
      boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)',
      color: isDark ? '#F1F5F9' : '#1E293B',
      padding: '10px'
  };

  return (
    <div className="space-y-6 pb-6 animate-fade-in">
      
      {/* Report Selector Tabs */}
      <div className="bg-white dark:bg-slate-800 p-1.5 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm">
         <div className="flex">
             {(['daily', 'monthly', 'yearly'] as const).map((type) => (
               <button 
                 key={type}
                 onClick={() => setReportType(type)}
                 className={`flex-1 py-2.5 rounded-lg text-xs font-bold uppercase tracking-wide transition-all ${
                    reportType === type 
                    ? 'bg-blue-600 text-white shadow-md' 
                    : 'text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-700'
                 }`}
               >
                 {type}
               </button>
             ))}
         </div>
      </div>

      {transactions.length === 0 ? (
           <div className="flex flex-col items-center justify-center p-12 text-slate-400 bg-white dark:bg-slate-800 rounded-2xl border border-dashed border-slate-200 dark:border-slate-700">
             <i className="fa-solid fa-chart-simple text-4xl mb-4 opacity-50"></i>
             <p className="text-sm font-medium">Add data to unlock insights.</p>
           </div>
      ) : (
          <>
          {/* Summary Cards for Selected Period */}
          <div className="grid grid-cols-2 gap-4">
             <SummaryCard label={`${reportType} Income`} amount={totalIncome} type="income" compact />
             <SummaryCard label={`${reportType} Expense`} amount={totalExpense} type="expense" compact />
          </div>

          {/* Main Bar Chart */}
          <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl shadow-lg shadow-slate-200/50 dark:shadow-none border border-slate-100 dark:border-slate-700">
            <h3 className="text-sm font-bold text-slate-700 dark:text-slate-300 mb-6 uppercase tracking-wider flex justify-between items-center">
                <span>{reportType} Flow</span>
                <span className={`text-xs px-2 py-1 rounded-full ${savings >= 0 ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400' : 'bg-red-100 text-red-700'}`}>
                    Net: {formatCurrency(savings)}
                </span>
            </h3>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={reportData} barGap={4}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={isDark ? "#334155" : "#F1F5F9"} />
                  <XAxis dataKey="name" fontSize={11} tickLine={false} axisLine={false} tick={{fill: isDark ? '#94a3b8' : '#64748B'}} dy={10} />
                  <YAxis hide />
                  <Tooltip formatter={(value) => formatCurrency(Number(value))} cursor={{ fill: isDark ? '#334155' : '#F8FAFC' }} contentStyle={tooltipStyle} />
                  <Bar dataKey="income" name="Income" fill={COLORS.income} radius={[4, 4, 4, 4]} barSize={10} />
                  <Bar dataKey="expense" name="Expense" fill={COLORS.expense} radius={[4, 4, 4, 4]} barSize={10} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Area Chart - Savings Trend */}
          <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl shadow-lg shadow-slate-200/50 dark:shadow-none border border-slate-100 dark:border-slate-700">
             <h3 className="text-sm font-bold text-slate-700 dark:text-slate-300 mb-6 uppercase tracking-wider">Net Savings Trend</h3>
             <div className="h-48">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={reportData}>
                   <defs>
                    <linearGradient id="colorInc" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor={COLORS.primary} stopOpacity={0.2}/>
                      <stop offset="95%" stopColor={COLORS.primary} stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={isDark ? "#334155" : "#F1F5F9"} />
                  <XAxis dataKey="name" fontSize={11} tickLine={false} axisLine={false} tick={{fill: isDark ? '#94a3b8' : '#64748B'}} />
                  <Tooltip formatter={(value) => formatCurrency(Number(value))} contentStyle={tooltipStyle} />
                  <Area type="monotone" dataKey="income" stackId="1" stroke={COLORS.primary} fill="url(#colorInc)" strokeWidth={2} />
                  <Area type="monotone" dataKey="expense" stackId="2" stroke={COLORS.expense} fill="transparent" strokeWidth={2} strokeDasharray="5 5" />
                </AreaChart>
              </ResponsiveContainer>
             </div>
          </div>

          {/* Category Pie Chart (Current Month Focus) */}
          <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl shadow-lg shadow-slate-200/50 dark:shadow-none border border-slate-100 dark:border-slate-700">
            <h3 className="text-sm font-bold text-slate-700 dark:text-slate-300 mb-2 uppercase tracking-wider">This Month's Spending</h3>
            <p className="text-xs text-slate-400 mb-6">Where your money went in {new Date().toLocaleString('default', { month: 'long' })}</p>
            
            <div className="h-64 flex flex-col items-center justify-center">
              {categoryData.length > 0 ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={categoryData}
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={80}
                        paddingAngle={5}
                        dataKey="value"
                        stroke="none"
                      >
                        {categoryData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={Object.values(COLORS.chart)[index % 6]} />
                        ))}
                      </Pie>
                      <Tooltip formatter={(value) => formatCurrency(Number(value))} contentStyle={tooltipStyle} />
                      <Legend verticalAlign="bottom" height={36} iconType="circle" wrapperStyle={{ fontSize: '11px', paddingTop: '20px', color: isDark ? '#CBD5E1' : '#4B5563' }} />
                    </PieChart>
                  </ResponsiveContainer>
              ) : (
                  <div className="text-center text-slate-400 text-xs">
                      No expenses this month
                  </div>
              )}
            </div>
          </div>
          </>
      )}
    </div>
  );
};
