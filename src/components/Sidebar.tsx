import React from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { 
  LayoutDashboard, 
  Boxes, 
  ShoppingBag, 
  Hammer, 
  TrendingUp,
  FolderOpen
} from 'lucide-react';

export const Sidebar: React.FC = () => {
  const { user } = useAuth();
  
  if (!user) return null;

  const hasRole = (roles: string[]) => roles.includes(user.role) || user.role === 'Admin';

  const menuItems = [
    {
      to: '/',
      label: 'Dashboard',
      icon: LayoutDashboard,
      show: true,
    },
    {
      to: '/inventory',
      label: 'Inventory',
      icon: Boxes,
      show: hasRole(['InventoryManager', 'ProductionManager', 'SalesManager']),
    },
    {
      to: '/procurement',
      label: 'Procurement',
      icon: ShoppingBag,
      show: hasRole(['ProcurementManager']),
    },
    {
      to: '/production',
      label: 'Production',
      icon: Hammer,
      show: hasRole(['ProductionManager']),
    },
    {
      to: '/sales',
      label: 'Sales Orders',
      icon: TrendingUp,
      show: hasRole(['SalesManager']),
    },
  ];

  return (
    <aside className="w-64 bg-dark-900 border-r border-dark-800 flex flex-col h-screen sticky top-0">
      <div className="p-6 border-b border-dark-800 flex items-center gap-3">
        <FolderOpen className="w-8 h-8 text-brand-500 animate-pulse" />
        <div>
          <h1 className="font-bold text-lg leading-tight tracking-wider bg-gradient-to-r from-brand-500 to-indigo-400 bg-clip-text text-transparent">
            MMS SYSTEMS
          </h1>
          <span className="text-xs text-dark-500">Furniture Manufacture</span>
        </div>
      </div>

      <nav className="flex-1 px-4 py-6 space-y-1 overflow-y-auto">
        {menuItems.map(
          (item) =>
            item.show && (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200 ${
                    isActive
                      ? 'bg-brand-600 text-white shadow-lg shadow-brand-600/30'
                      : 'text-dark-300 hover:bg-dark-800 hover:text-white'
                  }`
                }
              >
                <item.icon className="w-5 h-5 flex-shrink-0" />
                {item.label}
              </NavLink>
            )
        )}
      </nav>

      <div className="p-4 border-t border-dark-800 bg-dark-950/50">
        <div className="flex items-center gap-3 px-2 py-1">
          <div className="w-10 h-10 rounded-full bg-brand-900/50 border border-brand-500/30 flex items-center justify-center font-bold text-brand-500 text-sm">
            {user.username.slice(0, 2).toUpperCase()}
          </div>
          <div className="overflow-hidden">
            <h4 className="font-semibold text-sm text-dark-100 truncate">
              {user.username}
            </h4>
            <p className="text-xs text-brand-500 truncate">{user.role}</p>
          </div>
        </div>
      </div>
    </aside>
  );
};
export default Sidebar;
