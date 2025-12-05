
import React, { useState } from 'react';
import { Tab } from '../types';
import { LayoutDashboard, ShoppingBag, PieChart, Package, Sparkles, Menu, Footprints, Tag, PenTool, Palette } from 'lucide-react';

interface LayoutProps {
  activeTab: Tab;
  onTabChange: (tab: Tab) => void;
  children: React.ReactNode;
}

const Layout: React.FC<LayoutProps> = ({ activeTab, onTabChange, children }) => {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const menuItems = [
    { id: Tab.DASHBOARD, label: 'Painel Geral', icon: LayoutDashboard },
    { id: Tab.MODELS, label: 'Modelos', icon: Tag },
    { id: Tab.INVENTORY, label: 'Materiais', icon: Package },
    { id: Tab.DESIGN_STUDIO, label: 'Estúdio de Design', icon: Palette },
    { id: Tab.LOGO_CREATOR, label: 'Criador de Logo', icon: PenTool },
    { id: Tab.AI_ASSISTANT, label: 'Consultora IA', icon: Sparkles },
  ];

  return (
    <div className="flex h-screen bg-gray-50 font-sans overflow-hidden">
      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <div 
          className="fixed inset-0 bg-black bg-opacity-50 z-20 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside className={`
        fixed inset-y-0 left-0 z-30 w-64 bg-slate-900 text-white transform transition-transform duration-300 ease-in-out lg:translate-x-0 lg:static lg:inset-auto shadow-xl
        ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}
      `}>
        <div className="flex items-center gap-3 p-6 border-b border-slate-800">
          <div className="bg-gradient-to-br from-pink-500 to-rose-600 p-2 rounded-lg">
            <Footprints size={24} className="text-white" />
          </div>
          <div>
            <h1 className="font-bold text-lg tracking-tight">Sapataria Pro</h1>
            <p className="text-xs text-slate-400">Gestão Inteligente</p>
          </div>
        </div>

        <nav className="p-4 space-y-2 mt-4">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => {
                  onTabChange(item.id);
                  setSidebarOpen(false);
                }}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200 ${
                  isActive 
                    ? 'bg-primary-600 text-white shadow-lg shadow-primary-900/20' 
                    : 'text-slate-400 hover:bg-slate-800 hover:text-white'
                }`}
              >
                <Icon size={20} />
                <span className="font-medium">{item.label}</span>
                {item.id === Tab.AI_ASSISTANT && (
                    <span className="ml-auto flex h-2 w-2">
                        <span className="animate-ping absolute inline-flex h-2 w-2 rounded-full bg-pink-400 opacity-75"></span>
                        <span className="relative inline-flex rounded-full h-2 w-2 bg-pink-500"></span>
                    </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="absolute bottom-0 left-0 right-0 p-6 border-t border-slate-800">
           <div className="flex items-center gap-3">
             <div className="w-10 h-10 rounded-full bg-slate-700 flex items-center justify-center text-slate-300 font-bold">U</div>
             <div>
                <p className="text-sm font-medium text-white">Usuário Admin</p>
                <p className="text-xs text-slate-500">Oficina Principal</p>
             </div>
           </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Header */}
        <header className="bg-white border-b border-gray-200 h-16 flex items-center justify-between px-4 lg:px-10">
          <button 
            className="lg:hidden p-2 -ml-2 text-gray-600 hover:bg-gray-100 rounded-md"
            onClick={() => setSidebarOpen(true)}
          >
            <Menu size={24} />
          </button>
          
          <h2 className="text-lg md:text-xl font-semibold text-gray-800 lg:ml-0 ml-2 truncate">
            {activeTab === Tab.AI_ASSISTANT ? 'Assistente Inteligente' : activeTab}
          </h2>

          <div className="flex items-center gap-4">
            <span className="text-xs md:text-sm text-gray-500 hidden sm:inline-block">
                {new Date().toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' })}
            </span>
          </div>
        </header>

        {/* Content Body - Optimized padding for mobile */}
        <div className="flex-1 overflow-auto p-4 md:p-6 lg:p-10 scroll-smooth bg-gray-50">
          <div className="max-w-7xl mx-auto pb-10">
             {children}
          </div>
        </div>
      </main>
    </div>
  );
};

export default Layout;
