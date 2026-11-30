import React, { useState } from 'react';
import { useRentFlow } from '../context/RentFlowContext';
import { PaymentTransaction } from '../types';
import { Badge } from '../components/common/Badge';
import { PaymentReceiptModal } from '../components/modals/PaymentReceiptModal';
import {
  Plus,
  Printer,
  Search,
  Receipt,
} from 'lucide-react';

interface PaymentsTransactionsProps {
  onOpenRecordPayment: () => void;
}

export const PaymentsTransactions: React.FC<PaymentsTransactionsProps> = ({
  onOpenRecordPayment,
}) => {
  const { filteredPayments } = useRentFlow();

  const [search, setSearch] = useState('');
  const [filterMode, setFilterMode] = useState<string>('all');
  const [viewingReceipt, setViewingReceipt] = useState<PaymentTransaction | null>(null);

  const displayedPayments = filteredPayments.filter((p) => {
    const matchMode = filterMode === 'all' || p.mode === filterMode;
    const matchQuery =
      !search.trim() ||
      p.tenantName.toLowerCase().includes(search.toLowerCase()) ||
      p.receiptNumber.toLowerCase().includes(search.toLowerCase()) ||
      p.roomNumber.toLowerCase().includes(search.toLowerCase()) ||
      (p.referenceNo && p.referenceNo.toLowerCase().includes(search.toLowerCase()));
    return matchMode && matchQuery;
  });

  const totalSettled = displayedPayments.reduce((sum, p) => sum + p.amount, 0);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-white tracking-tight">
            Financial Transactions & Clearing Ledger
          </h2>
          <p className="text-xs text-neutral-400 mt-0.5">
            {displayedPayments.length} recorded vouchers • Real-time bank, UPI & cash settlements
          </p>
        </div>

        <button
          onClick={onOpenRecordPayment}
          className="flex items-center gap-2 bg-[#830000] hover:bg-[#9e0303] text-white px-4 py-2 rounded-xl text-xs font-semibold shadow-xs transition-colors"
        >
          <Plus className="w-4 h-4" />
          <span>Record New Payment</span>
        </button>
      </div>

      {/* Filter toolbar */}
      <div className="flex flex-wrap items-center gap-3 bg-[#18161a] p-3.5 rounded-2xl border border-[#28252a] shadow-xs">
        <div className="relative flex-1 max-w-sm">
          <Search className="w-3.5 h-3.5 text-neutral-500 absolute left-3 top-2.5" />
          <input
            type="text"
            placeholder="Search receipt, tenant, unit, UTR ref..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-8 pr-3 py-1.5 text-xs bg-[#201d22] text-neutral-100 placeholder-neutral-500 rounded-xl border border-[#2e2a32] focus:border-[#830000] outline-none"
          />
        </div>

        <div className="flex items-center gap-1.5 bg-[#201d22] px-3 py-1.5 rounded-xl border border-[#2e2a32] text-xs text-neutral-300">
          <span className="text-neutral-400">Payment Mode:</span>
          <select
            value={filterMode}
            onChange={(e) => setFilterMode(e.target.value)}
            className="bg-transparent text-neutral-200 font-medium outline-none cursor-pointer"
          >
            <option value="all" className="bg-[#18161a] text-neutral-200">All Modes</option>
            <option value="UPI" className="bg-[#18161a] text-neutral-200">UPI</option>
            <option value="Cash" className="bg-[#18161a] text-neutral-200">Cash</option>
            <option value="Bank Transfer" className="bg-[#18161a] text-neutral-200">Bank Transfer</option>
            <option value="Cheque" className="bg-[#18161a] text-neutral-200">Cheque</option>
          </select>
        </div>

        <div className="ml-auto font-bold text-sm text-neutral-200">
          Total Settled: <span className="text-emerald-400">₹{totalSettled.toLocaleString('en-IN')}</span>
        </div>
      </div>

      {/* Transactions Table */}
      <div className="bg-[#18161a] rounded-2xl border border-[#28252a] shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#1e1b20] border-b border-[#28252a] text-neutral-400 uppercase tracking-wider font-semibold text-[11px]">
              <tr>
                <th className="py-3 px-4">Receipt / Date</th>
                <th className="py-3 px-4">Resident</th>
                <th className="py-3 px-4">Unit</th>
                <th className="py-3 px-4">Month</th>
                <th className="py-3 px-4 text-right">Rent Paid</th>
                <th className="py-3 px-4 text-right">Elec Paid</th>
                <th className="py-3 px-4 text-right">Total Settled</th>
                <th className="py-3 px-4">Mode / Ref</th>
                <th className="py-3 px-4 text-center">Receipt Voucher</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#28252a]">
              {displayedPayments.length === 0 ? (
                <tr>
                  <td colSpan={9} className="py-8 text-center text-neutral-500">
                    No payment records found matching criteria.
                  </td>
                </tr>
              ) : (
                displayedPayments.map((p) => (
                  <tr key={p.id} className="hover:bg-[#201d22] transition-colors">
                    <td className="py-3 px-4">
                      <div className="font-bold text-white font-mono">{p.receiptNumber}</div>
                      <div className="text-[11px] text-neutral-400 mt-0.5">{p.date}</div>
                    </td>
                    <td className="py-3 px-4 font-semibold text-white">{p.tenantName}</td>
                    <td className="py-3 px-4 text-neutral-300">Unit {p.roomNumber}</td>
                    <td className="py-3 px-4 text-neutral-400 font-mono">{p.month}</td>
                    <td className="py-3 px-4 text-right font-medium text-neutral-300">
                      ₹{p.rentPortion.toLocaleString('en-IN')}
                    </td>
                    <td className="py-3 px-4 text-right font-medium text-neutral-300">
                      ₹{p.elecPortion.toLocaleString('en-IN')}
                    </td>
                    <td className="py-3 px-4 text-right font-bold text-emerald-400 text-sm">
                      ₹{p.amount.toLocaleString('en-IN')}
                    </td>
                    <td className="py-3 px-4">
                      <Badge status={p.mode} />
                      {p.referenceNo && (
                        <div className="text-[10px] text-neutral-500 font-mono mt-0.5 truncate max-w-[130px]">
                          {p.referenceNo}
                        </div>
                      )}
                    </td>
                    <td className="py-3 px-4 text-center">
                      <button
                        onClick={() => setViewingReceipt(p)}
                        className="px-2.5 py-1 text-xs font-semibold text-red-400 hover:text-white bg-[#201d22] hover:bg-[#830000] rounded-lg transition-colors border border-[#2e2a32] hover:border-[#830000] flex items-center gap-1.5 mx-auto"
                      >
                        <Receipt className="w-3.5 h-3.5" />
                        <span>View Voucher</span>
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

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
