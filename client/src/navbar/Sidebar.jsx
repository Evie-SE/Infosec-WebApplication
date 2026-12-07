import { useState } from 'react';
import {
  LayoutGrid,
  BookOpen,
  FileText,
  ChevronRight,
  PanelLeftClose,
  LogOut,
} from 'lucide-react';
import logo from '../assets/logo-transparent.png';

const primaryNav = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutGrid, hasChevron: true },
  { id: 'products', label: 'Product', icon: BookOpen, hasChevron: true },
  { id: 'inventory-report', label: 'Inventory Report', icon: FileText, hasChevron: true },
];

export default function Sidebar({ initialActiveItem = 'dashboard', onChange, onLogout, user }) {
  const [activeItem, setActiveItem] = useState(initialActiveItem);

  const handleItemClick = (itemId) => {
    setActiveItem(itemId);
    if (onChange) onChange(itemId);
  };

  return (
    <div className="h-full shrink-0 bg-slate-100">
      <aside className="flex h-full w-64 flex-col justify-between border-r border-slate-200 bg-white p-4 text-slate-400 shadow-sm select-none font-sans">
        <div className="space-y-0">
          <div className="mb-4 flex items-center justify-between px-1 pt-2">
            <img
              src={logo}
              alt="Sole Labs"
              className="h-10 w-[132px] object-contain object-left"
            />
            <button className="shrink-0 rounded-md p-1 text-slate-400 transition-colors hover:text-slate-600" aria-label="Collapse sidebar">
              <PanelLeftClose className="w-5 h-5 stroke-[1.75]" />
            </button>
          </div>

          <nav className="space-y-1">
            {primaryNav.map((item) => {
              const Icon = item.icon;
              const isActive = activeItem === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => handleItemClick(item.id)}
                  className={`w-full flex items-center justify-between px-3.5 py-3 rounded-xl text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-slate-900 text-white shadow-sm'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <Icon className={`w-4 h-4 stroke-[1.75] ${isActive ? 'text-white' : 'text-slate-400'}`} />
                    <span>{item.label}</span>
                  </div>
                  {item.hasChevron && (
                    <ChevronRight className={`w-4 h-4 stroke-[1.75] ${isActive ? 'text-white' : 'text-slate-300'}`} />
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        <div className="border-t border-slate-200 pt-4">
          {user && (
            <div className="mb-3 px-2">
              <p className="truncate text-sm font-medium text-slate-700">{user.username || 'User'}</p>
              <p className="truncate text-xs text-slate-400" title={user.email}>{user.email}</p>
            </div>
          )}
          <button
            type="button"
            onClick={onLogout}
            className="flex w-full items-center gap-3 rounded-xl px-3.5 py-3 text-sm font-medium text-slate-600 transition-colors hover:bg-rose-50 hover:text-rose-700"
          >
            <LogOut className="h-4 w-4 stroke-[1.75]" />
            <span>Log out</span>
          </button>
        </div>
      </aside>
    </div>
  );
}
