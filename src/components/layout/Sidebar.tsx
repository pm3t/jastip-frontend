import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuthStore } from '../../stores/authStore';
import {
  TiHome,
  TiClipboard,
  TiGroup,
  TiPlane,
  TiDocumentText,
  TiCog,
  TiPower,
} from 'react-icons/ti';

const Sidebar: React.FC = () => {
  const logout = useAuthStore((state) => state.logout);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const navItems = [
    { to: '/dashboard', label: 'Dashboard', icon: TiHome },
    { to: '/orders', label: 'Pesanan', icon: TiClipboard },
    { to: '/trips', label: 'Perjalanan', icon: TiPlane },
    { to: '/customers', label: 'Customer', icon: TiGroup },
    { to: '/invoices', label: 'Tagihan', icon: TiDocumentText },
    { to: '/settings', label: 'Pengaturan', icon: TiCog },
  ];

  return (
    <aside className="w-64 bg-white border-r border-gray-200 flex flex-col h-screen sticky top-0">
      {/* Brand logo area */}
      <div className="h-16 flex items-center px-6 border-b border-gray-200">
        <span className="text-xl font-bold text-primary tracking-tight">JasTip</span>
      </div>

      {/* Nav links */}
      <nav className="flex-1 px-4 py-6 space-y-1 overflow-y-auto">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `flex items-center space-x-3 px-4 py-3 rounded-[8px] text-sm font-medium transition duration-200 ${
                  isActive
                    ? 'bg-primary-light text-primary border-l-4 border-primary rounded-l-none'
                    : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                }`
              }
            >
              <Icon className="text-xl" />
              <span>{item.label}</span>
            </NavLink>
          );
        })}
      </nav>

      {/* Logout button at the bottom */}
      <div className="p-4 border-t border-gray-200">
        <button
          onClick={handleLogout}
          className="flex items-center space-x-3 w-full px-4 py-3 text-sm font-medium text-red-600 hover:bg-red-50 rounded-[8px] transition duration-200"
        >
          <TiPower className="text-xl" />
          <span>Keluar</span>
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
