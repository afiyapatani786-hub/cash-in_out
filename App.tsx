
import React, { useState, useEffect, useMemo } from 'react';
import { storageService } from './services/storage';
import { User, Transaction, View, CategoryMap, SortOption } from './types';
import { Login } from './components/Login';
import { BottomNav } from './components/BottomNav';
import { SummaryCard } from './components/SummaryCard';
import { TransactionItem } from './components/TransactionItem';
import { EntryModal } from './components/AddEntryModal';
import { Charts } from './components/Charts';
import { Button } from './components/Button';
import { APP_NAME, formatCurrency } from './constants';
import { CategoryManager } from './components/CategoryManager';
import { DailySummaryView } from './components/DailySummaryView';

const App: React.FC = () => {
  // --- Global State ---
  const [user, setUser] = useState<User | null>(null);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [trash, setTrash] = useState<Transaction[]>([]);
  const [categories, setCategories] = useState<CategoryMap>({ income: [], expense: [] });
  
  // --- UI State ---
  const [currentView, setCurrentView] = useState<View>('dashboard');
  const [dashboardMode, setDashboardMode] = useState<'list' | 'daily'>('list');
  const [isEntryModalOpen, setIsEntryModalOpen] = useState(false);
  const [editingTransaction, setEditingTransaction] = useState<Transaction | null>(null);
  const [isCategoryManagerOpen, setIsCategoryManagerOpen] = useState(false);
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  // --- Advanced Feature State ---
  const [isDark, setIsDark] = useState(true);
  const [hideBalance, setHideBalance] = useState(false);
  const [searchQuery, setSearchQuery] = useState(''); 
  const [sortOption, setSortOption] = useState<SortOption>('newest');

  // --- Initialization ---
  useEffect(() => {
    const loadedUser = storageService.getUser();
    if (loadedUser) {
      setUser(loadedUser);
      setIsDark(loadedUser.preferences?.darkMode ?? true);
      setHideBalance(loadedUser.preferences?.hideBalance ?? false);
    } else {
        setIsDark(true); 
    }
  }, []);

  // Theme Effect
  useEffect(() => {
    if (isDark) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [isDark]);

  // Data Fetching
  useEffect(() => {
    if (user) {
      const txs = storageService.getTransactions();
      const trashItems = storageService.getTrash();
      const cats = storageService.getCategories();
      setTransactions(txs);
      setTrash(trashItems);
      setCategories(cats);
    }
  }, [user, refreshTrigger]);

  // --- Handlers ---

  const handleLogin = (username: string) => {
    const newUser = storageService.login(username);
    setUser(newUser);
  };

  const handleLogout = () => {
    storageService.logout();
    setUser(null);
  };

  const toggleTheme = () => {
      const newVal = !isDark;
      setIsDark(newVal);
      if(user) storageService.updateUser({ ...user, preferences: { ...user.preferences, darkMode: newVal } as any });
  };

  const togglePrivacy = () => {
      const newVal = !hideBalance;
      setHideBalance(newVal);
      if(user) storageService.updateUser({ ...user, preferences: { ...user.preferences, hideBalance: newVal } as any });
  };

  const handleSaveTransaction = (data: any) => {
    if (data.id) storageService.updateTransaction(data);
    else storageService.addTransaction(data);
    setEditingTransaction(null);
    setRefreshTrigger(prev => prev + 1);
  };

  const handleDeleteTransaction = (id: string) => {
    storageService.moveToTrash(id);
    setRefreshTrigger(prev => prev + 1);
  };

  const handleRestoreTransaction = (id: string) => {
    storageService.restoreFromTrash(id);
    setRefreshTrigger(prev => prev + 1);
  };

  const handlePermanentDelete = (id: string) => {
    if (window.confirm("This will be deleted forever. Proceed?")) {
      storageService.permanentlyDelete(id);
      setRefreshTrigger(prev => prev + 1);
    }
  };

  const handleEmptyTrash = () => {
    if (window.confirm("Empty entire recycle bin?")) {
      storageService.emptyTrash();
      setRefreshTrigger(prev => prev + 1);
    }
  };

  const handleExportCSV = () => {
      const csvData = storageService.exportToCSV();
      if (!csvData) {
          alert("No data available to export.");
          return;
      }
      const blob = new Blob([csvData], { type: "text/csv;charset=utf-8;" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute("download", `CashInOut_Export_${new Date().toISOString().split('T')[0]}.csv`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
  };

  const handleExportJSONBackup = () => {
      const dataStr = storageService.exportDataValues();
      const blob = new Blob([dataStr], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `backup_${user?.username}_${new Date().toISOString().split('T')[0]}.json`;
      link.click();
  };

  const handleImportJSON = (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = (event) => {
          if (event.target?.result) {
              const success = storageService.importDataValues(event.target.result as string);
              if (success) {
                  alert("Data Restored Successfully!");
                  window.location.reload();
              } else {
                  alert("Invalid Backup File");
              }
          }
      };
      reader.readAsText(file);
  };

  // --- Computed Data ---
  
  const processedTransactions = useMemo(() => {
    let result = [...transactions];

    if (searchQuery) {
        result = result.filter(t => t.date === searchQuery);
    }

    result.sort((a, b) => {
        const dateA = new Date(a.date).getTime();
        const dateB = new Date(b.date).getTime();
        switch (sortOption) {
            case 'newest': return dateB - dateA;
            case 'oldest': return dateA - dateB;
            case 'highest': return b.amount - a.amount;
            case 'lowest': return a.amount - b.amount;
            default: return dateB - dateA;
        }
    });

    return result;
  }, [transactions, searchQuery, sortOption]);

  const stats = useMemo(() => {
    const totalIncome = transactions.filter(t => t.type === 'income').reduce((sum, t) => sum + t.amount, 0);
    const totalExpense = transactions.filter(t => t.type === 'expense').reduce((sum, t) => sum + t.amount, 0);
    return { income: totalIncome, expense: totalExpense, balance: totalIncome - totalExpense };
  }, [transactions]);


  if (!user) return <Login onLogin={handleLogin} />;

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 pb-24 text-slate-800 dark:text-slate-100 font-sans transition-colors duration-300">
      
      {/* --- Premium Header --- */}
      <header className="bg-slate-900 text-white pt-12 pb-24 rounded-b-[3rem] shadow-2xl shadow-slate-900/20 relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-full">
           <div className="absolute -top-20 -left-20 w-64 h-64 bg-blue-600/30 rounded-full blur-[80px]"></div>
           <div className="absolute top-10 -right-20 w-64 h-64 bg-purple-600/30 rounded-full blur-[80px]"></div>
        </div>
        
        <div className="relative z-10 px-6">
          <div className="flex justify-between items-center mb-8">
             <div className="flex items-center gap-3">
                <div onClick={() => setCurrentView('dashboard')} className="w-10 h-10 bg-white/10 rounded-xl flex items-center justify-center backdrop-blur-md border border-white/10 cursor-pointer">
                    <i className="fa-solid fa-wallet text-blue-300"></i>
                </div>
                <div>
                    <h1 className="font-bold text-lg leading-tight">{APP_NAME}</h1>
                    <p className="text-slate-400 text-xs">Hi, {user.username}</p>
                </div>
             </div>
             <div className="flex gap-2">
                 <button onClick={togglePrivacy} className="w-10 h-10 rounded-full bg-white/5 hover:bg-white/10 flex items-center justify-center backdrop-blur-md transition-all">
                     <i className={`fa-solid ${hideBalance ? 'fa-eye-slash' : 'fa-eye'} text-sm`}></i>
                 </button>
                 <button onClick={toggleTheme} className="w-10 h-10 rounded-full bg-white/5 hover:bg-white/10 flex items-center justify-center backdrop-blur-md transition-all">
                     <i className={`fa-solid ${isDark ? 'fa-sun text-yellow-300' : 'fa-moon text-blue-200'} text-sm`}></i>
                 </button>
             </div>
          </div>

          <div className="text-center mb-2">
             <p className="text-slate-400 text-xs font-bold uppercase tracking-widest mb-2">Total Balance</p>
             <h2 className="text-4xl sm:text-5xl font-extrabold tracking-tight text-white drop-shadow-lg">
                {formatCurrency(stats.balance, hideBalance)}
             </h2>
          </div>
        </div>
      </header>

      {/* --- Main Content --- */}
      <main className="px-4 -mt-16 relative z-20 max-w-lg mx-auto animate-fade-in">
        
        {/* Dashboard View */}
        {currentView === 'dashboard' && (
          <>
            <div className="flex gap-3 mb-6">
              <SummaryCard label="Income" amount={stats.income} type="income" icon="fa-arrow-down-long" hideBalance={hideBalance} />
              <SummaryCard label="Expense" amount={stats.expense} type="expense" icon="fa-arrow-up-long" hideBalance={hideBalance} />
            </div>

            {/* Dashboard Sub-Tabs (List vs Daily) */}
            <div className="flex gap-2 mb-6 bg-slate-200/50 dark:bg-slate-900/50 p-1 rounded-2xl border border-white/10">
              <button 
                onClick={() => setDashboardMode('list')}
                className={`flex-1 py-2.5 rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition-all ${dashboardMode === 'list' ? 'bg-white dark:bg-slate-800 shadow-sm text-blue-600 dark:text-blue-400' : 'text-slate-500'}`}
              >
                <i className="fa-solid fa-list-ul"></i> Transactions
              </button>
              <button 
                onClick={() => setDashboardMode('daily')}
                className={`flex-1 py-2.5 rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition-all ${dashboardMode === 'daily' ? 'bg-white dark:bg-slate-800 shadow-sm text-blue-600 dark:text-blue-400' : 'text-slate-500'}`}
              >
                <i className="fa-solid fa-calendar-days"></i> Daily Summary
              </button>
            </div>

            {dashboardMode === 'list' ? (
              <>
                {/* Controls Bar */}
                <div className="flex gap-2 mb-4">
                    <div className="relative flex-1">
                        <i className="fa-solid fa-calendar-day absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"></i>
                        <input 
                            type="date" 
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="w-full pl-9 pr-8 py-2.5 bg-white dark:bg-slate-800 rounded-xl text-sm border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500 shadow-sm appearance-none"
                        />
                        {searchQuery && (
                          <button 
                            onClick={() => setSearchQuery('')}
                            className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-red-500 p-1"
                            title="Clear Filter"
                          >
                            <i className="fa-solid fa-circle-xmark"></i>
                          </button>
                        )}
                    </div>
                    <select 
                        value={sortOption}
                        onChange={(e) => setSortOption(e.target.value as SortOption)}
                        className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-bold px-3 focus:outline-none shadow-sm cursor-pointer"
                    >
                        <option value="newest">Newest</option>
                        <option value="oldest">Oldest</option>
                        <option value="highest">Highest</option>
                        <option value="lowest">Lowest</option>
                    </select>
                </div>

                <div className="space-y-3 pb-4">
                   {processedTransactions.length === 0 ? (
                     <div className="text-center py-16">
                       <div className="w-16 h-16 bg-slate-200 dark:bg-slate-800 rounded-full flex items-center justify-center mx-auto mb-4">
                            <i className="fa-solid fa-calendar-xmark text-slate-400"></i>
                       </div>
                       <p className="text-slate-500 dark:text-slate-500 text-sm font-medium">
                         {searchQuery ? `No transactions on ${new Date(searchQuery).toLocaleDateString('en-IN')}` : "No transactions found"}
                       </p>
                       {searchQuery && (
                         <button onClick={() => setSearchQuery('')} className="mt-2 text-blue-500 text-xs font-bold hover:underline">Show all transactions</button>
                       )}
                     </div>
                   ) : (
                       processedTransactions.map(tx => (
                         <TransactionItem 
                             key={tx.id} 
                             transaction={tx} 
                             onDelete={handleDeleteTransaction}
                             onEdit={(t) => { setEditingTransaction(t); setIsEntryModalOpen(true); }}
                             hideBalance={hideBalance}
                         />
                       ))
                   )}
                </div>
              </>
            ) : (
              <DailySummaryView transactions={transactions} hideBalance={hideBalance} />
            )}
          </>
        )}

        {/* Reports View */}
        {currentView === 'reports' && (
          <div className="pt-10 space-y-6">
             <Charts transactions={transactions} isDark={isDark} />
          </div>
        )}

        {/* Trash View */}
        {currentView === 'trash' && (
          <div className="pt-10 space-y-4">
             <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-bold flex items-center gap-2">
                    <i className="fa-solid fa-trash-arrow-up text-blue-500"></i> Recycle Bin
                </h3>
                {trash.length > 0 && (
                    <button onClick={handleEmptyTrash} className="text-xs font-bold text-red-500 uppercase tracking-wider hover:underline">
                        Empty Bin
                    </button>
                )}
             </div>

             {trash.length === 0 ? (
                 <div className="bg-white dark:bg-slate-800 p-12 rounded-2xl text-center border border-dashed border-slate-200 dark:border-slate-700">
                    <i className="fa-solid fa-recycle text-slate-300 dark:text-slate-600 text-4xl mb-4"></i>
                    <p className="text-slate-500 text-sm">Bin is empty</p>
                    <Button variant="ghost" onClick={() => setCurrentView('settings')} className="mt-4 text-xs font-bold">Back to Settings</Button>
                 </div>
             ) : (
                 <div className="space-y-3">
                    {trash.map(tx => (
                        <div key={tx.id} className="bg-white dark:bg-slate-800 p-4 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700 flex items-center justify-between opacity-80 hover:opacity-100 transition-opacity">
                            <div className="flex items-center gap-3">
                                <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${tx.type === 'income' ? 'bg-green-50 dark:bg-green-900/20 text-green-600' : 'bg-red-50 dark:bg-red-900/20 text-red-600'}`}>
                                    <i className={`fa-solid ${tx.type === 'income' ? 'fa-arrow-down' : 'fa-arrow-up'}`}></i>
                                </div>
                                <div>
                                    <p className="text-sm font-bold">{tx.category}</p>
                                    <p className="text-[10px] text-slate-500">{formatCurrency(tx.amount)} • {tx.date}</p>
                                </div>
                            </div>
                            <div className="flex gap-2">
                                <button onClick={() => handleRestoreTransaction(tx.id)} className="w-8 h-8 rounded-full bg-blue-50 dark:bg-blue-900/30 text-blue-600 flex items-center justify-center hover:scale-110 transition-transform" title="Restore">
                                    <i className="fa-solid fa-rotate-left text-xs"></i>
                                </button>
                                <button onClick={() => handlePermanentDelete(tx.id)} className="w-8 h-8 rounded-full bg-red-50 dark:bg-red-900/30 text-red-600 flex items-center justify-center hover:scale-110 transition-transform" title="Delete Forever">
                                    <i className="fa-solid fa-trash-can text-xs"></i>
                                </button>
                            </div>
                        </div>
                    ))}
                 </div>
             )}
          </div>
        )}

        {/* Settings View */}
        {currentView === 'settings' && (
          <div className="pt-12 space-y-4">
             {/* Profile Card */}
             <div className="bg-gradient-to-br from-blue-600 to-indigo-700 p-6 rounded-3xl shadow-lg shadow-blue-900/20 text-center text-white relative overflow-hidden">
                <div className="relative z-10">
                    <div className="w-20 h-20 bg-white/20 backdrop-blur-sm rounded-full flex items-center justify-center text-3xl mx-auto mb-3 shadow-inner ring-4 ring-white/10">
                      <span className="font-bold">{user.username.charAt(0).toUpperCase()}</span>
                    </div>
                    <h2 className="text-xl font-bold">{user.username}</h2>
                    <p className="text-blue-100 text-xs mt-1">Premium User</p>
                </div>
             </div>

             <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-700 overflow-hidden">
                <div onClick={() => setIsCategoryManagerOpen(true)} className="p-4 border-b border-slate-100 dark:border-slate-700 flex items-center justify-between hover:bg-slate-50 dark:hover:bg-slate-700/50 cursor-pointer">
                   <span className="text-slate-700 dark:text-slate-200 font-medium flex items-center gap-3">
                       <i className="fa-solid fa-tags text-blue-500 w-5"></i> Categories
                   </span>
                   <i className="fa-solid fa-chevron-right text-xs text-slate-400"></i>
                </div>

                <div onClick={() => setCurrentView('trash')} className="p-4 border-b border-slate-100 dark:border-slate-700 flex items-center justify-between hover:bg-slate-50 dark:hover:bg-slate-700/50 cursor-pointer">
                   <span className="text-slate-700 dark:text-slate-200 font-medium flex items-center gap-3">
                       <i className="fa-solid fa-recycle text-orange-500 w-5"></i> Recycle Bin 
                       {trash.length > 0 && <span className="ml-1 bg-orange-100 dark:bg-orange-900/30 text-orange-600 text-[10px] px-1.5 py-0.5 rounded-full font-bold">{trash.length}</span>}
                   </span>
                   <i className="fa-solid fa-chevron-right text-xs text-slate-400"></i>
                </div>

                <div onClick={handleExportCSV} className="p-4 border-b border-slate-100 dark:border-slate-700 flex items-center justify-between hover:bg-slate-50 dark:hover:bg-slate-700/50 cursor-pointer">
                   <span className="text-slate-700 dark:text-slate-200 font-medium flex items-center gap-3">
                       <i className="fa-solid fa-file-excel text-green-500 w-5"></i> Export to Excel (CSV)
                   </span>
                   <i className="fa-solid fa-download text-xs text-slate-400"></i>
                </div>

                <div onClick={handleExportJSONBackup} className="p-4 border-b border-slate-100 dark:border-slate-700 flex items-center justify-between hover:bg-slate-50 dark:hover:bg-slate-700/50 cursor-pointer">
                   <span className="text-slate-700 dark:text-slate-200 font-medium flex items-center gap-3">
                       <i className="fa-solid fa-database text-blue-400 w-5"></i> System Backup (JSON)
                   </span>
                   <i className="fa-solid fa-file-export text-xs text-slate-400"></i>
                </div>

                <div className="p-4 border-b border-slate-100 dark:border-slate-700 flex items-center justify-between hover:bg-slate-50 dark:hover:bg-slate-700/50 cursor-pointer relative">
                   <span className="text-slate-700 dark:text-slate-200 font-medium flex items-center gap-3">
                       <i className="fa-solid fa-upload text-purple-500 w-5"></i> Restore Data
                   </span>
                   <input type="file" accept=".json" onChange={handleImportJSON} className="absolute inset-0 opacity-0 cursor-pointer" />
                   <i className="fa-solid fa-file-import text-xs text-slate-400"></i>
                </div>

                 <div onClick={() => { if(window.confirm('Reset ALL data?')) storageService.clearData(); window.location.reload(); }} className="p-4 flex items-center justify-between hover:bg-red-50 dark:hover:bg-red-900/10 cursor-pointer">
                   <span className="text-red-500 font-medium flex items-center gap-3">
                       <i className="fa-solid fa-trash-can w-5"></i> Factory Reset
                   </span>
                </div>
             </div>

             <Button variant="secondary" fullWidth onClick={handleLogout} className="bg-white dark:bg-slate-800 border-none shadow-sm text-slate-500 dark:text-slate-400 mt-4">
               Log Out
             </Button>
          </div>
        )}

      </main>

      <BottomNav currentView={currentView === 'trash' ? 'settings' : currentView} onChangeView={setCurrentView} onAddClick={() => { setEditingTransaction(null); setIsEntryModalOpen(true); }} />

      <EntryModal 
        isOpen={isEntryModalOpen} 
        onClose={() => setIsEntryModalOpen(false)} 
        onSave={handleSaveTransaction}
        initialData={editingTransaction}
        categories={editingTransaction ? categories[editingTransaction.type] : categories['expense']} 
      />
      
      {isCategoryManagerOpen && (
        <CategoryManager categories={categories} onUpdate={(c) => { storageService.saveCategories(c); setRefreshTrigger(p => p+1); }} onClose={() => setIsCategoryManagerOpen(false)} />
      )}
    </div>
  );
};

export default App;
