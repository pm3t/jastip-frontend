import React from 'react';
import { useLocation } from 'react-router-dom';
import { useAuthStore } from '../../stores/authStore';
import { TiBell } from 'react-icons/ti';

const Topbar: React.FC = () => {
  const user = useAuthStore((state) => state.user);
  const location = useLocation();

  const getPageTitle = () => {
    const path = location.pathname;
    if (path.startsWith('/dashboard')) return 'Dashboard';
    if (path.startsWith('/orders')) return 'Daftar Pesanan';
    if (path.startsWith('/trips')) return 'Jadwal Perjalanan';
    if (path.startsWith('/customers')) return 'Kelola Customer';
    if (path.startsWith('/invoices')) return 'Tagihan Belanja';
    if (path.startsWith('/settings')) return 'Pengaturan';
    return 'JasTip';
  };

  return (
    <header className="h-16 bg-white border-b border-gray-200 flex items-center justify-between px-8 sticky top-0 z-10">
      {/* Title */}
      <h1 className="text-lg font-bold text-gray-800 tracking-tight">
        {getPageTitle()}
      </h1>

      {/* User Actions */}
      <div className="flex items-center space-x-6">
        {/* Notification Button */}
        <button className="text-gray-400 hover:text-gray-600 relative p-1 rounded-full hover:bg-gray-50 transition duration-150">
          <TiBell className="text-2xl" />
          <span className="absolute top-1.5 right-1.5 block h-2 w-2 rounded-full bg-red-500 ring-2 ring-white" />
        </button>

        {/* User Profile */}
        <div className="flex items-center space-x-3">
          <div className="text-right">
            <p className="text-sm font-semibold text-gray-800">{user?.name || 'Guest'}</p>
            <p className="text-xs font-medium text-gray-500 capitalize">{user?.role || 'User'}</p>
          </div>
          {/* Avatar (Initials) */}
          <div className="h-9 w-9 rounded-full bg-primary-light text-primary border border-primary/20 flex items-center justify-center font-bold text-sm">
            {user?.name ? user.name.charAt(0).toUpperCase() : 'G'}
          </div>
        </div>
      </div>
    </header>
  );
};

export default Topbar;
