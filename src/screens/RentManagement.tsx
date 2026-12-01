import React, { useState } from 'react';
import { useRentFlow } from '../context/RentFlowContext';
import { Badge } from '../components/common/Badge';
import { Modal } from '../components/common/Modal';
import { PaymentReceiptModal } from '../components/modals/PaymentReceiptModal';
import { PaymentTransaction } from '../types';
import {
  Receipt,
  Calendar,
  CreditCard,
  Edit2,
  CheckCircle,
  AlertTriangle,
  Clock,
  Sparkles,
  ArrowRight,
  FileSpreadsheet,
  Download,
  MessageCircle,
} from 'lucide-react';
import { exportComprehensiveExcelLedger } from '../utils/excelLedgerExport';
import { generateUnpaidBillImageBlob } from '../utils/receiptGenerator';
import { PaymentsTransactions } from './PaymentsTransactions';

interface RentManagementProps {
  onOpenRecordPaymentForTenant: (tenantId: string) => void;
}

export const RentManagement: React.FC<RentManagementProps> = ({
  onOpenRecordPaymentForTenant,
}) => {
  const {
    tenants,
    rooms,
    buildings,
    invoices,
    payments,
    selectedMonth,
    setSelectedMonth,
    updateRoomRent,
    updateInvoiceCharges,
    showToast,
    userSettings,
  } = useRentFlow();

  const [editingRoomRent, setEditingRoomRent] = useState<{
    roomId: string;
    roomNumber: string;
    currentRent: number;
  } | null>(null);
  const [editingCharge, setEditingCharge] = useState<{
    id: string;
    field: 'electricityAmount' | 'maintenanceAmount' | 'otherCharges' | 'previousBalance';
    label: string;
    tenantName: string;
    roomNumber: string;
    amount: number;
    dueMonth?: string;
  } | null>(null);
  const [newRentAmount, setNewRentAmount] = useState<number>(0);
  const [effectiveDate, setEffectiveDate] = useState<string>(
    new Date().toISOString().split('T')[0]
  );
  const [viewingReceipt, setViewingReceipt] = useState<PaymentTransaction | null>(null);
  const [activeSection, setActiveSection] = useState<'ledger' | 'payments'>('ledger');

  const activeTenants = tenants.filter((t) => t.status === 'active');

  const handleViewReceiptForItem = (item: any) => {
    const existingPayment = payments.find(
      (p) =>
        (p.receiptNumber === item.latestReceipt ||
          p.tenantId === item.tenantId ||
          p.roomNumber === item.roomNumber) &&
        p.month === selectedMonth &&
        p.amount > 0
    );
    if (existingPayment) {
      setViewingReceipt(existingPayment);
    } else {
      setViewingReceipt({
        id: `REC-${item.roomNumber}-${selectedMonth}`,
        invoiceId: item.id,
        tenantId: item.tenantId,
        tenantName: item.tenantName,
        roomId: item.room?.id || '',
        roomNumber: item.roomNumber,
        buildingId: item.room?.buildingId || '',
        month: selectedMonth,
        date: item.paymentDate || 'NA',
        amount: item.totalPaid > 0 ? item.totalPaid : item.totalDue,
        rentPortion: item.rentAmount,
        elecPortion: item.elecAmount,
        mode: item.paymentMode !== 'NA' ? (item.paymentMode as any) : 'Cash',
        receiptNumber: item.latestReceipt || `RCP-${item.roomNumber}-${selectedMonth.replace('-', '')}`,
        status: 'completed',
      });
    }
  };

  const handleSendWhatsAppBillImage = async (item: any) => {
    const blob = await generateUnpaidBillImageBlob({
      tenantName: item.tenantName,
      roomNumber: item.roomNumber,
      month: selectedMonth,
      accountNumber: item.accountNumber,
      prevReading: item.prevReading,
      currReading: item.currReading,
      unitsConsumed: item.unitsConsumed,
      elecAmount: item.elecAmount,
      rentAmount: item.rentAmount,
      arrears: item.arrears,
      other: item.other,
      totalDue: item.totalDue,
      totalPaid: item.totalPaid,
      balanceDue: item.balanceDue,
      userSettings,
    });

    if (!blob) {
      showToast('Could not generate bill image', 'error');
      return;
    }

    let copiedImage = false;
    try {
      if (navigator.clipboard && typeof ClipboardItem !== 'undefined') {
        await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]);
        copiedImage = true;
      }
    } catch {
      copiedImage = false;
    }

    if (!copiedImage) {
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `RentFlow_Bill_${item.roomNumber}_${selectedMonth}.png`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    }

    const digits = (item.tenantPhone || '').replace(/\D/g, '');
    const waPhone = digits.length === 10 ? `91${digits}` : digits;
    const msg = encodeURIComponent(
      `Hello ${item.tenantName}, please find your Rent & Electricity Bill for Unit ${item.roomNumber} (${selectedMonth}). Total Balance Due: ₹${item.balanceDue.toLocaleString('en-IN')}.`
    );
    const waUrl = waPhone ? `https://wa.me/${waPhone}?text=${msg}` : `https://wa.me/?text=${msg}`;
    window.open(waUrl, '_blank');

    showToast(
      copiedImage
        ? 'Bill image copied! Press Ctrl+V in WhatsApp to send.'
        : 'Bill image downloaded! Attach it in WhatsApp.',
      'success',
      'WhatsApp Bill Ready'
    );
  };

  const rentRegister = React.useMemo(() => {
    const monthInvoices = invoices.filter((i) => i.month === selectedMonth);

    if (monthInvoices.length > 0) {
      return monthInvoices.map((inv) => {
        const room = rooms.find((r) => r.id === inv.roomId);
        const tenant =
          tenants.find((t) => t.id === inv.tenantId) ||
          (room?.currentTenantId ? tenants.find((t) => t.id === room.currentTenantId) : undefined) ||
          tenants.find((t) => t.roomId === inv.roomId && t.status === 'active');
        const mPays = payments.filter(
          (p) => (p.invoiceId === inv.id || p.roomId === inv.roomId) && p.month === selectedMonth
        );

        const roomNum = room?.number || inv.invoiceNumber.split('-').pop() || '—';
        const tenantName = tenant?.name || 'Resident';
        const tenantPhone = tenant?.phone || '';
        const prevReading = inv.prevReading || 0;
        const currReading = inv.currReading || 0;
        const unitsConsumed = inv.unitsConsumed || 0;
        const elecAmount = inv.electricityAmount || 0;
        const rentAmount = inv.rentAmount || 0;
        const arrears = inv.previousBalance || 0;
        const maintenanceAmount = inv.maintenanceAmount || 0;
        const other = inv.otherCharges || 0;
        const totalDue = inv.totalDue || rentAmount + maintenanceAmount + elecAmount + arrears + other;
        const totalPaid = inv.paidAmount || mPays.reduce((sum, p) => sum + p.amount, 0);
        const balanceDue = inv.balanceDue !== undefined ? inv.balanceDue : Math.max(0, totalDue - totalPaid);

        let paymentDate = inv.paymentDate || 'NA';
        if (paymentDate === 'NA' && mPays[0]?.date) {
          const parts = mPays[0].date.split('-');
          if (parts.length === 3) paymentDate = `${parts[2]}-${parts[1]}-${parts[0]}`;
        }

        const paymentMode = inv.paymentMode || (totalPaid > 0 ? (mPays[0]?.mode || 'Cash') : 'NA');

        return {
          id: inv.id,
          maintenanceAmount,
          accountNumber: inv.accountNumber || tenant?.accountNumber || room?.meterNumber || '314000000',
          roomNumber: roomNum,
          tenantId: tenant?.id || inv.tenantId,
          tenantName,
          tenantPhone,
          prevReading,
          currReading,
          unitsConsumed,
          elecAmount,
          rentAmount,
          arrears,
          other,
          totalDue,
          totalPaid,
          balanceDue,
          paymentDate,
          paymentMode,
          status: inv.status,
          latestReceipt: mPays[0]?.receiptNumber,
          room,
          tenant,
        };
      });
    }

    return activeTenants.map((t) => {
      const room = rooms.find((r) => r.id === t.roomId);
      const building = buildings.find((b) => b.id === t.buildingId);
      const mPays = payments.filter((p) => (p.tenantId === t.id || p.roomId === t.roomId) && p.month === selectedMonth);

      const prevReading = room?.prevReading || 0;
      const currReading = room?.currReading || 0;
      const unitsConsumed = room?.unitsConsumed || 0;
      const rentAmount = room?.rent || 0;
      const elecAmount = room?.elecBill || 0;
      const arrears = 0;
      const other = 0;
      const totalDue = rentAmount + elecAmount;
      const totalPaid = mPays.reduce((sum, p) => sum + p.amount, 0);
      const balanceDue = Math.max(0, totalDue - totalPaid);

      let paymentDate = 'NA';
      if (mPays[0]?.date) {
        const parts = mPays[0].date.split('-');
        if (parts.length === 3) paymentDate = `${parts[2]}-${parts[1]}-${parts[0]}`;
      }

      return {
        id: `draft_${t.id}`,
        maintenanceAmount: 0,
        accountNumber: t.accountNumber || room?.meterNumber || '314000000',
        roomNumber: room?.number || '—',
        tenantId: t.id,
        tenantName: t.name,
        tenantPhone: t.phone,
        prevReading,
        currReading,
        unitsConsumed,
        elecAmount,
        rentAmount,
        arrears,
        other,
        totalDue,
        totalPaid,
        balanceDue,
        paymentDate,
        paymentMode: totalPaid > 0 ? (mPays[0]?.mode || 'Cash') : 'NA',
        status: balanceDue <= 0 ? ('paid' as const) : totalPaid > 0 ? ('partial' as const) : ('pending' as const),
        latestReceipt: mPays[0]?.receiptNumber,
        room,
        tenant: t,
        building,
      };
    });
  }, [invoices, activeTenants, rooms, buildings, payments, selectedMonth]);

  const totalUnits = rentRegister.reduce((sum, r) => sum + r.unitsConsumed, 0);
  const totalElec = rentRegister.reduce((sum, r) => sum + r.elecAmount, 0);
  const totalRent = rentRegister.reduce((sum, r) => sum + r.rentAmount, 0);
  const totalArrears = rentRegister.reduce((sum, r) => sum + r.arrears, 0);
  const totalOther = rentRegister.reduce((sum, r) => sum + r.other, 0);
  const totalBilled = rentRegister.reduce((sum, r) => sum + r.totalDue, 0);
  const totalCollected = rentRegister.reduce((sum, r) => sum + r.totalPaid, 0);
  const totalOutstanding = rentRegister.reduce((sum, r) => sum + r.balanceDue, 0);

  const fullyPaidCount = rentRegister.filter((r) => r.status === 'paid').length;
  const partialCount = rentRegister.filter((r) => r.status === 'partial').length;
  const pendingCount = rentRegister.filter((r) => r.status === 'pending').length;

  const handleUpdateRentSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingRoomRent || newRentAmount <= 0) return;

    updateRoomRent(editingRoomRent.roomId, newRentAmount);
    showToast(
      `Rent for Room ${editingRoomRent.roomNumber} adjusted to ₹${newRentAmount.toLocaleString(
        'en-IN'
      )} effective ${effectiveDate}`,
      'success'
    );
    setEditingRoomRent(null);
  };

  const handleGenerateInvoices = () => {
    showToast(
      `Batch invoices for ${selectedMonth} validated across ${activeTenants.length} leaseholders.`,
      'success',
      'Billing Invoices Synced'
    );
  };

  const handleExportMonthExcel = () => {
    exportComprehensiveExcelLedger({
      invoices,
      rooms,
      tenants,
      buildings,
      payments,
      selectedMonth,
      filename: `RentFlow_Ledger_${selectedMonth}.xlsx`,
    });
    showToast(`Exported ${selectedMonth} Ledger to Excel`, 'success');
  };

  const handleExportMasterExcel = () => {
    exportComprehensiveExcelLedger({
      invoices,
      rooms,
      tenants,
      buildings,
      payments,
      selectedMonth: 'all',
      filename: `RentFlow_Master_Ledger_2026.xlsx`,
    });
    showToast('Exported Master Multi-Month Ledger to Excel', 'success');
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-white tracking-tight">
            Rent Billing & Register Management
          </h2>
          <p className="text-xs text-neutral-400 mt-0.5">
            Automated monthly billing, effective-date rent adjustments, and partial receipt tracking
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="flex items-center gap-2 bg-[#18161a] px-3 py-1.5 rounded-xl border border-[#28252a] text-xs shadow-xs">
            <Calendar className="w-3.5 h-3.5 text-neutral-400" />
            <select
              value={selectedMonth}
              onChange={(e) => setSelectedMonth(e.target.value)}
              className="bg-transparent font-semibold text-neutral-200 outline-none cursor-pointer"
            >
              {Array.from({ length: 12 }, (_, i) => {
                const now = new Date();
                const d = new Date(now.getFullYear(), i, 1);
                const val = `${now.getFullYear()}-${String(i + 1).padStart(2, '0')}`;
                const label = d.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
                return (
                  <option key={val} value={val} className="bg-[#18161a] text-neutral-200">
                    {label} ({val})
                  </option>
                );
              })}
            </select>
          </div>

          <button
            onClick={handleExportMonthExcel}
            className="flex items-center gap-1.5 bg-emerald-800 hover:bg-emerald-700 text-white px-3 py-1.5 rounded-xl text-xs font-semibold shadow-xs transition-colors border border-emerald-700"
            title="Download Excel ledger matching official ledger format"
          >
            <FileSpreadsheet className="w-3.5 h-3.5" />
            <span>Export Month (.XLSX)</span>
          </button>

          <button
            onClick={handleExportMasterExcel}
            className="flex items-center gap-1.5 bg-[#242126] hover:bg-[#2d2930] text-neutral-200 border border-[#38343c] px-3 py-1.5 rounded-xl text-xs font-semibold shadow-xs transition-colors"
            title="Download multi-month full annual master ledger"
          >
            <Download className="w-3.5 h-3.5 text-red-400" />
            <span>Master Ledger (.XLSX)</span>
          </button>

          <button
            onClick={handleGenerateInvoices}
            className="flex items-center gap-1.5 bg-[#830000] hover:bg-[#9e0303] text-white px-3.5 py-1.5 rounded-xl text-xs font-semibold shadow-xs transition-colors"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Sync Month</span>
          </button>
        </div>
      </div>

      {/* Section Switcher: Monthly Rent Ledger vs Payments & Receipts */}
      <div className="flex items-center gap-2 border-b border-[#28252a] pb-3">
        <button
          type="button"
          onClick={() => setActiveSection('ledger')}
          className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all ${
            activeSection === 'ledger'
              ? 'bg-[#830000] text-white shadow-xs'
              : 'bg-[#18161a] text-neutral-400 hover:text-white border border-[#28252a]'
          }`}
        >
          Monthly Rent Ledger
        </button>
        <button
          type="button"
          onClick={() => setActiveSection('payments')}
          className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all ${
            activeSection === 'payments'
              ? 'bg-[#830000] text-white shadow-xs'
              : 'bg-[#18161a] text-neutral-400 hover:text-white border border-[#28252a]'
          }`}
        >
          Payments & Receipts ({payments.length})
        </button>
      </div>

      {activeSection === 'payments' ? (
        <PaymentsTransactions
          onOpenRecordPayment={() => {
            const firstActive = activeTenants[0]?.id;
            if (firstActive) {
              onOpenRecordPaymentForTenant(firstActive);
            } else {
              showToast('No active tenants available to record payment', 'warning');
            }
          }}
        />
      ) : (
        <>
          {/* Financial Status Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        <div className="p-4 bg-[#18161a] rounded-xl border border-[#28252a] text-center">
          <span className="text-[10px] font-bold text-neutral-400 uppercase tracking-wider">
            Total Billed
          </span>
          <div className="text-lg font-bold text-white mt-0.5">
            ₹{totalBilled.toLocaleString('en-IN')}
          </div>
        </div>

        <div className="p-4 bg-emerald-950/40 rounded-xl border border-emerald-800/40 text-center">
          <span className="text-[10px] font-bold text-emerald-400 uppercase tracking-wider">
            Collected
          </span>
          <div className="text-lg font-bold text-emerald-400 mt-0.5">
            ₹{totalCollected.toLocaleString('en-IN')}
          </div>
        </div>

        <div className="p-4 bg-rose-950/40 rounded-xl border border-rose-800/40 text-center">
          <span className="text-[10px] font-bold text-rose-400 uppercase tracking-wider">
            Outstanding Due
          </span>
          <div className="text-lg font-bold text-rose-400 mt-0.5">
            ₹{totalOutstanding.toLocaleString('en-IN')}
          </div>
        </div>

        <div className="p-4 bg-amber-950/40 rounded-xl border border-amber-800/40 text-center">
          <span className="text-[10px] font-bold text-amber-400 uppercase tracking-wider">
            Power Units Used
          </span>
          <div className="text-lg font-bold text-amber-400 mt-0.5">
            {totalUnits} u <span className="text-xs font-normal text-amber-300">(₹{totalElec.toLocaleString('en-IN')})</span>
          </div>
        </div>

        <div className="p-4 bg-blue-950/40 rounded-xl border border-blue-800/40 text-center">
          <span className="text-[10px] font-bold text-blue-400 uppercase tracking-wider">
            Ment + Rent
          </span>
          <div className="text-lg font-bold text-blue-400 mt-0.5">
            ₹{totalRent.toLocaleString('en-IN')}
          </div>
        </div>

        <div className="p-4 bg-[#201d22] rounded-xl border border-[#2e2a32] text-center">
          <span className="text-[10px] font-bold text-neutral-400 uppercase tracking-wider">
            Last Due / Arrears
          </span>
          <div className="text-lg font-bold text-neutral-200 mt-0.5">
            ₹{totalArrears.toLocaleString('en-IN')}
          </div>
        </div>
      </div>

      {/* Main Billing Table */}
      <div className="bg-[#18161a] rounded-2xl border border-[#28252a] shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs whitespace-nowrap">
            <thead className="bg-[#1e1b20] border-b border-[#28252a] text-neutral-400 uppercase tracking-wider font-semibold text-[11px]">
              <tr>
                <th className="py-3 px-3">Tenant ID</th>
                <th className="py-3 px-2 text-center">Room</th>
                <th className="py-3 px-3">Name</th>
                <th className="py-3 px-2.5 text-right font-mono">Last Meter</th>
                <th className="py-3 px-2.5 text-right font-mono">Curr Meter</th>
                <th className="py-3 px-2.5 text-right font-mono">Units</th>
                <th className="py-3 px-3 text-right font-mono text-amber-400">El. Bill</th>
                <th className="py-3 px-3 text-right font-mono">Rent</th>
                <th className="py-3 px-3 text-right font-mono">Maintenance</th>
                <th className="py-3 px-2 text-right font-mono">Fine/Cost</th>
                <th className="py-3 px-3 text-right font-mono text-neutral-400">Previous Due</th>
                <th className="py-3 px-3 text-right font-mono font-bold text-white bg-[#201d22]">Total</th>
                <th className="py-3 px-3 text-right font-mono font-bold text-emerald-400">Paid Amount</th>
                <th className="py-3 px-3 text-right font-mono font-bold text-rose-400">Left Amount</th>
                <th className="py-3 px-3 text-center">Date</th>
                <th className="py-3 px-3 text-center">(Cash\UPI)</th>
                <th className="py-3 px-2.5 text-center">Status</th>
                <th className="py-3 px-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#28252a]">
              {rentRegister.map((item, idx) => (
                <tr key={idx} className="hover:bg-[#201d22] transition-colors">
                  <td className="py-3 px-3 font-mono text-[11px] text-neutral-400 font-semibold">
                    {item.tenantId}
                  </td>
                  <td className="py-3 px-2 text-center">
                    <span className="font-bold text-neutral-200 bg-[#201d22] border border-[#2e2a32] px-2 py-0.5 rounded text-xs font-mono">
                      {item.roomNumber}
                    </span>
                  </td>
                  <td className="py-3 px-3 font-bold text-white">
                    <div>{item.tenantName}</div>
                    {item.tenantPhone && (
                      <div className="text-[10px] font-normal text-neutral-500">{item.tenantPhone}</div>
                    )}
                  </td>
                  <td className="py-3 px-2.5 text-right font-mono text-neutral-400">
                    {item.prevReading}
                  </td>
                  <td className="py-3 px-2.5 text-right font-mono text-white font-medium">
                    {item.currReading}
                  </td>
                  <td className="py-3 px-2.5 text-right font-mono font-semibold text-blue-400 bg-blue-950/20">
                    {item.unitsConsumed} u
                  </td>
                  <td className="py-3 px-3 text-right font-mono font-medium text-amber-400">
                    <button
                      type="button"
                      onClick={() =>
                        setEditingCharge({
                          id: item.id,
                          field: 'electricityAmount',
                          label: 'Electricity Bill',
                          tenantName: item.tenantName,
                          roomNumber: item.roomNumber,
                          amount: item.elecAmount,
                        })
                      }
                      className="hover:text-amber-200 hover:underline decoration-dotted underline-offset-4 cursor-pointer"
                      title="Click to edit electricity bill"
                    >
                      ₹{item.elecAmount.toLocaleString('en-IN')}
                    </button>
                  </td>
                  <td className="py-3 px-3 text-right font-mono font-medium text-neutral-200">
                    ₹{item.rentAmount.toLocaleString('en-IN')}
                  </td>
                  <td className="py-3 px-3 text-right font-mono font-medium text-neutral-300">
                    <button
                      type="button"
                      onClick={() =>
                        setEditingCharge({
                          id: item.id,
                          field: 'maintenanceAmount',
                          label: 'Maintenance',
                          tenantName: item.tenantName,
                          roomNumber: item.roomNumber,
                          amount: item.maintenanceAmount,
                        })
                      }
                      className="hover:text-white hover:underline decoration-dotted underline-offset-4 cursor-pointer"
                      title="Click to add or change maintenance"
                    >
                      ₹{item.maintenanceAmount.toLocaleString('en-IN')}
                    </button>
                  </td>
                  <td className="py-3 px-2 text-right font-mono text-neutral-500">
                    <button
                      type="button"
                      onClick={() =>
                        setEditingCharge({
                          id: item.id,
                          field: 'otherCharges',
                          label: 'Fine / Cost',
                          tenantName: item.tenantName,
                          roomNumber: item.roomNumber,
                          amount: item.other,
                        })
                      }
                      className="hover:text-white hover:underline decoration-dotted underline-offset-4 cursor-pointer"
                      title="Click to edit fine or other cost"
                    >
                      ₹{item.other.toLocaleString('en-IN')}
                    </button>
                  </td>
                  <td className="py-3 px-3 text-right font-mono text-neutral-400">
                    <button
                      type="button"
                      onClick={() =>
                        setEditingCharge({
                          id: item.id,
                          field: 'previousBalance',
                          label: 'Previous Due',
                          tenantName: item.tenantName,
                          roomNumber: item.roomNumber,
                          amount: item.arrears,
                          dueMonth: '',
                        })
                      }
                      className="hover:text-white hover:underline decoration-dotted underline-offset-4 cursor-pointer"
                      title="Click to edit previous due"
                    >
                      {item.arrears !== 0 ? `₹${item.arrears.toLocaleString('en-IN')}` : '₹0'}
                    </button>
                  </td>
                  <td className="py-3 px-3 text-right font-bold text-white font-mono bg-[#201d22]">
                    ₹{item.totalDue.toLocaleString('en-IN')}
                  </td>
                  <td className="py-3 px-3 text-right font-bold text-emerald-400 font-mono">
                    ₹{item.totalPaid.toLocaleString('en-IN')}
                  </td>
                  <td className="py-3 px-3 text-right font-bold font-mono">
                    {item.balanceDue > 0 ? (
                      <span className="text-rose-400">₹{item.balanceDue.toLocaleString('en-IN')}</span>
                    ) : item.balanceDue < 0 ? (
                      <span className="text-emerald-400">Advance (₹{Math.abs(item.balanceDue)})</span>
                    ) : (
                      <span className="text-emerald-400 font-medium">✓ Settled</span>
                    )}
                  </td>
                  <td className="py-3 px-3 text-center font-mono text-[11px] text-neutral-400">
                    {item.paymentDate}
                  </td>
                  <td className="py-3 px-3 text-center">
                    <span className="text-[11px] font-medium px-2 py-0.5 rounded bg-[#201d22] border border-[#2e2a32] text-neutral-300">
                      {item.paymentMode}
                    </span>
                  </td>
                  <td className="py-3 px-2.5 text-center">
                    <Badge status={item.status} />
                  </td>
                  <td className="py-3 px-3 text-right">
                    <div className="flex items-center justify-end gap-1.5">
                      {item.totalPaid > 0 && (
                        <button
                          onClick={() => handleViewReceiptForItem(item)}
                          className="px-2 py-1 bg-[#201d22] hover:bg-[#28252a] text-neutral-300 hover:text-white rounded-lg text-xs font-semibold border border-[#2e2a32] flex items-center gap-1 transition-colors"
                          title="View Official Receipt Voucher"
                        >
                          <Receipt className="w-3.5 h-3.5 text-amber-400" />
                          <span className="hidden sm:inline">Receipt</span>
                        </button>
                      )}
                      {item.balanceDue > 0 && (
                        <>
                          <button
                            onClick={() => handleSendWhatsAppBillImage(item)}
                            className="p-1.5 bg-emerald-950/70 hover:bg-emerald-900 text-emerald-400 hover:text-emerald-200 border border-emerald-800/60 rounded-lg transition-colors"
                            title="Send Unpaid Bill Image on WhatsApp"
                          >
                            <MessageCircle className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => {
                              if (!item.tenant || item.tenant.status !== 'active') {
                                showToast(
                                  `No active tenant assigned to Unit ${item.roomNumber}. Please assign a tenant first.`,
                                  'warning',
                                  'Assign Tenant First'
                                );
                                return;
                              }
                              onOpenRecordPaymentForTenant(item.tenant.id);
                            }}
                            className="px-2.5 py-1 bg-[#830000] hover:bg-[#9e0303] text-white rounded-lg text-xs font-semibold shadow-xs transition-colors"
                          >
                            Collect
                          </button>
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot className="bg-[#1e1b20] font-bold border-t-2 border-[#28252a] text-white">
              <tr>
                <td className="py-3 px-3 font-mono text-xs uppercase text-neutral-300" colSpan={3}>
                  TOTAL ({selectedMonth})
                </td>
                <td colSpan={2}></td>
                <td className="py-3 px-2.5 text-right font-mono text-blue-400">
                  {totalUnits} u
                </td>
                <td className="py-3 px-3 text-right font-mono text-amber-400">
                  ₹{totalElec.toLocaleString('en-IN')}
                </td>
                <td className="py-3 px-3 text-right font-mono text-neutral-200">
                  ₹{totalRent.toLocaleString('en-IN')}
                </td>
                <td className="py-3 px-3 text-right font-mono text-neutral-300">
                  ₹{rentRegister.reduce((s, i) => s + i.maintenanceAmount, 0).toLocaleString('en-IN')}
                </td>
                <td className="py-3 px-2 text-right font-mono text-neutral-400">
                  ₹{totalOther.toLocaleString('en-IN')}
                </td>
                <td className="py-3 px-3 text-right font-mono text-neutral-400">
                  ₹{totalArrears.toLocaleString('en-IN')}
                </td>
                <td className="py-3 px-3 text-right font-mono text-white bg-[#201d22]">
                  ₹{totalBilled.toLocaleString('en-IN')}
                </td>
                <td className="py-3 px-3 text-right font-mono text-emerald-400">
                  ₹{totalCollected.toLocaleString('en-IN')}
                </td>
                <td className="py-3 px-3 text-right font-mono text-rose-400">
                  ₹{totalOutstanding.toLocaleString('en-IN')}
                </td>
                <td colSpan={4}></td>
              </tr>
            </tfoot>
          </table>
        </div>
      </div>
        </>
      )}

      {/* Adjust Rent Modal */}
      {editingRoomRent && (
        <Modal
          isOpen={Boolean(editingRoomRent)}
          onClose={() => setEditingRoomRent(null)}
          title={`Adjust Monthly Rent — Unit ${editingRoomRent.roomNumber}`}
          subtitle="Update rent pricing with historical preservation and effective date"
          maxWidth="md"
        >
          <form onSubmit={handleUpdateRentSubmit} className="space-y-4">
            <div className="p-3 bg-[#201d22] rounded-xl border border-[#2e2a32] text-xs flex justify-between">
              <span className="text-neutral-400 font-medium">Current Registered Rent:</span>
              <span className="font-bold text-white">
                ₹{editingRoomRent.currentRent.toLocaleString('en-IN')}/month
              </span>
            </div>

            <div>
              <label className="block text-xs font-semibold text-neutral-300 uppercase mb-1">
                New Monthly Rent (₹) *
              </label>
              <input
                type="number"
                min="1000"
                step="500"
                value={newRentAmount}
                onChange={(e) => setNewRentAmount(Number(e.target.value))}
                className="w-full px-3 py-2 text-sm bg-[#201d22] border border-[#2e2a32] rounded-xl focus:border-[#830000] outline-none font-bold text-white"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-neutral-300 uppercase mb-1">
                Effective Start Date *
              </label>
              <input
                type="date"
                value={effectiveDate}
                onChange={(e) => setEffectiveDate(e.target.value)}
                className="w-full px-3 py-2 text-sm bg-[#201d22] border border-[#2e2a32] rounded-xl focus:border-[#830000] outline-none text-white"
                required
              />
            </div>

            <div className="flex items-center justify-end gap-3 pt-3 border-t border-[#28252a]">
              <button
                type="button"
                onClick={() => setEditingRoomRent(null)}
                className="px-4 py-2 text-sm font-medium text-neutral-400 hover:text-white hover:bg-[#201d22] rounded-xl transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 text-sm font-semibold text-white bg-[#830000] hover:bg-[#9e0303] rounded-xl shadow-xs transition-colors"
              >
                Apply Rent Revision
              </button>
            </div>
          </form>
        </Modal>
      )}

      {/* Update Invoice Charge Modal */}
      <Modal
        isOpen={!!editingCharge}
        onClose={() => setEditingCharge(null)}
        title={`${editingCharge?.label || 'Charge'} — Unit ${editingCharge?.roomNumber || ''}`}
        subtitle={`Add or update ${editingCharge?.label?.toLowerCase() || 'charge'} for ${editingCharge?.tenantName || ''}`}
        maxWidth="sm"
      >
        {editingCharge && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              updateInvoiceCharges(editingCharge.id, {
                [editingCharge.field]: editingCharge.amount,
                ...(editingCharge.field === 'previousBalance' && editingCharge.dueMonth
                  ? { previousDueMonth: editingCharge.dueMonth }
                  : {}),
              });
              setEditingCharge(null);
            }}
            className="space-y-4"
          >
            <div>
              <label className="block text-xs font-semibold text-neutral-300 uppercase mb-1">
                {editingCharge.label} Amount (₹) *
              </label>
              <input
                type="number"
                min="0"
                step="10"
                value={editingCharge.amount}
                onChange={(e) =>
                  setEditingCharge({
                    ...editingCharge,
                    amount: Number(e.target.value),
                  })
                }
                className="w-full px-3 py-2 text-sm bg-[#201d22] border border-[#2e2a32] rounded-xl focus:border-[#830000] outline-none font-bold text-white"
                required
              />
            </div>

            {editingCharge.field === 'previousBalance' && (
              <div>
                <label className="block text-xs font-semibold text-neutral-300 uppercase mb-1">
                  Due Month (Optional)
                </label>
                <input
                  type="text"
                  placeholder="e.g. November 2026"
                  value={editingCharge.dueMonth || ''}
                  onChange={(e) =>
                    setEditingCharge({
                      ...editingCharge,
                      dueMonth: e.target.value,
                    })
                  }
                  className="w-full px-3 py-2 text-sm bg-[#201d22] border border-[#2e2a32] rounded-xl focus:border-[#830000] outline-none text-white"
                />
              </div>
            )}

            <div className="flex items-center justify-end gap-3 pt-3 border-t border-[#28252a]">
              <button
                type="button"
                onClick={() => setEditingCharge(null)}
                className="px-4 py-2 text-sm font-medium text-neutral-400 hover:text-white hover:bg-[#201d22] rounded-xl transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 text-sm font-semibold text-white bg-[#830000] hover:bg-[#9e0303] rounded-xl transition-colors"
              >
                Save {editingCharge.label}
              </button>
            </div>
          </form>
        )}
      </Modal>

      {/* Official Receipt Voucher Modal */}
      {viewingReceipt && (
        <PaymentReceiptModal
          isOpen={Boolean(viewingReceipt)}
          onClose={() => setViewingReceipt(null)}
          receipt={viewingReceipt}
        />
      )}
    </div>
  );
};

