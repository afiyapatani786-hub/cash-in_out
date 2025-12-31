import React, { useState } from 'react';
import { Button } from './Button';
import { APP_NAME } from '../constants';

interface LoginProps {
  onLogin: (username: string) => void;
}

export const Login: React.FC<LoginProps> = ({ onLogin }) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setTimeout(() => {
      onLogin(username);
      setIsLoading(false);
    }, 800);
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-slate-900 p-6 relative overflow-hidden">
      {/* Background Ambience */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden z-0">
          <div className="absolute -top-40 -left-40 w-96 h-96 bg-blue-600/20 rounded-full blur-[100px]"></div>
          <div className="absolute top-1/2 -right-40 w-80 h-80 bg-purple-600/20 rounded-full blur-[100px]"></div>
      </div>

      <div className="w-full max-w-md bg-slate-800/80 backdrop-blur-xl border border-slate-700 rounded-3xl shadow-2xl p-8 z-10 animate-fade-in">
        <div className="text-center mb-10">
          <div className="w-20 h-20 bg-blue-600 text-white rounded-2xl flex items-center justify-center text-3xl mx-auto mb-6 shadow-lg shadow-blue-500/30 transform rotate-3">
            <i className="fa-solid fa-wallet"></i>
          </div>
          <h1 className="text-3xl font-extrabold text-white tracking-tight">{APP_NAME}</h1>
          <p className="text-slate-400 text-sm mt-2 font-medium">Premium Finance Intelligence</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Username</label>
            <input 
              type="text" 
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full px-4 py-3.5 bg-slate-900/50 border border-slate-700 rounded-xl text-white placeholder-slate-500 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all"
              placeholder="Enter your name"
              required 
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Password</label>
            <input 
              type="password" 
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-4 py-3.5 bg-slate-900/50 border border-slate-700 rounded-xl text-white placeholder-slate-500 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all"
              placeholder="••••••••"
              required 
            />
          </div>
          
          <Button type="submit" fullWidth disabled={isLoading} className="bg-blue-600 hover:bg-blue-500 text-white py-4 text-lg shadow-lg shadow-blue-900/50">
            {isLoading ? <i className="fa-solid fa-circle-notch fa-spin"></i> : "Access Dashboard"}
          </Button>
        </form>
        
        <div className="mt-10 pt-6 border-t border-slate-700/50 text-center">
             <p className="text-xs text-slate-500">Masterpiece Engineered by</p>
             <p className="text-sm font-bold bg-gradient-to-r from-pink-500 to-purple-500 bg-clip-text text-transparent mt-1">Deada's Queen ❣️</p>
        </div>
      </div>
    </div>
  );
};
