import React from 'react';
import { useAuth } from '../context/AuthContext';
import { LogOut, User, Activity } from 'lucide-react';

export const Navbar: React.FC = () => {
  const { user, logout } = useAuth();

  if (!user) return null;

  return (
    <header className="h-16 border-b border-dark-800 bg-dark-900/50 backdrop-blur-md px-6 flex items-center justify-between sticky top-0 z-40">
      <div className="flex items-center gap-2">
        <Activity className="w-4 h-4 text-green-500 animate-ping" />
        <span className="text-xs text-dark-400 font-medium">Server Connected (Local: 5196)</span>
      </div>

      <div className="flex items-center gap-4">
        <div className="flex items-center gap-2 bg-dark-800 px-3 py-1.5 rounded-full border border-dark-700/50">
          <User className="w-4 h-4 text-brand-500" />
          <span className="text-xs font-semibold text-dark-200">
            {user.role} mode
          </span>
        </div>

        <button
          onClick={logout}
          className="flex items-center gap-2 px-3.5 py-1.5 rounded-xl text-xs font-semibold bg-red-950/30 text-red-400 border border-red-900/30 hover:bg-red-900/20 transition-all duration-200"
        >
          <LogOut className="w-3.5 h-3.5" />
          Sign Out
        </button>
      </div>
    </header>
  );
};
export default Navbar;
