import React, { useState } from 'react';
import { User } from '../types';
import { ADMIN_CREDENTIALS } from '../constants';
import { User as UserIcon, ShieldCheck, ArrowRight } from 'lucide-react';

interface AuthProps {
  onLogin: (user: User) => void;
}

export const Auth: React.FC<AuthProps> = ({ onLogin }) => {
  const [mode, setMode] = useState<'USER' | 'ADMIN'>('USER');
  const [badgeId, setBadgeId] = useState('');
  const [adminUser, setAdminUser] = useState('');
  const [adminPass, setAdminPass] = useState('');
  const [error, setError] = useState('');

  const handleUserLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!badgeId.trim()) {
      setError('Please enter your Badge ID');
      return;
    }
    onLogin({ id: badgeId.trim(), role: 'USER' });
  };

  const handleAdminLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (adminUser === ADMIN_CREDENTIALS.username && adminPass === ADMIN_CREDENTIALS.password) {
      onLogin({ id: 'admin', role: 'ADMIN', name: 'Administrator' });
    } else {
      setError('Invalid admin credentials');
    }
  };

  return (
    <div className="min-h-screen bg-slate-100 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-md overflow-hidden flex flex-col">
        <div className="p-8 bg-indigo-600 text-center">
            <h1 className="text-3xl font-bold text-white mb-2">SmartPark SST</h1>
            <p className="text-indigo-100 text-sm">Employee Parking Management</p>
        </div>
        
        <div className="flex border-b">
          <button
            className={`flex-1 py-4 text-sm font-medium flex justify-center items-center ${mode === 'USER' ? 'text-indigo-600 border-b-2 border-indigo-600 bg-indigo-50' : 'text-slate-500 hover:text-slate-700'}`}
            onClick={() => { setMode('USER'); setError(''); }}
          >
            <UserIcon size={18} className="mr-2" /> Employee Login
          </button>
          <button
            className={`flex-1 py-4 text-sm font-medium flex justify-center items-center ${mode === 'ADMIN' ? 'text-indigo-600 border-b-2 border-indigo-600 bg-indigo-50' : 'text-slate-500 hover:text-slate-700'}`}
            onClick={() => { setMode('ADMIN'); setError(''); }}
          >
            <ShieldCheck size={18} className="mr-2" /> Admin Portal
          </button>
        </div>

        <div className="p-8">
          {error && (
            <div className="mb-4 p-3 bg-red-50 text-red-700 rounded-md text-sm text-center">
              {error}
            </div>
          )}

          {mode === 'USER' ? (
            <form onSubmit={handleUserLogin} className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Badge ID</label>
                <input
                  type="text"
                  value={badgeId}
                  onChange={(e) => setBadgeId(e.target.value)}
                  className="w-full px-4 py-3 rounded-lg border border-slate-300 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition"
                  placeholder="Enter your Badge ID"
                  autoFocus
                />
              </div>
              <button
                type="submit"
                className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3 rounded-lg transition-all flex justify-center items-center"
              >
                Access Dashboard <ArrowRight size={18} className="ml-2" />
              </button>
            </form>
          ) : (
            <form onSubmit={handleAdminLogin} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Username</label>
                <input
                  type="text"
                  value={adminUser}
                  onChange={(e) => setAdminUser(e.target.value)}
                  className="w-full px-4 py-3 rounded-lg border border-slate-300 focus:ring-2 focus:ring-indigo-500 outline-none"
                  placeholder="admin"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Password</label>
                <input
                  type="password"
                  value={adminPass}
                  onChange={(e) => setAdminPass(e.target.value)}
                  className="w-full px-4 py-3 rounded-lg border border-slate-300 focus:ring-2 focus:ring-indigo-500 outline-none"
                  placeholder="••••••••"
                />
              </div>
              <button
                type="submit"
                className="w-full bg-slate-800 hover:bg-slate-900 text-white font-bold py-3 rounded-lg transition-all flex justify-center items-center"
              >
                Login as Admin
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
