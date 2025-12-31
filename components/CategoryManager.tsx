import React, { useState } from 'react';
import { CategoryMap } from '../types';
import { Button } from './Button';

interface CategoryManagerProps {
  categories: CategoryMap;
  onUpdate: (newCategories: CategoryMap) => void;
  onClose: () => void;
}

export const CategoryManager: React.FC<CategoryManagerProps> = ({ categories, onUpdate, onClose }) => {
  const [activeTab, setActiveTab] = useState<'income' | 'expense'>('expense');
  const [newCat, setNewCat] = useState('');

  const handleAdd = () => {
    if (!newCat.trim()) return;
    const updated = {
      ...categories,
      [activeTab]: [...categories[activeTab], newCat.trim()]
    };
    onUpdate(updated);
    setNewCat('');
  };

  const handleRemove = (cat: string) => {
    if (window.confirm(`Delete category "${cat}"?`)) {
      const updated = {
        ...categories,
        [activeTab]: categories[activeTab].filter(c => c !== cat)
      };
      onUpdate(updated);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-fade-in">
      <div className="bg-white dark:bg-slate-800 w-full max-w-md rounded-2xl p-6 shadow-2xl h-[500px] flex flex-col border border-gray-100 dark:border-slate-700">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-bold text-gray-800 dark:text-white">Manage Categories</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200">
            <i className="fa-solid fa-times text-xl"></i>
          </button>
        </div>

        {/* Tabs */}
        <div className="flex bg-gray-100 dark:bg-slate-900 rounded-lg p-1 mb-4">
           <button 
             className={`flex-1 py-2 rounded-md text-sm font-bold ${activeTab === 'income' ? 'bg-white dark:bg-slate-800 text-green-600 dark:text-green-400 shadow-sm' : 'text-gray-500 dark:text-slate-500'}`}
             onClick={() => setActiveTab('income')}
           >
             Income
           </button>
           <button 
             className={`flex-1 py-2 rounded-md text-sm font-bold ${activeTab === 'expense' ? 'bg-white dark:bg-slate-800 text-red-600 dark:text-rose-400 shadow-sm' : 'text-gray-500 dark:text-slate-500'}`}
             onClick={() => setActiveTab('expense')}
           >
             Expense
           </button>
        </div>

        {/* Add Input */}
        <div className="flex gap-2 mb-4">
          <input 
            type="text" 
            value={newCat}
            onChange={(e) => setNewCat(e.target.value)}
            className="flex-1 px-4 py-2 border border-gray-200 dark:border-slate-600 bg-white dark:bg-slate-900 text-gray-800 dark:text-white rounded-lg focus:outline-none focus:border-blue-500"
            placeholder="New Category Name"
          />
          <button 
            onClick={handleAdd}
            className="bg-blue-600 text-white px-4 rounded-lg hover:bg-blue-700"
          >
            <i className="fa-solid fa-plus"></i>
          </button>
        </div>

        {/* List */}
        <div className="flex-1 overflow-y-auto space-y-2 no-scrollbar">
          {categories[activeTab].map((cat, idx) => (
            <div key={idx} className="flex justify-between items-center p-3 bg-gray-50 dark:bg-slate-900/50 rounded-lg border border-gray-100 dark:border-slate-700/50">
               <span className="text-gray-700 dark:text-slate-200 font-medium">{cat}</span>
               <button onClick={() => handleRemove(cat)} className="text-red-400 hover:text-red-600">
                 <i className="fa-solid fa-trash-can"></i>
               </button>
            </div>
          ))}
        </div>

        <div className="mt-4 pt-4 border-t border-gray-100 dark:border-slate-700">
           <Button variant="primary" fullWidth onClick={onClose} className="bg-blue-600 text-white">Done</Button>
        </div>
      </div>
    </div>
  );
};
