import React, { useState } from 'react';
import { useRentFlow } from '../context/RentFlowContext';
import { PendingDueItem } from '../types';
import { Badge } from '../components/common/Badge';
import { Modal } from '../components/common/Modal';
import {
  AlertCircle,
  Clock,
  CreditCard,
  Send,
  MessageSquare,
  AlertTriangle,
  Copy,
  Check,
  MessageCircle,
} from 'lucide-react';
import { generateUnpaidBillImageBlob } from '../utils/receiptGenerator';

interface PendingDuesProps {
  onOpenRecordPaymentForTenant: (tenantId: string) => void;
}

export const PendingDues: React.FC<PendingDuesProps> = ({
  onOpenRecordPaymentForTenant,
}) => {
  const { pendingDues, rooms, invoices, userSettings, showToast, selectedMonth } = useRentFlow();

  const [selectedDueForReminder, setSelectedDueForReminder] = useState<PendingDueItem | null>(null);
  const [copied, setCopied] = useState(false);

  const totalOutstanding = pendingDues.reduce((sum, d) => sum + d.totalDue, 0);
  const totalRentDue = pendingDues.reduce((sum, d) => sum + d.rentDue, 0);
  const totalElecDue = pendingDues.reduce((sum, d) => sum + d.electricityDue, 0);

  const criticalDuesCount = pendingDues.filter((d) => d.severity === 'critical').length;
  const moderateDuesCount = pendingDues.filter((d) => d.severity === 'moderate').length;

  const handleCopyReminder = (due: PendingDueItem) => {
    const text = `Dear ${due.tenantName}, this is a payment notification from RentFlow regarding Unit ${due.roomNumber} (${due.buildingName}). You have an outstanding balance of ₹${due.totalDue.toLocaleString('en-IN')} (Rent: ₹${due.rentDue.toLocaleString('en-IN')}, Electricity: ₹${due.electricityDue.toLocaleString('en-IN')}) for billing cycle ${due.month}. Please arrange payment via UPI or net banking today. Thank you.`;

    navigator.clipboard.writeText(text);
    setCopied(true);
    showToast(`Payment reminder copied to clipboard for ${due.tenantName}`, 'success');
    setTimeout(() => setCopied(false), 2500);
  };

  const handleSendWhatsAppBillImage = async (due: PendingDueItem) => {
    const room = rooms.find((r) => r.number === due.roomNumber);
    const inv = invoices.find(
      (i) => (i.tenantId === due.tenantId || i.roomId === room?.id) && i.month === due.month
    );

    const blob = await generateUnpaidBillImageBlob({
      tenantName: due.tenantName,
      roomNumber: due.roomNumber,
      month: due.month,
      accountNumber: inv?.accountNumber || room?.meterNumber || '314000000',
      prevReading: inv?.prevReading ?? room?.prevReading ?? 0,
      currReading: inv?.currReading ?? room?.currReading ?? 0,
      unitsConsumed: inv?.unitsConsumed ?? room?.unitsConsumed ?? 0,
      elecAmount: due.electricityDue,
      rentAmount: due.rentDue,
      arrears: inv?.previousBalance ?? 0,
      other: inv?.otherCharges ?? 0,
      totalDue: inv?.totalDue ?? due.totalDue,
      totalPaid: inv?.paidAmount ?? 0,
      balanceDue: due.totalDue,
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
      a.download = `RentFlow_Pending_Bill_${due.roomNumber}_${due.month}.png`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    }

    const digits = (due.tenantPhone || '').replace(/\D/g, '');
    const waPhone = digits.length === 10 ? `91${digits}` : digits;
    const msg = encodeURIComponent(
      `Hello ${due.tenantName}, please find your Pending Rent & Electricity Bill for Unit ${due.roomNumber} (${due.month}). Total Balance Due: ₹${due.totalDue.toLocaleString('en-IN')}.`
    );
    const waUrl = waPhone ? `https://wa.me/${waPhone}?text=${msg}` : `https://wa.me/?text=${msg}`;
    window.open(waUrl, '_blank');

    showToast(
      copiedImage
        ? 'Pending bill image copied! Press Ctrl+V in WhatsApp to send.'
        : 'Pending bill image downloaded! Attach it in WhatsApp.',
      'success',
      'WhatsApp Bill Ready'
    );
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-white tracking-tight">
            Pending Dues & Overdue Balances
          </h2>
          <p className="text-xs text-neutral-400 mt-0.5">
            {pendingDues.length} residents with unpaid invoices • Aging analysis and instant payment clearing
          </p>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-5 bg-[#18161a] rounded-2xl border-l-4 border-l-rose-500 border border-[#28252a] shadow-xs">
          <span className="text-xs font-semibold text-neutral-400 uppercase tracking-wider">
            Total Outstanding
          </span>
          <div className="text-2xl font-black text-rose-400 mt-1">
            ₹{totalOutstanding.toLocaleString('en-IN')}
          </div>
          <p className="text-[11px] text-neutral-500 mt-1">Combined rent & utility liability</p>
        </div>

        <div className="p-5 bg-[#18161a] rounded-2xl border-l-4 border-l-neutral-600 border border-[#28252a] shadow-xs">
          <span className="text-xs font-semibold text-neutral-400 uppercase tracking-wider">
            Unpaid Rent
          </span>
          <div className="text-2xl font-black text-white mt-1">
            ₹{totalRentDue.toLocaleString('en-IN')}
          </div>
          <p className="text-[11px] text-neutral-500 mt-1">Primary lease obligations</p>
        </div>

        <div className="p-5 bg-[#18161a] rounded-2xl border-l-4 border-l-amber-500 border border-[#28252a] shadow-xs">
          <span className="text-xs font-semibold text-neutral-400 uppercase tracking-wider">
            Unpaid Electricity
          </span>
          <div className="text-2xl font-black text-amber-400 mt-1">
            ₹{totalElecDue.toLocaleString('en-IN')}
          </div>
          <p className="text-[11px] text-neutral-500 mt-1">Fixed monthly charges</p>
        </div>

        <div className="p-5 bg-[#18161a] rounded-2xl border-l-4 border-l-rose-700 border border-[#28252a] shadow-xs">
          <span className="text-xs font-semibold text-neutral-400 uppercase tracking-wider">
            Critical Defaults (&gt;30d)
          </span>
          <div className="text-2xl font-black text-rose-500 mt-1">{criticalDuesCount}</div>
          <p className="text-[11px] text-neutral-500 mt-1">Urgent follow-up needed</p>
        </div>
      </div>

      {/* Dues Ledger Table */}
      <div className="bg-[#18161a] rounded-2xl border border-[#28252a] shadow-xs overflow-hidden">
        <div className="p-4 border-b border-[#28252a] flex items-center justify-between">
          <h3 className="text-sm font-bold text-white">Overdue Invoices Ledger</h3>
          <span className="text-xs text-neutral-400 font-medium">Sorted by highest balance</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#1e1b20] border-b border-[#28252a] text-neutral-400 uppercase tracking-wider font-semibold text-[11px]">
              <tr>
                <th className="py-3 px-4">Resident Name</th>
                <th className="py-3 px-4">Unit / Property</th>
                <th className="py-3 px-4">Billing Month</th>
                <th className="py-3 px-4 text-right">Rent Due</th>
                <th className="py-3 px-4 text-right">Elec. Due</th>
                <th className="py-3 px-4 text-right">Total Outstanding</th>
                <th className="py-3 px-4 text-center">Aging & Status</th>
                <th className="py-3 px-4 text-right">Quick Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#28252a]">
              {pendingDues.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-neutral-500">
                    No pending dues! All invoices are completely settled.
                  </td>
                </tr>
              ) : (
                pendingDues.map((d, idx) => (
                  <tr key={idx} className="hover:bg-[#201d22] transition-colors">
                    <td className="py-3 px-4">
                      <div className="font-bold text-white text-sm">{d.tenantName}</div>
                      <div className="text-[11px] text-neutral-400">{d.tenantPhone}</div>
                    </td>
                    <td className="py-3 px-4">
                      <div className="font-semibold text-white">Unit {d.roomNumber}</div>
                      <div className="text-[11px] text-neutral-400">{d.buildingName}</div>
                    </td>
                    <td className="py-3 px-4 font-mono text-neutral-300">{d.month}</td>
                    <td className="py-3 px-4 text-right font-medium text-neutral-200">
                      ₹{d.rentDue.toLocaleString('en-IN')}
                    </td>
                    <td className="py-3 px-4 text-right font-medium text-neutral-200">
                      ₹{d.electricityDue.toLocaleString('en-IN')}
                    </td>
                    <td className="py-3 px-4 text-right font-black text-rose-400 text-sm">
                      ₹{d.totalDue.toLocaleString('en-IN')}
                    </td>
                    <td className="py-3 px-4 text-center">
                      <span
                        className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          d.severity === 'critical'
                            ? 'bg-rose-950/60 text-rose-300 border border-rose-800/40'
                            : d.severity === 'moderate'
                            ? 'bg-amber-950/60 text-amber-300 border border-amber-800/40'
                            : 'bg-[#201d22] text-neutral-300 border border-[#2e2a32]'
                        }`}
                      >
                        {d.daysOverdue} days overdue
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => handleSendWhatsAppBillImage(d)}
                          className="p-1.5 bg-emerald-950/70 hover:bg-emerald-900 text-emerald-400 hover:text-emerald-200 border border-emerald-800/60 rounded-lg transition-colors"
                          title="Send Pending Bill Image on WhatsApp"
                        >
                          <MessageCircle className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => onOpenRecordPaymentForTenant(d.tenantId)}
                          className="px-3 py-1.5 bg-[#830000] hover:bg-[#9e0303] text-white rounded-lg text-xs font-semibold shadow-xs transition-colors flex items-center gap-1"
                        >
                          <CreditCard className="w-3.5 h-3.5" />
                          <span>Collect</span>
                        </button>
                        <button
                          onClick={() => setSelectedDueForReminder(d)}
                          className="p-1.5 text-neutral-400 hover:text-white hover:bg-[#201d22] rounded-lg transition-colors border border-[#2e2a32]"
                          title="Generate payment reminder"
                        >
                          <MessageSquare className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Reminder Message Drawer / Modal */}
      {selectedDueForReminder && (
        <Modal
          isOpen={Boolean(selectedDueForReminder)}
          onClose={() => setSelectedDueForReminder(null)}
          title="Payment Reminder Notification"
          subtitle={`Message template for ${selectedDueForReminder.tenantName}`}
          maxWidth="md"
        >
          <div className="space-y-4">
            <div className="p-4 bg-[#201d22] rounded-xl border border-[#2e2a32] text-xs text-neutral-200 font-mono leading-relaxed">
              Dear {selectedDueForReminder.tenantName}, this is a payment notification from RentFlow
              regarding Unit {selectedDueForReminder.roomNumber} ({selectedDueForReminder.buildingName}
              ). You have an outstanding balance of ₹
              {selectedDueForReminder.totalDue.toLocaleString('en-IN')} (Rent: ₹
              {selectedDueForReminder.rentDue.toLocaleString('en-IN')}, Electricity: ₹
              {selectedDueForReminder.electricityDue.toLocaleString('en-IN')}) for billing cycle{' '}
              {selectedDueForReminder.month}. Please arrange payment via UPI or net banking today.
              Thank you.
            </div>

            <div className="flex items-center justify-between pt-3 border-t border-[#28252a]">
              <span className="text-xs text-neutral-400">
                Send to {selectedDueForReminder.tenantPhone}
              </span>
              <button
                onClick={() => handleCopyReminder(selectedDueForReminder)}
                className="flex items-center gap-1.5 bg-[#830000] hover:bg-[#9e0303] text-white px-4 py-2 rounded-xl text-xs font-semibold transition-colors"
              >
                {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                <span>{copied ? 'Copied!' : 'Copy to Send via WhatsApp'}</span>
              </button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
};

