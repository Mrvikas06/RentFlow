import React from 'react';
import { useRentFlow } from '../../context/RentFlowContext';
import { RentFlowLogo } from '../common/RentFlowLogo';
import {
  LayoutDashboard,
  Building2,
  Users2,
  DoorOpen,
  UserCheck,
  Receipt,
  Zap,
  CreditCard,
  AlertCircle,
  BarChart3,
  Settings,
  ChevronLeft,
  ChevronRight,
  ShieldCheck,
} from 'lucide-react';

export const Sidebar: React.FC = () => {
  const {
    activeScreen,
    setActiveScreen,
    isSidebarCollapsed,
    setIsSidebarCollapsed,
    pendingDues,
  } = useRentFlow();

  const navItems = [
    { id: 'dashboard', label: 'Main Dashboard', icon: LayoutDashboard },
    { id: 'buildings', label: 'Buildings', icon: Building2 },
    { id: 'owners', label: 'Property Owners', icon: Users2 },
    { id: 'rooms', label: 'Rooms', icon: DoorOpen },
    { id: 'tenants', label: 'Tenants', icon: UserCheck },
    { id: 'rent', label: 'Rent & Payments', icon: Receipt },
    { id: 'electricity', label: 'Meter Electricity', icon: Zap },
    {
      id: 'dues',
      label: 'Pending Dues',
      icon: AlertCircle,
      badge: pendingDues.length > 0 ? pendingDues.length : undefined,
      badgeColor: 'bg-rose-600',
    },
    { id: 'reports', label: 'Reports & Analytics', icon: BarChart3 },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  return (
    <aside
      className={`fixed top-0 left-0 bottom-0 bg-[#191719] text-white z-40 transition-all duration-300 ease-in-out border-r border-[#242124] flex flex-col justify-between ${
        isSidebarCollapsed ? 'w-20' : 'w-64'
      }`}
    >
      {/* Top Branding */}
      <div>
        <div className="h-16 px-4 flex items-center justify-between border-b border-[#242124]">
          <div className="flex items-center gap-3 overflow-hidden">
            {/* RentFlow Logo Icon */}
            <div className="w-10 h-10 rounded-xl overflow-hidden shadow-md flex-shrink-0 bg-[#830000] p-1 border border-red-500/30 flex items-center justify-center">
              <RentFlowLogo className="w-full h-full object-contain" />
            </div>
            {!isSidebarCollapsed && (
              <div className="flex flex-col">
                <span className="font-extrabold text-lg tracking-tight text-white flex items-center gap-1.5">
                  Rent<span className="text-[#830000] drop-shadow-sm">Flow</span>
                </span>
                <span className="text-[10px] uppercase font-semibold text-neutral-400 tracking-wider">
                  Property SaaS
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Navigation Menu */}
        <nav className="p-3 space-y-1 overflow-y-auto max-h-[calc(100vh-140px)]">
          {!isSidebarCollapsed && (
            <div className="px-3 pt-2 pb-1 text-[11px] font-bold text-neutral-500 uppercase tracking-wider">
              Management
            </div>
          )}

          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeScreen === item.id;

            return (
              <button
                key={item.id}
                onClick={() => setActiveScreen(item.id)}
                title={isSidebarCollapsed ? item.label : undefined}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl font-medium text-sm transition-all duration-150 group relative ${
                  isActive
                    ? 'bg-[#830000] text-white shadow-md'
                    : 'text-neutral-400 hover:text-white hover:bg-[#242124]'
                }`}
              >
                <Icon
                  className={`w-5 h-5 flex-shrink-0 transition-transform group-hover:scale-105 ${
                    isActive ? 'text-white' : 'text-neutral-400 group-hover:text-white'
                  }`}
                />

                {!isSidebarCollapsed && (
                  <span className="flex-1 text-left truncate">{item.label}</span>
                )}

                {!isSidebarCollapsed && item.badge && (
                  <span
                    className={`px-1.5 py-0.5 rounded-full text-[11px] font-bold text-white ${
                      item.badgeColor || 'bg-neutral-700'
                    }`}
                  >
                    {item.badge}
                  </span>
                )}

                {/* Collapsed view indicator dot for badge */}
                {isSidebarCollapsed && item.badge && (
                  <span className="absolute top-2 right-2 w-2 h-2 rounded-full bg-rose-500" />
                )}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Footer / Toggle & System Info */}
      <div className="p-3 border-t border-[#242124] bg-[#161416]">
        <div className="flex items-center justify-between">
          {!isSidebarCollapsed && (
            <div className="flex items-center gap-2 text-xs text-neutral-400 px-2">
              <ShieldCheck className="w-4 h-4 text-emerald-500" />
              <span>Owner Mode (Active)</span>
            </div>
          )}
          <button
            onClick={() => setIsSidebarCollapsed((prev) => !prev)}
            aria-label={isSidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            className="p-2 rounded-lg text-neutral-400 hover:text-white hover:bg-[#242124] transition-colors mx-auto"
          >
            {isSidebarCollapsed ? (
              <ChevronRight className="w-5 h-5" />
            ) : (
              <ChevronLeft className="w-5 h-5" />
            )}
          </button>
        </div>
      </div>
    </aside>
  );
};

