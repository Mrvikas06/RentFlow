import React from 'react';
import { useRentFlow } from '../context/RentFlowContext';
import { KPICard } from '../components/common/KPICard';
import { Badge } from '../components/common/Badge';
import {
  Building2,
  DoorOpen,
  CheckCircle,
  AlertOctagon,
  Users2,
  DollarSign,
  AlertTriangle,
  Zap,
  TrendingUp,
  Receipt,
  ArrowUpRight,
  Clock,
  Sparkles,
} from 'lucide-react';
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';

interface MainDashboardProps {
  onOpenRecordPayment: () => void;
  onOpenAddTenant: () => void;
}

export const MainDashboard: React.FC<MainDashboardProps> = ({
  onOpenRecordPayment,
  onOpenAddTenant,
}) => {
  const {
    kpiStats,
    buildings,
    rooms,
    payments,
    invoices,
    pendingDues,
    selectedMonth,
    setActiveScreen,
    setSelectedTenantForDrawer,
    tenants,
  } = useRentFlow();

  // Color palette matching design spec
  const RED_PRIMARY = '#830000';
  const BLACK_PRIMARY = '#191719';
  const SUCCESS_GREEN = '#16A34A';
  const WARNING_AMBER = '#D97706';
  const DANGER_RED = '#DC2626';

  // 1. Monthly Rent & Electricity collection chart data (trailing 6 months)
  const monthlyCollectionData = React.useMemo(() => {
    const months = [];
    const now = new Date();
    for (let i = -5; i <= 0; i++) {
      const d = new Date(now.getFullYear(), now.getMonth() + i, 1);
      months.push(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`);
    }
    return months.map((m) => {
      const mInvs = invoices.filter((inv) => inv.month === m);
      const mPays = payments.filter((p) => p.month === m);

      const rentCollected = mPays.reduce((sum, p) => sum + p.rentPortion, 0);
      const elecCollected = mPays.reduce((sum, p) => sum + p.elecPortion, 0);
      const totalDue = mInvs.reduce((sum, inv) => sum + inv.totalDue, 0);

      const monthName = new Date(m + '-01').toLocaleString('en-IN', { month: 'short' });

      return {
        month: monthName,
        rent: rentCollected,
        electricity: elecCollected,
        totalCollected: rentCollected + elecCollected,
        totalDue: totalDue || rentCollected + elecCollected,
      };
    });
  }, [invoices, payments]);

  // 2. Paid vs Due Data for Pie Chart
  const paidVsDueData = [
    {
      name: 'Collected',
      value: kpiStats.rentCollected + kpiStats.electricityCollected,
      color: SUCCESS_GREEN,
    },
    {
      name: 'Outstanding Due',
      value: kpiStats.totalPendingAmount,
      color: DANGER_RED,
    },
  ];

  // 3. Building-wise Income
  const buildingIncomeData = React.useMemo(() => {
    return buildings.map((b) => {
      const bRooms = rooms.filter((r) => r.buildingId === b.id);
      const occupiedRooms = bRooms.filter((r) => r.status === 'occupied');
      const monthlyPotential = occupiedRooms.reduce(
        (sum, r) => sum + r.rent + (r.elecBill || 0),
        0
      );
      const bPays = payments.filter(
        (p) => p.buildingId === b.id && p.month === selectedMonth
      );
      const collected = bPays.reduce((sum, p) => sum + p.amount, 0);

      return {
        name: b.name.split(' ')[0], // short name
        fullName: b.name,
        collected,
        projected: monthlyPotential,
        occupancy: bRooms.length > 0 ? Math.round((occupiedRooms.length / bRooms.length) * 100) : 0,
      };
    });
  }, [buildings, rooms, payments, selectedMonth]);

  // 4. Room Occupancy breakdown
  const occupancyBreakdownData = [
    { name: 'Occupied', value: kpiStats.occupiedRooms, color: SUCCESS_GREEN },
    { name: 'Vacant', value: kpiStats.vacantRooms, color: '#3b82f6' },
  ];

  const recentTransactions = React.useMemo(() => {
    return [...payments].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 6);
  }, [payments]);

  return (
    <div className="space-y-6">
      {/* Welcome Banner & Quick Action Bar */}
      <div className="bg-gradient-to-r from-[#18161a] via-[#242126] to-[#18161a] rounded-2xl p-6 text-white border border-[#28252a] shadow-md relative overflow-hidden flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="z-10">
          <div className="flex items-center gap-2 mb-1">
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-[#830000] text-white tracking-wide uppercase">
              Property Suite Live
            </span>
            <span className="text-xs text-neutral-400">
              Active Billing Cycle: {selectedMonth}
            </span>
          </div>
          <h2 className="text-2xl font-bold tracking-tight text-white">
            RentFlow Commercial Dashboard
          </h2>
          <p className="text-xs text-neutral-300 mt-1 max-w-xl">
            Real-time portfolio occupancy at {kpiStats.occupancyRate}% with ₹
            {kpiStats.rentCollected.toLocaleString('en-IN')} collected this month across{' '}
            {kpiStats.totalBuildings} managed property complexes.
          </p>
        </div>

        <div className="flex items-center gap-2.5 z-10">
          <button
            onClick={onOpenRecordPayment}
            className="px-4 py-2 bg-[#830000] hover:bg-[#9e0303] text-white rounded-xl text-xs font-semibold shadow-md flex items-center gap-1.5 transition-all active:scale-95"
          >
            <DollarSign className="w-4 h-4" />
            <span>Record Payment</span>
          </button>
          <button
            onClick={onOpenAddTenant}
            className="px-4 py-2 bg-[#252228] hover:bg-[#2d2930] text-neutral-200 border border-[#38343c] rounded-xl text-xs font-semibold backdrop-blur-xs flex items-center gap-1.5 transition-all"
          >
            <Users2 className="w-4 h-4 text-red-400" />
            <span>New Tenant</span>
          </button>
        </div>

        {/* Subtle decorative background glow */}
        <div className="absolute right-0 top-0 bottom-0 w-96 bg-gradient-to-l from-[#830000]/20 to-transparent pointer-events-none" />
      </div>

      {/* 10 MASTER KPI CARDS */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-xs font-bold text-neutral-400 uppercase tracking-wider">
            Primary Portfolio Metrics (10 Master KPIs)
          </h3>
          <span className="text-xs font-semibold text-neutral-400">
            Efficiency: {kpiStats.collectionEfficiency}%
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3.5">
          {/* 1. Total Buildings */}
          <KPICard
            label="Total Buildings"
            value={kpiStats.totalBuildings}
            subValue="Commercial Assets"
            icon={Building2}
          />

          {/* 2. Total Rooms */}
          <KPICard
            label="Total Units"
            value={kpiStats.totalRooms}
            subValue="Inventory Managed"
            icon={DoorOpen}
          />

          {/* 3. Occupied Rooms */}
          <KPICard
            label="Occupied Units"
            value={kpiStats.occupiedRooms}
            subValue={`${kpiStats.occupancyRate}% Occupancy`}
            icon={CheckCircle}
            variant="success"
          />

          {/* 4. Vacant Rooms */}
          <KPICard
            label="Vacant Units"
            value={kpiStats.vacantRooms}
            subValue="Ready for Lease"
            icon={DoorOpen}
          />

          {/* 5. Active Tenants */}
          <KPICard
            label="Active Tenants"
            value={kpiStats.activeTenants}
            subValue="Verified Residents"
            icon={Users2}
          />

          {/* 6. Rent Collected */}
          <KPICard
            label="Rent Collected"
            value={`₹${kpiStats.rentCollected.toLocaleString('en-IN')}`}
            subValue="Cycle Revenue"
            icon={DollarSign}
            variant="success"
          />

          {/* 7. Rent Outstanding */}
          <KPICard
            label="Rent Outstanding"
            value={`₹${kpiStats.rentOutstanding.toLocaleString('en-IN')}`}
            subValue="Pending Clearing"
            icon={AlertTriangle}
            variant="danger"
          />

          {/* 8. Electricity Collected */}
          <KPICard
            label="Elec. Collected"
            value={`₹${kpiStats.electricityCollected.toLocaleString('en-IN')}`}
            subValue="Fixed Monthly Charge"
            icon={Zap}
            variant="success"
          />

          {/* 9. Electricity Outstanding */}
          <KPICard
            label="Elec. Outstanding"
            value={`₹${kpiStats.electricityOutstanding.toLocaleString('en-IN')}`}
            subValue="Unpaid Utilities"
            icon={Zap}
            variant="warning"
          />

          {/* 10. Total Pending Amount */}
          <KPICard
            label="Total Pending Dues"
            value={`₹${kpiStats.totalPendingAmount.toLocaleString('en-IN')}`}
            subValue="Rent + Utilities"
            icon={AlertOctagon}
            variant="danger"
          />
        </div>
      </div>

      {/* CHARTS GRID */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Chart 1: Monthly Collection Trend */}
        <div className="lg:col-span-2 bg-[#18161a] rounded-2xl p-5 border border-[#28252a] shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h4 className="text-sm font-bold text-white tracking-tight">
                Monthly Rent & Electricity Collection
              </h4>
              <p className="text-xs text-neutral-400 mt-0.5">
                Breakdown of collections across billing cycles (₹ in Lakhs/Thousands)
              </p>
            </div>
            <div className="flex items-center gap-3 text-xs">
              <span className="flex items-center gap-1.5 text-neutral-300">
                <span className="w-3 h-3 rounded bg-[#830000]" /> Rent
              </span>
              <span className="flex items-center gap-1.5 text-neutral-300">
                <span className="w-3 h-3 rounded bg-[#D97706]" /> Electricity
              </span>
            </div>
          </div>

          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={monthlyCollectionData}
                margin={{ top: 10, right: 10, left: 0, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#28252a" vertical={false} />
                <XAxis dataKey="month" stroke="#9ca3af" fontSize={11} tickLine={false} />
                <YAxis
                  stroke="#9ca3af"
                  fontSize={11}
                  tickLine={false}
                  tickFormatter={(val) => `₹${val / 1000}k`}
                />
                <Tooltip
                  formatter={(value: number) => [`₹${value.toLocaleString('en-IN')}`, '']}
                  contentStyle={{
                    backgroundColor: '#18161a',
                    borderRadius: '10px',
                    color: '#fff',
                    border: '1px solid #2e2a32',
                    fontSize: '12px',
                  }}
                />
                <Bar dataKey="rent" name="Rent" fill={RED_PRIMARY} radius={[4, 4, 0, 0]} />
                <Bar dataKey="electricity" name="Electricity" fill={WARNING_AMBER} radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Chart 2: Paid vs Due Ratio */}
        <div className="bg-[#18161a] rounded-2xl p-5 border border-[#28252a] shadow-xs flex flex-col justify-between">
          <div>
            <h4 className="text-sm font-bold text-white tracking-tight">
              Collection vs Outstanding Ratio
            </h4>
            <p className="text-xs text-neutral-400 mt-0.5">
              Cycle completion rate: {kpiStats.collectionEfficiency}%
            </p>
          </div>

          <div className="h-52 relative flex items-center justify-center my-2">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={paidVsDueData}
                  innerRadius={60}
                  outerRadius={85}
                  paddingAngle={4}
                  dataKey="value"
                >
                  {paidVsDueData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(val: number) => `₹${val.toLocaleString('en-IN')}`}
                  contentStyle={{
                    backgroundColor: '#18161a',
                    borderRadius: '8px',
                    color: '#fff',
                    border: '1px solid #2e2a32',
                    fontSize: '12px',
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
              <span className="text-2xl font-black text-white">
                {kpiStats.collectionEfficiency}%
              </span>
              <span className="text-[10px] text-neutral-400 uppercase font-semibold">
                Cleared
              </span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2 text-xs pt-2 border-t border-[#28252a]">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
              <div>
                <div className="font-semibold text-emerald-400">
                  ₹{(kpiStats.rentCollected + kpiStats.electricityCollected).toLocaleString('en-IN')}
                </div>
                <div className="text-[10px] text-neutral-400">Total Collected</div>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-rose-500" />
              <div>
                <div className="font-semibold text-rose-400">
                  ₹{kpiStats.totalPendingAmount.toLocaleString('en-IN')}
                </div>
                <div className="text-[10px] text-neutral-400">Total Outstanding</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* SECOND ROW CHARTS: Building Income & Occupancy */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Building-wise Income */}
        <div className="bg-[#18161a] rounded-2xl p-5 border border-[#28252a] shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h4 className="text-sm font-bold text-white tracking-tight">
                Building-wise Revenue Collection
              </h4>
              <p className="text-xs text-neutral-400 mt-0.5">
                Current month revenue realized per property
              </p>
            </div>
            <button
              onClick={() => setActiveScreen('buildings')}
              className="text-xs font-semibold text-red-400 hover:text-red-300"
            >
              View Buildings →
            </button>
          </div>

          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={buildingIncomeData}
                layout="vertical"
                margin={{ top: 5, right: 30, left: 40, bottom: 5 }}
              >
                <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#28252a" />
                <XAxis type="number" stroke="#9ca3af" tickFormatter={(val) => `₹${val / 1000}k`} fontSize={11} />
                <YAxis dataKey="name" type="category" fontSize={11} stroke="#9ca3af" />
                <Tooltip
                  formatter={(val: number) => [`₹${val.toLocaleString('en-IN')}`, 'Collected']}
                  contentStyle={{
                    backgroundColor: '#18161a',
                    borderRadius: '8px',
                    color: '#fff',
                    border: '1px solid #2e2a32',
                    fontSize: '12px',
                  }}
                />
                <Bar dataKey="collected" fill="#830000" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Room Occupancy Status Visualizer */}
        <div className="bg-[#18161a] rounded-2xl p-5 border border-[#28252a] shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h4 className="text-sm font-bold text-white tracking-tight">
                Property Occupancy Distribution
              </h4>
              <p className="text-xs text-neutral-400 mt-0.5">
                {kpiStats.occupiedRooms} occupied / {kpiStats.totalRooms} total units managed
              </p>
            </div>
            <button
              onClick={() => setActiveScreen('rooms')}
              className="text-xs font-semibold text-red-400 hover:text-red-300"
            >
              Manage Units →
            </button>
          </div>

          <div className="space-y-4 pt-2">
            <div>
              <div className="flex justify-between text-xs font-semibold mb-1.5">
                <span className="text-neutral-300">Portfolio Capacity</span>
                <span className="text-emerald-400 font-bold">{kpiStats.occupancyRate}%</span>
              </div>
              <div className="w-full bg-[#201d22] h-3.5 rounded-full overflow-hidden flex border border-[#2e2a32]">
                <div
                  className="bg-emerald-500 h-full transition-all duration-500"
                  style={{ width: `${kpiStats.occupancyRate}%` }}
                />
                <div
                  className="bg-sky-500 h-full transition-all duration-500"
                  style={{ width: `${100 - kpiStats.occupancyRate}%` }}
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 pt-2">
              <div className="p-3.5 bg-emerald-950/40 rounded-xl border border-emerald-800/40">
                <span className="text-[10px] font-bold text-emerald-400 uppercase tracking-wider">
                  Active Leases
                </span>
                <div className="text-2xl font-bold text-emerald-400 mt-1">
                  {kpiStats.occupiedRooms}
                </div>
                <span className="text-[11px] text-emerald-300/80">Units generating cashflow</span>
              </div>

              <div className="p-3.5 bg-sky-950/40 rounded-xl border border-sky-800/40">
                <span className="text-[10px] font-bold text-sky-400 uppercase tracking-wider">
                  Vacant Capacity
                </span>
                <div className="text-2xl font-bold text-sky-400 mt-1">
                  {kpiStats.vacantRooms}
                </div>
                <span className="text-[11px] text-sky-300/80">Immediate occupancy ready</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* RECENT TRANSACTIONS TABLE */}
      <div className="bg-[#18161a] rounded-2xl border border-[#28252a] shadow-xs overflow-hidden">
        <div className="p-5 border-b border-[#28252a] flex items-center justify-between">
          <div>
            <h4 className="text-sm font-bold text-white tracking-tight">
              Recent Transactions Ledger
            </h4>
            <p className="text-xs text-neutral-400 mt-0.5">
              Live settlement records across Cash, UPI and Bank Transfers
            </p>
          </div>
          <button
            onClick={() => setActiveScreen('payments')}
            className="text-xs font-semibold text-red-400 hover:text-red-300 flex items-center gap-1"
          >
            <span>Full Ledger</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#1e1b20] border-b border-[#28252a] text-neutral-400 uppercase tracking-wider font-semibold text-[11px]">
              <tr>
                <th className="py-3 px-4">Receipt / Date</th>
                <th className="py-3 px-4">Tenant / Unit</th>
                <th className="py-3 px-4">Mode / Ref</th>
                <th className="py-3 px-4 text-right">Rent Paid</th>
                <th className="py-3 px-4 text-right">Elec. Paid</th>
                <th className="py-3 px-4 text-right">Total Settled</th>
                <th className="py-3 px-4 text-center">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#28252a]">
              {recentTransactions.map((tx) => {
                const tenant = tenants.find((t) => t.id === tx.tenantId);
                return (
                  <tr
                    key={tx.id}
                    onClick={() => {
                      if (tenant) setSelectedTenantForDrawer(tenant);
                    }}
                    className="hover:bg-[#201d22] cursor-pointer transition-colors"
                  >
                    <td className="py-3 px-4">
                      <div className="font-semibold text-white font-mono">{tx.receiptNumber}</div>
                      <div className="text-[11px] text-neutral-400 mt-0.5">{tx.date}</div>
                    </td>
                    <td className="py-3 px-4">
                      <div className="font-semibold text-white">{tx.tenantName}</div>
                      <div className="text-[11px] text-neutral-400">Unit {tx.roomNumber}</div>
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-1.5">
                        <Badge status={tx.mode} />
                      </div>
                      {tx.referenceNo && (
                        <div className="text-[10px] text-neutral-500 font-mono mt-0.5 truncate max-w-[140px]">
                          {tx.referenceNo}
                        </div>
                      )}
                    </td>
                    <td className="py-3 px-4 text-right font-medium text-neutral-300">
                      ₹{tx.rentPortion.toLocaleString('en-IN')}
                    </td>
                    <td className="py-3 px-4 text-right font-medium text-neutral-300">
                      ₹{tx.elecPortion.toLocaleString('en-IN')}
                    </td>
                    <td className="py-3 px-4 text-right font-bold text-emerald-400">
                      ₹{tx.amount.toLocaleString('en-IN')}
                    </td>
                    <td className="py-3 px-4 text-center">
                      <Badge status="paid" />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

