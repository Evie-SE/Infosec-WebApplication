import { useState } from 'react';
import {
  LayoutGrid,
  BookOpen,
  FileText,
  ChevronRight,
  PanelLeftClose
} from 'lucide-react';

const primaryNav = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutGrid, hasChevron: true },
  { id: 'products', label: 'Product', icon: BookOpen, hasChevron: true },
  { id: 'inventory-report', label: 'Inventory Report', icon: FileText, hasChevron: true },
];


export default function Sidebar({ initialActiveItem = 'dashboard', onChange, onLogout }) {
  const [activeItem, setActiveItem] = useState(initialActiveItem);

  const handleItemClick = (itemId) => {
    setActiveItem(itemId);
    if (onChange) onChange(itemId);
  };

  return (
    <div className="h-full shrink-0 bg-slate-100">
      <aside className="flex h-full w-64 flex-col justify-between border-r border-slate-200 bg-white p-4 text-slate-400 shadow-sm select-none font-sans">
        {/* Top Header & Main Navigation */}
        <div className="space-y-0">
          {/* Brand Header */}
          <div className="relative flex items-center pt-1">
            <img
              src="/shoes-store-logo.png"
              alt="Shoes Store"
              className="mb-5 ml-6 h-[40px] w-[150px] object-contain"
            />

            <button className="absolute right-0 top-1 text-slate-400 hover:text-slate-600 transition-colors p-1 rounded-md">
              <PanelLeftClose className="w-5 h-5 stroke-[1.75]" />
            </button>
          </div>

          {/* Main Navigation List */}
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
                    <ChevronRight
                      className={`w-4 h-4 stroke-[1.75] ${
                        isActive ? 'text-white' : 'text-slate-300'
                      }`}
                    />
                  )}
                </button>
              );
            })}
          </nav>
        </div>

       
      </aside>
    </div>
  );
}
