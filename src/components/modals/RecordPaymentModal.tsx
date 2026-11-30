import React, { useState, useEffect } from 'react';
import { useRentFlow } from '../../context/RentFlowContext';
import { Modal } from '../common/Modal';
import { PaymentMode } from '../../types';
import { Check, CreditCard, Banknote, Landmark } from 'lucide-react';

interface RecordPaymentModalProps {
  isOpen: boolean;
  onClose: () => void;
  preselectedTenantId?: string;
}

export const RecordPaymentModal: React.FC<RecordPaymentModalProps> = ({
  isOpen,
  onClose,
  preselectedTenantId,
}) => {
  const { tenants, rooms, invoices, selectedMonth, recordPayment } = useRentFlow();

  const activeTenants = tenants.filter((t) => t.status === 'active');

  const [tenantId, setTenantId] = useState<string>('');
  const [month, setMonth] = useState<string>(selectedMonth);
  const [amount, setAmount] = useState<number>(0);
  const [mode, setMode] = useState<PaymentMode>('UPI');
  const [referenceNo, setReferenceNo] = useState<string>('');
  const [date, setDate] = useState<string>(new Date().toISOString().split('T')[0]);
  const [notes, setNotes] = useState<string>('');

  useEffect(() => {
    if (preselectedTenantId) {
      setTenantId(preselectedTenantId);
    } else if (activeTenants.length > 0 && !tenantId) {
      setTenantId(activeTenants[0].id);
    }
  }, [preselectedTenantId, activeTenants, isOpen]);

  // Selected tenant info and pending invoice
  const selectedTenant = tenants.find((t) => t.id === tenantId);
  const selectedRoom = selectedTenant ? rooms.find((r) => r.id === selectedTenant.roomId) : null;
  const currentInvoice = invoices.find(
    (inv) => inv.tenantId === tenantId && inv.month === month
  );

  const pendingAmount = currentInvoice
    ? currentInvoice.balanceDue
    : selectedRoom
    ? selectedRoom.rent + selectedRoom.elecBill
    : 0;

  // Auto-set amount to pending amount when tenant or month changes
  useEffect(() => {
    if (pendingAmount > 0) {
      setAmount(pendingAmount);
    }
  }, [pendingAmount, tenantId, month]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!tenantId || amount <= 0) return;

    recordPayment({
      tenantId,
      amount,
      mode,
      date,
      month,
      referenceNo: referenceNo.trim() || undefined,
      notes: notes.trim() || undefined,
    });

    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Record Payment & Generate Receipt"
      subtitle="Manual financial ledger entry with immediate balance reconciliation"
      maxWidth="lg"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Tenant Selection */}
        <div>
          <label className="block text-xs font-semibold text-neutral-300 uppercase tracking-wider mb-1.5">
            Select Tenant
          </label>
          <select
            value={tenantId}
            onChange={(e) => setTenantId(e.target.value)}
            className="w-full px-3 py-2 text-sm bg-[#201d22] border border-[#2e2a32] text-white rounded-xl focus:border-[#830000] focus:ring-1 focus:ring-[#830000] outline-none"
            required
          >
            {activeTenants.map((t) => {
              const r = rooms.find((rm) => rm.id === t.roomId);
              return (
                <option key={t.id} value={t.id} className="bg-[#201d22] text-white">
                  {t.name} ({t.id}) — Room {r?.number || '—'}
                </option>
              );
            })}
          </select>
        </div>

        {/* Month & Outstanding Snapshot */}
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-semibold text-neutral-300 uppercase tracking-wider mb-1.5">
              Billing Month
            </label>
            <input
              type="month"
              value={month}
              onChange={(e) => setMonth(e.target.value)}
              className="w-full px-3 py-2 text-sm bg-[#201d22] border border-[#2e2a32] text-white rounded-xl focus:border-[#830000] focus:ring-1 focus:ring-[#830000] outline-none"
              required
            />
          </div>

          <div className="p-2.5 rounded-xl bg-amber-950/25 border border-amber-800/40 flex flex-col justify-center">
            <span className="text-[10px] font-bold text-amber-400 uppercase">
              Current Balance Due
            </span>
            <span className="text-base font-bold text-amber-300">
              ₹{pendingAmount.toLocaleString('en-IN')}
            </span>
          </div>
        </div>

        {/* Payment Amount & Quick Buttons */}
        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label className="text-xs font-semibold text-neutral-300 uppercase tracking-wider">
              Payment Amount Received (₹)
            </label>
            <div className="flex gap-1.5">
              <button
                type="button"
                onClick={() => setAmount(pendingAmount)}
                className="text-[11px] font-semibold text-red-300 bg-red-950/40 hover:bg-red-900/50 border border-red-900/40 px-2 py-0.5 rounded transition-colors"
              >
                Pay Full
              </button>
              <button
                type="button"
                onClick={() => setAmount(Math.round(pendingAmount * 0.5))}
                className="text-[11px] font-semibold text-neutral-300 bg-[#201d22] hover:bg-[#28252a] border border-[#2e2a32] px-2 py-0.5 rounded transition-colors"
              >
                Pay 50%
              </button>
            </div>
          </div>
          <input
            type="number"
            min="1"
            value={amount}
            onChange={(e) => setAmount(Number(e.target.value))}
            className="w-full px-3 py-2.5 text-base font-bold text-white bg-[#201d22] border border-[#2e2a32] rounded-xl focus:border-[#830000] focus:ring-1 focus:ring-[#830000] outline-none"
            placeholder="Enter payment amount"
            required
          />
        </div>

        {/* Payment Mode Selector */}
        <div>
          <label className="block text-xs font-semibold text-neutral-300 uppercase tracking-wider mb-1.5">
            Payment Mode
          </label>
          <div className="grid grid-cols-4 gap-2">
            {(['UPI', 'Cash', 'Bank Transfer', 'Cheque'] as PaymentMode[]).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => setMode(m)}
                className={`py-2 px-2 text-xs font-medium rounded-xl border text-center transition-all ${
                  mode === m
                    ? 'border-[#830000] bg-[#830000]/25 text-red-300 font-bold shadow-xs'
                    : 'border-[#2e2a32] text-neutral-300 bg-[#201d22]/50 hover:bg-[#201d22]'
                }`}
              >
                {m}
              </button>
            ))}
          </div>
        </div>

        {/* Date & Ref Number */}
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-semibold text-neutral-300 uppercase tracking-wider mb-1.5">
              Payment Date
            </label>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full px-3 py-2 text-sm bg-[#201d22] border border-[#2e2a32] text-white rounded-xl focus:border-[#830000] focus:ring-1 focus:ring-[#830000] outline-none"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-neutral-300 uppercase tracking-wider mb-1.5">
              Tx / Ref No. (Optional)
            </label>
            <input
              type="text"
              value={referenceNo}
              onChange={(e) => setReferenceNo(e.target.value)}
              placeholder="e.g. UPI/4910284910"
              className="w-full px-3 py-2 text-sm bg-[#201d22] border border-[#2e2a32] text-white placeholder-neutral-500 rounded-xl focus:border-[#830000] focus:ring-1 focus:ring-[#830000] outline-none"
            />
          </div>
        </div>

        {/* Notes */}
        <div>
          <label className="block text-xs font-semibold text-neutral-300 uppercase tracking-wider mb-1.5">
            Transaction Notes
          </label>
          <input
            type="text"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="e.g. Paid via GooglePay, cleared on spot."
            className="w-full px-3 py-2 text-sm bg-[#201d22] border border-[#2e2a32] text-white placeholder-neutral-500 rounded-xl focus:border-[#830000] focus:ring-1 focus:ring-[#830000] outline-none"
          />
        </div>

        {/* Actions */}
        <div className="flex items-center justify-end gap-3 pt-3 border-t border-[#28252a]">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-sm font-medium text-neutral-400 hover:text-white hover:bg-[#201d22] rounded-xl transition-colors"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="px-5 py-2 text-sm font-semibold text-white bg-[#830000] hover:bg-[#9e0303] rounded-xl shadow-xs transition-colors"
          >
            Confirm & Issue Receipt
          </button>
        </div>
      </form>
    </Modal>
  );
};

