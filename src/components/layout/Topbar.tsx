import React, { useState, useRef, useEffect } from 'react';
import { useRentFlow } from '../../context/RentFlowContext';
import {
  Search,
  Building,
  Calendar,
  PlusCircle,
  CreditCard,
  Bell,
  Menu,
  CheckCircle,
  User,
  ExternalLink,
  X,
  Save,
  AlertCircle,
  Loader2,
} from 'lucide-react';
import { Modal } from '../common/Modal';

interface TopbarProps {
  onOpenRecordPayment: () => void;
  onOpenAddTenant: () => void;
}

export const Topbar: React.FC<TopbarProps> = ({
  onOpenRecordPayment,
  onOpenAddTenant,
}) => {
  const {
    buildings,
    selectedBuildingId,
    setSelectedBuildingId,
    selectedMonth,
    setSelectedMonth,
    globalSearchQuery,
    setGlobalSearchQuery,
    isSidebarCollapsed,
    setIsSidebarCollapsed,
    pendingDues,
    tenants,
    rooms,
    setSelectedTenantForDrawer,
    setActiveScreen,
    userSettings,
    saveStatus,
    lastSavedAt,
    saveNow,
    dbPath,
  } = useRentFlow();

  const [showSearchResults, setShowSearchResults] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const searchRef = useRef<HTMLDivElement>(null);
  const notifRef = useRef<HTMLDivElement>(null);

  // Close dropdowns on outside click
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setShowSearchResults(false);
      }
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setShowNotifications(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const searchResults = React.useMemo(() => {
    if (!globalSearchQuery.trim() || globalSearchQuery.length < 2) return null;
    const q = globalSearchQuery.toLowerCase().trim();

    const matchedTenants = tenants.filter(
      (t) =>
        t.name.toLowerCase().includes(q) ||
        t.id.toLowerCase().includes(q) ||
        t.phone.includes(q)
    );

    const matchedRooms = rooms.filter((r) => r.number.toLowerCase().includes(q));

    const matchedBuildings = buildings.filter((b) => b.name.toLowerCase().includes(q));

    return { matchedTenants, matchedRooms, matchedBuildings };
  }, [globalSearchQuery, tenants, rooms, buildings]);

  const availableMonths = React.useMemo(() => {
    const list = [];
    const now = new Date();
    const currentYear = now.getFullYear();
    const currentMonthVal = `${currentYear}-${String(now.getMonth() + 1).padStart(2, '0')}`;

    for (let m = 1; m <= 12; m++) {
      const d = new Date(currentYear, m - 1, 1);
      const val = `${currentYear}-${String(m).padStart(2, '0')}`;
      const label =
        d.toLocaleDateString('en-US', { month: 'long', year: 'numeric' }) +
        (val === currentMonthVal ? ' (Current)' : '');
      list.push({ value: val, label });
    }
    return list;
  }, []);

  return (
    <header className="sticky top-0 z-30 h-16 bg-[#18161a] border-b border-[#28252a] px-4 md:px-6 flex items-center justify-between gap-4 shadow-sm text-neutral-100">
      {/* Left side: Hamburger (mobile/collapse) & Global Search */}
      <div className="flex items-center gap-3 flex-1 max-w-xl">
        <button
          onClick={() => setIsSidebarCollapsed((prev) => !prev)}
          className="p-2 rounded-lg text-neutral-400 hover:text-white hover:bg-[#221f24] transition-colors md:flex"
          aria-label="Toggle Navigation"
        >
          <Menu className="w-5 h-5" />
        </button>

        {/* Global Search Bar */}
        <div ref={searchRef} className="relative flex-1">
          <div className="relative flex items-center">
            <Search className="w-4 h-4 text-neutral-500 absolute left-3 pointer-events-none" />
            <input
              type="text"
              value={globalSearchQuery}
              onChange={(e) => {
                setGlobalSearchQuery(e.target.value);
                setShowSearchResults(true);
              }}
              onFocus={() => setShowSearchResults(true)}
              placeholder="Search tenant name, ID, room no., building..."
              className="w-full pl-9 pr-8 py-2 bg-[#201d22] hover:bg-[#252228] focus:bg-[#221f24] text-xs md:text-sm text-neutral-100 placeholder-neutral-500 rounded-xl border border-[#2e2a32] focus:border-[#830000] focus:ring-2 focus:ring-[#830000]/20 outline-none transition-all"
            />
            {globalSearchQuery && (
              <button
                onClick={() => setGlobalSearchQuery('')}
                className="absolute right-2.5 p-1 text-neutral-500 hover:text-neutral-300"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Search Dropdown Popup */}
          {showSearchResults && searchResults && (
            <div className="absolute top-full left-0 right-0 mt-2 bg-[#18161a] rounded-xl shadow-2xl border border-[#2e2a32] py-2 z-50 max-h-80 overflow-y-auto">
              {searchResults.matchedTenants.length === 0 &&
                searchResults.matchedRooms.length === 0 &&
                searchResults.matchedBuildings.length === 0 && (
                  <div className="p-4 text-center text-xs text-neutral-500">
                    No records found for "{globalSearchQuery}"
                  </div>
                )}

              {searchResults.matchedTenants.length > 0 && (
                <div className="py-1">
                  <div className="px-3 py-1 text-[10px] font-bold text-neutral-400 uppercase tracking-wider">
                    Tenants
                  </div>
                  {searchResults.matchedTenants.slice(0, 4).map((t) => (
                    <button
                      key={t.id}
                      onClick={() => {
                        setSelectedTenantForDrawer(t);
                        setShowSearchResults(false);
                      }}
                      className="w-full px-3 py-2 text-left hover:bg-[#221f24] flex items-center justify-between group text-xs text-neutral-200"
                    >
                      <div>
                        <div className="font-semibold text-white">{t.name}</div>
                        <div className="text-[11px] text-neutral-400">
                          {t.id} • Room {rooms.find((r) => r.id === t.roomId)?.number || '—'}
                        </div>
                      </div>
                      <span className="text-[10px] font-medium text-red-400 group-hover:underline">
                        View Profile →
                      </span>
                    </button>
                  ))}
                </div>
              )}

              {searchResults.matchedRooms.length > 0 && (
                <div className="py-1 border-t border-[#28252a]">
                  <div className="px-3 py-1 text-[10px] font-bold text-neutral-400 uppercase tracking-wider">
                    Rooms
                  </div>
                  {searchResults.matchedRooms.slice(0, 4).map((r) => (
                    <button
                      key={r.id}
                      onClick={() => {
                        setActiveScreen('rooms');
                        setShowSearchResults(false);
                      }}
                      className="w-full px-3 py-2 text-left hover:bg-[#221f24] flex items-center justify-between text-xs text-neutral-200"
                    >
                      <div>
                        <span className="font-semibold text-white">Room {r.number}</span>
                        <span className="text-[11px] text-neutral-400 ml-2">
                          Floor {r.floor} • ₹{r.rent.toLocaleString('en-IN')}/mo
                        </span>
                      </div>
                      <span className="text-[11px] text-neutral-400 capitalize">{r.status}</span>
                    </button>
                  ))}
                </div>
              )}

              {searchResults.matchedBuildings.length > 0 && (
                <div className="py-1 border-t border-[#28252a]">
                  <div className="px-3 py-1 text-[10px] font-bold text-neutral-400 uppercase tracking-wider">
                    Buildings
                  </div>
                  {searchResults.matchedBuildings.slice(0, 3).map((b) => (
                    <button
                      key={b.id}
                      onClick={() => {
                        setSelectedBuildingId(b.id);
                        setActiveScreen('buildings');
                        setShowSearchResults(false);
                      }}
                      className="w-full px-3 py-2 text-left hover:bg-[#221f24] flex items-center justify-between text-xs text-neutral-200"
                    >
                      <span className="font-semibold text-white">{b.name}</span>
                      <span className="text-[11px] text-neutral-400">{b.totalRooms} Units</span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Right side: Building Selector, Billing Month, Quick Buttons, Notifs, Profile */}
      <div className="flex items-center gap-2 md:gap-3">
        {/* Building Selector */}
        <div className="hidden sm:flex items-center gap-1.5 bg-[#201d22] px-3 py-1.5 rounded-xl border border-[#2e2a32]">
          <Building className="w-3.5 h-3.5 text-neutral-400 flex-shrink-0" />
          <select
            value={selectedBuildingId}
            onChange={(e) => setSelectedBuildingId(e.target.value)}
            className="bg-transparent text-xs font-semibold text-neutral-200 outline-none cursor-pointer pr-1"
          >
            <option value="all" className="bg-[#18161a] text-neutral-200">All Properties ({buildings.length})</option>
            {buildings.map((b) => (
              <option key={b.id} value={b.id} className="bg-[#18161a] text-neutral-200">
                {b.name}
              </option>
            ))}
          </select>
        </div>

        {/* Month Selector */}
        <div className="hidden lg:flex items-center gap-1.5 bg-[#201d22] px-3 py-1.5 rounded-xl border border-[#2e2a32]">
          <Calendar className="w-3.5 h-3.5 text-neutral-400 flex-shrink-0" />
          <select
            value={selectedMonth}
            onChange={(e) => setSelectedMonth(e.target.value)}
            className="bg-transparent text-xs font-semibold text-neutral-200 outline-none cursor-pointer pr-1"
          >
            {availableMonths.map((m) => (
              <option key={m.value} value={m.value} className="bg-[#18161a] text-neutral-200">
                {m.label}
              </option>
            ))}
          </select>
        </div>

        {/* Action Button: Save Status / Manual Save */}
        <button
          onClick={() => void saveNow()}
          title={
            lastSavedAt
              ? `Click to save now • Last saved: ${new Date(lastSavedAt).toLocaleString()} • ${dbPath || 'Local Storage'}`
              : 'Click to save all data locally'
          }
          className={`flex items-center gap-1.5 px-2.5 md:px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all active:scale-95 ${
            saveStatus === 'error'
              ? 'bg-rose-950/60 border-rose-800/60 text-rose-300 hover:bg-rose-950'
              : saveStatus === 'saving'
              ? 'bg-amber-950/40 border-amber-800/50 text-amber-300'
              : 'bg-emerald-950/40 border-emerald-800/50 text-emerald-300 hover:bg-emerald-950/70'
          }`}
        >
          {saveStatus === 'saving' ? (
            <Loader2 className="w-3.5 h-3.5 animate-spin" />
          ) : saveStatus === 'error' ? (
            <AlertCircle className="w-3.5 h-3.5" />
          ) : (
            <Save className="w-3.5 h-3.5" />
          )}
          <span className="hidden md:inline">
            {saveStatus === 'saving' ? 'Saving...' : saveStatus === 'error' ? 'Retry Save' : 'Saved'}
          </span>
        </button>

        {/* Action Button: Record Payment */}
        <button
          onClick={onOpenRecordPayment}
          className="flex items-center gap-1.5 bg-[#830000] hover:bg-[#9e0303] text-white px-3 md:px-3.5 py-1.5 rounded-xl text-xs md:text-sm font-semibold transition-all shadow-xs active:scale-95"
        >
          <CreditCard className="w-4 h-4" />
          <span className="hidden sm:inline">Record Payment</span>
        </button>

        {/* Action Button: Add Tenant */}
        <button
          onClick={onOpenAddTenant}
          className="hidden xl:flex items-center gap-1.5 bg-[#242126] hover:bg-[#2d2930] text-neutral-200 border border-[#38343c] px-3 py-1.5 rounded-xl text-xs font-semibold transition-all shadow-xs active:scale-95"
        >
          <PlusCircle className="w-3.5 h-3.5 text-red-400" />
          <span>New Tenant</span>
        </button>

        {/* Notification Bell */}
        <div ref={notifRef} className="relative">
          <button
            onClick={() => setShowNotifications(!showNotifications)}
            className="p-2 rounded-xl text-neutral-400 hover:text-white hover:bg-[#221f24] transition-colors relative"
            aria-label="Notifications"
          >
            <Bell className="w-5 h-5" />
            {pendingDues.length > 0 && (
              <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-rose-500 ring-2 ring-[#18161a] animate-pulse" />
            )}
          </button>

          {/* Notifications Dropdown */}
          {showNotifications && (
            <div className="absolute right-0 mt-2 w-80 bg-[#18161a] rounded-2xl shadow-2xl border border-[#2e2a32] py-3 z-50 text-neutral-200">
              <div className="px-4 pb-2 border-b border-[#28252a] flex items-center justify-between">
                <span className="text-xs font-bold text-neutral-200 uppercase tracking-wider">
                  System Alerts
                </span>
                <span className="text-[11px] font-semibold text-rose-400 bg-rose-950/60 border border-rose-800/40 px-2 py-0.5 rounded-full">
                  {pendingDues.length} Pending
                </span>
              </div>
              <div className="max-h-64 overflow-y-auto divide-y divide-[#28252a]">
                {pendingDues.slice(0, 5).map((due, idx) => (
                  <div
                    key={idx}
                    onClick={() => {
                      setActiveScreen('dues');
                      setShowNotifications(false);
                    }}
                    className="p-3 hover:bg-[#221f24] cursor-pointer text-xs"
                  >
                    <div className="flex items-center justify-between font-semibold text-white">
                      <span>{due.tenantName}</span>
                      <span className="text-rose-400 font-bold">
                        ₹{due.totalDue.toLocaleString('en-IN')}
                      </span>
                    </div>
                    <div className="text-[11px] text-neutral-400 mt-0.5">
                      Room {due.roomNumber} • {due.daysOverdue} days overdue
                    </div>
                  </div>
                ))}
              </div>
              <div className="px-4 pt-2 border-t border-[#28252a] text-center">
                <button
                  onClick={() => {
                    setActiveScreen('dues');
                    setShowNotifications(false);
                  }}
                  className="text-xs font-semibold text-red-400 hover:text-red-300"
                >
                  View All Outstanding Dues →
                </button>
              </div>
            </div>
          )}
        </div>

        {/* User Avatar */}
        <div
          onClick={() => setActiveScreen('settings')}
          className="flex items-center gap-2 pl-1 border-l border-[#28252a] cursor-pointer hover:opacity-85 transition"
          title="Click to open Settings & Profile"
        >
          <div className="w-8 h-8 rounded-full bg-[#830000] text-white flex items-center justify-center font-bold text-xs ring-2 ring-[#830000]/30 shadow-xs">
            {userSettings.adminName
              .split(' ')
              .map((n) => n[0])
              .slice(0, 2)
              .join('')
              .toUpperCase() || 'AD'}
          </div>
          <div className="hidden 2xl:flex flex-col text-left">
            <span className="text-xs font-bold text-neutral-200 leading-tight">
              {userSettings.adminName}
            </span>
            <span className="text-[10px] text-neutral-400">Admin</span>
          </div>
        </div>
      </div>
    </header>
  );
};

