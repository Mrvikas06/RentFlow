import React from 'react';
import { useRentFlow } from '../context/RentFlowContext';
import {
  Download,
  BarChart3,
  TrendingUp,
  Building2,
  Calendar,
  CheckCircle,
  FileSpreadsheet,
} from 'lucide-react';
import { exportComprehensiveExcelLedger } from '../utils/excelLedgerExport';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from 'recharts';

export const ReportsAnalytics: React.FC = () => {
  const { buildings, rooms, tenants, invoices, payments, selectedMonth, kpiStats, showToast } =
    useRentFlow();

  const totalLifetimeRevenue = payments.reduce((sum, p) => sum + p.amount, 0);

  // Building performance breakdown
  const buildingBreakdown = buildings.map((b) => {
    const bRooms = rooms.filter((r) => r.buildingId === b.id);
    const occupied = bRooms.filter((r) => r.status === 'occupied').length;
    const occRate = bRooms.length > 0 ? Math.round((occupied / bRooms.length) * 100) : 0;
    const bPayments = payments.filter((p) => p.buildingId === b.id);
    const totalCollected = bPayments.reduce((sum, p) => sum + p.amount, 0);

    return {
      id: b.id,
      name: b.name,
      totalRooms: b.totalRooms,
      occupied,
      occupancyRate: occRate,
      totalCollected,
    };
  });

  const paymentModesData = React.useMemo(() => {
    const modeCounts: Record<string, number> = { UPI: 0, Cash: 0, 'Bank Transfer': 0, Cheque: 0 };
    payments.forEach((p) => {
      modeCounts[p.mode] = (modeCounts[p.mode] || 0) + p.amount;
    });

    return Object.entries(modeCounts).map(([name, value]) => ({ name, value }));
  }, [payments]);

  const MODE_COLORS = ['#830000', '#191719', '#16A34A', '#D97706'];

  // Export functions generating actual downloadable CSVs
  const exportPaymentsCSV = () => {
    const headers = ['Receipt No', 'Date', 'Tenant Name', 'Room No', 'Billing Month', 'Rent Portion', 'Elec Portion', 'Total Amount', 'Mode', 'Reference No'];
    const rows = payments.map((p) => [
      p.receiptNumber,
      p.date,
      `"${p.tenantName}"`,
      p.roomNumber,
      p.month,
      p.rentPortion,
      p.elecPortion,
      p.amount,
      p.mode,
      p.referenceNo || 'N/A',
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `rentflow_payments_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    showToast('Financial transactions exported to CSV', 'success');
  };

  const exportTenantsCSV = () => {
    const headers = ['Tenant ID', 'Full Name', 'Phone', 'Email', 'Room No', 'Join Date', 'Deposit', 'Status'];
    const rows = tenants.map((t) => {
      const r = rooms.find((rm) => rm.id === t.roomId);
      return [
        t.id,
        `"${t.name}"`,
        t.phone,
        t.email,
        r ? r.number : 'N/A',
        t.joinDate,
        t.depositPaid,
        t.status,
      ];
    });

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `rentflow_tenants_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    showToast('Tenant directory exported to CSV', 'success');
  };

  const handleExportFullExcelLedger = () => {
    exportComprehensiveExcelLedger({
      invoices,
      rooms,
      tenants,
      buildings,
      payments,
      selectedMonth: 'all',
      filename: `RentFlow_Master_Ledger_2026.xlsx`,
    });
    showToast('Full 2026 Excel Ledger exported successfully!', 'success');
  };

  const handleExportCurrentMonthExcelLedger = () => {
    exportComprehensiveExcelLedger({
      invoices,
      rooms,
      tenants,
      buildings,
      payments,
      selectedMonth,
      filename: `RentFlow_Ledger_${selectedMonth}.xlsx`,
    });
    showToast(`Ledger for ${selectedMonth} exported to Excel!`, 'success');
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-white tracking-tight">
            Financial Audit & Analytics Reports
          </h2>
          <p className="text-xs text-neutral-400 mt-0.5">
            Export validated financial ledger data and analyze property yields
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            onClick={handleExportFullExcelLedger}
            className="flex items-center gap-1.5 bg-emerald-800 hover:bg-emerald-700 text-white px-3.5 py-2 rounded-xl text-xs font-semibold shadow-xs transition-colors border border-emerald-700"
            title="Download complete multi-month Excel ledger with totals"
          >
            <FileSpreadsheet className="w-3.5 h-3.5" />
            <span>Export Master Ledger (.XLSX)</span>
          </button>
          <button
            onClick={handleExportCurrentMonthExcelLedger}
            className="flex items-center gap-1.5 bg-[#830000] hover:bg-[#9e0303] text-white px-3.5 py-2 rounded-xl text-xs font-semibold shadow-xs transition-colors"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export Month (.XLSX)</span>
          </button>
          <button
            onClick={exportPaymentsCSV}
            className="flex items-center gap-1.5 bg-[#252228] hover:bg-[#2d2930] text-neutral-200 border border-[#38343c] px-3.5 py-2 rounded-xl text-xs font-semibold shadow-xs transition-colors"
          >
            <Download className="w-3.5 h-3.5 text-red-400" />
            <span>CSV Receipts</span>
          </button>
        </div>
      </div>

      {/* Snapshot Statistics */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="p-5 bg-[#18161a] rounded-2xl border border-[#28252a] shadow-xs">
          <span className="text-xs font-semibold text-neutral-400 uppercase tracking-wider">
            Lifetime Revenue Settled
          </span>
          <div className="text-2xl font-black text-white mt-1">
            ₹{totalLifetimeRevenue.toLocaleString('en-IN')}
          </div>
          <span className="text-[11px] text-emerald-400 font-semibold mt-1 block">
            Across {payments.length} audited receipts
          </span>
        </div>

        <div className="p-5 bg-[#18161a] rounded-2xl border border-[#28252a] shadow-xs">
          <span className="text-xs font-semibold text-neutral-400 uppercase tracking-wider">
            Portfolio Occupancy Rate
          </span>
          <div className="text-2xl font-black text-emerald-400 mt-1">
            {kpiStats.occupancyRate}%
          </div>
          <span className="text-[11px] text-neutral-400 mt-1 block">
            {kpiStats.occupiedRooms} / {kpiStats.totalRooms} units generating rent
          </span>
        </div>

        <div className="p-5 bg-[#18161a] rounded-2xl border border-[#28252a] shadow-xs">
          <span className="text-xs font-semibold text-neutral-400 uppercase tracking-wider">
            Collection Efficiency
          </span>
          <div className="text-2xl font-black text-white mt-1">
            {kpiStats.collectionEfficiency}%
          </div>
          <span className="text-[11px] text-neutral-400 mt-1 block">Monthly billing realized</span>
        </div>

        <div className="p-5 bg-[#18161a] rounded-2xl border border-[#28252a] shadow-xs">
          <span className="text-xs font-semibold text-neutral-400 uppercase tracking-wider">
            Active Residential Leases
          </span>
          <div className="text-2xl font-black text-white mt-1">{tenants.length}</div>
          <span className="text-[11px] text-neutral-400 mt-1 block">Verified KYC tenants</span>
        </div>
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Payment Modes Pie */}
        <div className="bg-[#18161a] rounded-2xl p-5 border border-[#28252a] shadow-xs">
          <h4 className="text-sm font-bold text-white mb-1">
            Payment Mode Realization Share
          </h4>
          <p className="text-xs text-neutral-400 mb-4">Volume breakdown by settlement channel</p>

          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={paymentModesData}
                  cx="50%"
                  cy="50%"
                  outerRadius={80}
                  innerRadius={50}
                  dataKey="value"
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                >
                  {paymentModesData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={MODE_COLORS[index % MODE_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(val: number) => `₹${val.toLocaleString('en-IN')}`}
                  contentStyle={{ backgroundColor: '#18161a', border: '1px solid #2e2a32', color: '#fff', borderRadius: '8px' }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Building Revenue Bar Chart */}
        <div className="bg-[#18161a] rounded-2xl p-5 border border-[#28252a] shadow-xs">
          <h4 className="text-sm font-bold text-white mb-1">
            Revenue Realization by Building
          </h4>
          <p className="text-xs text-neutral-400 mb-4">Cumulative collections across property assets</p>

          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={buildingBreakdown}
                margin={{ top: 10, right: 10, left: 10, bottom: 20 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#28252a" vertical={false} />
                <XAxis dataKey="name" fontSize={11} stroke="#9ca3af" interval={0} angle={-15} textAnchor="end" />
                <YAxis fontSize={11} stroke="#9ca3af" tickFormatter={(v) => `₹${v / 1000}k`} />
                <Tooltip
                  formatter={(val: number) => [`₹${val.toLocaleString('en-IN')}`, 'Revenue']}
                  contentStyle={{ backgroundColor: '#18161a', border: '1px solid #2e2a32', color: '#fff', borderRadius: '8px' }}
                />
                <Bar dataKey="totalCollected" fill="#830000" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Building Yield Table */}
      <div className="bg-[#18161a] rounded-2xl border border-[#28252a] shadow-xs overflow-hidden">
        <div className="p-4 border-b border-[#28252a] flex items-center justify-between">
          <h4 className="text-sm font-bold text-white">Commercial Asset Performance</h4>
          <span className="text-xs text-neutral-400">Realized Yields</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#1e1b20] border-b border-[#28252a] text-neutral-400 uppercase tracking-wider font-semibold text-[11px]">
              <tr>
                <th className="py-3 px-4">Building Name</th>
                <th className="py-3 px-4 text-center">Total Units</th>
                <th className="py-3 px-4 text-center">Occupied Units</th>
                <th className="py-3 px-4 text-center">Occupancy Rate</th>
                <th className="py-3 px-4 text-right">Cumulative Revenue</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#28252a]">
              {buildingBreakdown.map((b) => (
                <tr key={b.id} className="hover:bg-[#201d22] transition-colors">
                  <td className="py-3 px-4 font-bold text-white">{b.name}</td>
                  <td className="py-3 px-4 text-center text-neutral-300 font-medium">{b.totalRooms}</td>
                  <td className="py-3 px-4 text-center text-emerald-400 font-bold">{b.occupied}</td>
                  <td className="py-3 px-4 text-center">
                    <span className="font-bold text-emerald-300 bg-emerald-950/60 px-2.5 py-0.5 rounded-full border border-emerald-800/40">
                      {b.occupancyRate}%
                    </span>
                  </td>
                  <td className="py-3 px-4 text-right font-black text-white">
                    ₹{b.totalCollected.toLocaleString('en-IN')}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

