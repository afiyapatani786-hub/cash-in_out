import React from 'react';
import { View } from '../types';

interface BottomNavProps {
  currentView: View;
  onChangeView: (view: View) => void;
  onAddClick: () => void;
}

export const BottomNav: React.FC<BottomNavProps> = ({ currentView, onChangeView, onAddClick }) => {
  const navItemClass = (view: View) => 
    `flex flex-col items-center justify-center flex-1 py-3 transition-all duration-300 ${
      currentView === view 
        ? 'text-blue-600 dark:text-blue-400 scale-105 font-bold' 
        : 'text-gray-400 dark:text-slate-500 hover:text-gray-600 dark:hover:text-slate-400'
    }`;

  const iconClass = (view: View) => 
    `text-xl mb-1 transition-transform duration-300 ${
        currentView === view ? '-translate-y-1' : ''
    }`;

  return (
    <div className="fixed bottom-0 left-0 right-0 bg-white dark:bg-slate-900 border-t border-gray-200 dark:border-slate-800 shadow-[0_-5px_15px_rgba(0,0,0,0.05)] pb-safe z-40 glass">
      <div className="max-w-md mx-auto flex items-center justify-between px-6 h-[80px] pb-2">
        
        {/* Navigation Group (Left) */}
        <div className="flex items-center gap-6 flex-1 mr-4">
            <button onClick={() => onChangeView('dashboard')} className={navItemClass('dashboard')}>
              <i className={`fa-solid fa-house ${iconClass('dashboard')}`}></i>
              <span className="text-[10px]">Home</span>
            </button>

            <button onClick={() => onChangeView('reports')} className={navItemClass('reports')}>
              <i className={`fa-solid fa-chart-pie ${iconClass('reports')}`}></i>
              <span className="text-[10px]">Reports</span>
            </button>

            <button onClick={() => onChangeView('settings')} className={navItemClass('settings')}>
              <i className={`fa-solid fa-gear ${iconClass('settings')}`}></i>
              <span className="text-[10px]">Settings</span>
            </button>
        </div>

        {/* Floating Action Button (Right Side) */}
        <div className="relative -mt-6">
          <button 
            onClick={onAddClick}
            className="w-14 h-14 bg-blue-600 hover:bg-blue-700 dark:bg-blue-500 dark:hover:bg-blue-400 rounded-2xl flex items-center justify-center text-white shadow-lg shadow-blue-600/30 dark:shadow-blue-500/30 hover:scale-105 active:scale-95 transition-all"
          >
            <i className="fa-solid fa-plus text-xl"></i>
          </button>
        </div>

      </div>
    </div>
  );
};
