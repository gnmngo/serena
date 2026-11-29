'use client';
import { Menu, User } from 'lucide-react';
import { UniversalSearch } from './UniversalSearch';
import { AdminNotifications } from './AdminNotifications';

export function AdminHeader({ user, onMenuClick }) {
  return (
    <header className="h-16 bg-white border-b border-gray-200 flex items-center justify-between px-4 sm:px-6 sticky top-0 z-20">
      <div className="flex items-center gap-4">
        <button
          type="button"
          onClick={onMenuClick}
          aria-label="Open menu"
          className="lg:hidden text-gray-500 hover:text-gray-700"
        >
          <Menu className="w-6 h-6" />
        </button>
        <div className="relative hidden sm:block">
          <UniversalSearch />
        </div>
      </div>

      <div className="flex items-center gap-4">
        <AdminNotifications />

        <div className="h-8 w-px bg-gray-200 mx-2"></div>

        <div className="flex items-center gap-3">
          <div className="text-right hidden sm:block">
            <div className="text-sm font-bold text-gray-900">{user?.name || 'Administrator'}</div>
            <div className="text-xs text-gray-500">{user?.roleLabel || ''}</div>
          </div>
          <div className="w-9 h-9 bg-primary/10 text-primary rounded-full flex items-center justify-center font-bold">
            <User className="w-5 h-5" />
          </div>
        </div>
      </div>
    </header>
  );
}
