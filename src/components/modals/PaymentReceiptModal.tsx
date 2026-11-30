import React, { useState } from 'react';
import { useRentFlow } from '../../context/RentFlowContext';
import { PaymentTransaction } from '../../types';
import { Modal } from '../common/Modal';
import { Badge } from '../common/Badge';
import { printReceipt, downloadReceiptHTML, numberToIndianWords, generatePaidReceiptImageBlob } from '../../utils/receiptGenerator';
import {
  Printer,
  Download,
  MessageCircle,
  Check,
  CheckCircle2,
  FileCheck2,
  ShieldCheck,
  Building,
  User,
  Zap,
  Calendar,
} from 'lucide-react';

interface PaymentReceiptModalProps {
  isOpen?: boolean;
  receipt: PaymentTransaction | null;
  onClose: () => void;
}

export const PaymentReceiptModal: React.FC<PaymentReceiptModalProps> = ({
  receipt,
  onClose,
}) => {
  const { userSettings, rooms, tenants, invoices, showToast } = useRentFlow();
  const [copied, setCopied] = useState(false);

  if (!receipt) return null;

  const room = rooms.find((r) => r.id === receipt.roomId);
  const tenant = tenants.find((t) => t.id === receipt.tenantId);
  const invoice = invoices.find(
    (inv) => inv.id === receipt.invoiceId || (inv.roomId === receipt.roomId && inv.month === receipt.month)
  );

  const orgName = userSettings.orgName || 'Vikas Property & Asset Management';
  const amountWords = numberToIndianWords(receipt.amount);
  const unitsUsed = invoice?.unitsConsumed || (room ? room.unitsConsumed : 0);
  const remainingBalance = invoice ? invoice.balanceDue : 0;
  const meterNo = room?.meterNumber || invoice?.accountNumber || tenant?.accountNumber || '314000000';

  const handlePrintReceipt = () => {
    printReceipt({ receipt, userSettings, room, tenant, invoice });
    showToast('Print dialog opened for official receipt', 'info');
  };

  const handleDownloadReceipt = () => {
    downloadReceiptHTML({ receipt, userSettings, room, tenant, invoice });
    showToast(`Receipt ${receipt.receiptNumber} downloaded`, 'success');
  };

  const handleSendWhatsAppImage = async () => {
    const blob = await generatePaidReceiptImageBlob({ receipt, userSettings, room, tenant, invoice });
    if (!blob) {
      showToast('Could not generate receipt image', 'error');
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
      a.download = `RentFlow_Receipt_${receipt.receiptNumber}_${receipt.roomNumber}.png`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    }

    const digits = (tenant?.phone || '').replace(/\D/g, '');
    const waPhone = digits.length === 10 ? `91${digits}` : digits;
    const msg = encodeURIComponent(
      `Hello ${receipt.tenantName}, please find your Rent Payment Receipt (${receipt.receiptNumber}) for Unit ${receipt.roomNumber}. Amount Paid: ₹${receipt.amount.toLocaleString('en-IN')}.`
    );
    const waUrl = waPhone ? `https://wa.me/${waPhone}?text=${msg}` : `https://wa.me/?text=${msg}`;
    window.open(waUrl, '_blank');

    setCopied(true);
    showToast(
      copiedImage
        ? 'Receipt image copied! Press Ctrl+V in WhatsApp to send.'
        : 'Receipt image downloaded! Attach it in WhatsApp.',
      'success',
      'WhatsApp Receipt Ready'
    );
    setTimeout(() => setCopied(false), 2500);
  };

  return (
    <Modal
      isOpen={Boolean(receipt)}
      onClose={onClose}
      title="Official Payment Voucher & Receipt"
      subtitle={`Verified Transaction • Voucher #${receipt.receiptNumber}`}
      maxWidth="lg"
    >
      <div className="space-y-4">
        {/* Printable/Preview Voucher Card */}
        <div className="p-5 bg-[#141216] rounded-2xl border border-[#2e2a31] text-white shadow-inner relative overflow-hidden">
          {/* Subtle Watermark */}
          <div className="absolute right-4 top-1/2 -translate-y-1/2 text-7xl font-black text-white/5 pointer-events-none select-none -rotate-12">
            PAID
          </div>

          {/* Header */}
          <div className="flex items-start justify-between pb-3.5 border-b border-[#28252a] relative z-10">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#830000] text-white flex items-center justify-center font-black text-base shadow-sm border border-red-500/30">
                RF
              </div>
              <div>
                <h4 className="font-extrabold text-sm text-white leading-tight">
                  {orgName}
                </h4>
                <p className="text-[11px] text-neutral-400">
                  Residential Property Clearing • {userSettings.adminPhone}
                </p>
              </div>
            </div>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold bg-emerald-950/80 text-emerald-400 border border-emerald-800/80">
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>Verified Payment</span>
            </span>
          </div>

          {/* Metadata Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 my-3.5 p-3 rounded-xl bg-[#1c1920] border border-[#28252c] text-xs relative z-10">
            <div>
              <span className="text-[10px] font-semibold text-neutral-400 uppercase tracking-wider">
                Receipt No
              </span>
              <div className="font-mono font-bold text-red-400 mt-0.5">
                {receipt.receiptNumber}
              </div>
            </div>

            <div>
              <span className="text-[10px] font-semibold text-neutral-400 uppercase tracking-wider">
                Payment Date
              </span>
              <div className="font-semibold text-white mt-0.5">{receipt.date}</div>
            </div>

            <div>
              <span className="text-[10px] font-semibold text-neutral-400 uppercase tracking-wider">
                Billing Month
              </span>
              <div className="font-mono font-bold text-neutral-200 mt-0.5">
                {receipt.month}
              </div>
            </div>

            <div>
              <span className="text-[10px] font-semibold text-neutral-400 uppercase tracking-wider">
                Resident Name
              </span>
              <div className="font-semibold text-white mt-0.5">{receipt.tenantName}</div>
            </div>

            <div>
              <span className="text-[10px] font-semibold text-neutral-400 uppercase tracking-wider">
                Unit & Meter
              </span>
              <div className="font-semibold text-white mt-0.5">
                Unit {receipt.roomNumber} <span className="text-neutral-500 font-mono text-[11px]">({meterNo})</span>
              </div>
            </div>

            <div>
              <span className="text-[10px] font-semibold text-neutral-400 uppercase tracking-wider">
                Payment Mode
              </span>
              <div className="font-semibold text-white mt-0.5">
                {receipt.mode} {receipt.referenceNo ? `(${receipt.referenceNo})` : ''}
              </div>
            </div>
          </div>

          {/* Breakdown Table */}
          <div className="border border-[#28252a] rounded-xl overflow-hidden bg-[#18161a] text-xs relative z-10">
            <div className="grid grid-cols-12 bg-[#201d23] text-neutral-400 font-bold px-3 py-2 text-[10px] uppercase tracking-wider border-b border-[#28252a]">
              <span className="col-span-8">Description</span>
              <span className="col-span-4 text-right">Amount (₹)</span>
            </div>
            <div className="divide-y divide-[#242126] px-3">
              <div className="grid grid-cols-12 py-2">
                <div className="col-span-8">
                  <span className="font-medium text-white">Monthly Room Rent</span>
                  <span className="block text-[10px] text-neutral-400">Regular unit lease clearance</span>
                </div>
                <div className="col-span-4 text-right font-mono font-medium text-neutral-200">
                  ₹{receipt.rentPortion.toLocaleString('en-IN')}
                </div>
              </div>

              <div className="grid grid-cols-12 py-2">
                <div className="col-span-8">
                  <span className="font-medium text-white">Electricity Sub-metering</span>
                  <span className="block text-[10px] text-neutral-400 font-mono">{unitsUsed} kWh consumed (₹9.0/unit)</span>
                </div>
                <div className="col-span-4 text-right font-mono font-medium text-amber-400">
                  ₹{receipt.elecPortion.toLocaleString('en-IN')}
                </div>
              </div>

              {invoice?.previousBalance && invoice.previousBalance !== 0 ? (
                <div className="grid grid-cols-12 py-2">
                  <div className="col-span-8">
                    <span className="font-medium text-white">Previous Balance / Arrears</span>
                  </div>
                  <div className="col-span-4 text-right font-mono font-medium text-neutral-300">
                    ₹{invoice.previousBalance.toLocaleString('en-IN')}
                  </div>
                </div>
              ) : null}
            </div>
          </div>

          {/* Total Banner */}
          <div className="mt-3.5 p-3.5 bg-gradient-to-r from-[#830000] to-[#550000] rounded-xl flex items-center justify-between text-white shadow-xs relative z-10">
            <div>
              <span className="text-[10px] uppercase font-bold tracking-wider text-red-200">
                Total Amount Cleared
              </span>
              <div className="text-xs italic text-red-100 mt-0.5 line-clamp-1">{amountWords}</div>
            </div>
            <div className="text-2xl font-black font-mono text-white">
              ₹{receipt.amount.toLocaleString('en-IN')}
            </div>
          </div>

          {/* Account Status Footer */}
          <div className="mt-3 p-2.5 rounded-xl bg-[#1c1920] border border-[#28252c] text-xs flex items-center justify-between">
            <span className="text-neutral-400 text-[11px]">
              {remainingBalance > 0
                ? `Remaining Balance Due: ₹${remainingBalance.toLocaleString('en-IN')}`
                : 'Account Balance: All monthly dues fully cleared ✓'}
            </span>
            <span className="text-[10px] font-mono text-neutral-500">
              Verified by {userSettings.adminName}
            </span>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex flex-wrap items-center justify-between gap-2.5 pt-2 border-t border-[#28252a]">
          <button
            type="button"
            onClick={handleSendWhatsAppImage}
            className="px-3 py-2 text-xs font-semibold text-emerald-300 hover:text-white bg-emerald-950/70 hover:bg-emerald-900 border border-emerald-800/60 rounded-xl flex items-center gap-1.5 transition"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <MessageCircle className="w-3.5 h-3.5" />}
            <span>{copied ? 'Image Ready!' : 'Send to WhatsApp (Image)'}</span>
          </button>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleDownloadReceipt}
              className="px-3.5 py-2 text-xs font-semibold text-neutral-200 hover:text-white bg-[#221f26] hover:bg-[#2b2730] border border-[#312d36] rounded-xl flex items-center gap-1.5 transition shadow-xs"
              title="Download standalone HTML receipt voucher"
            >
              <Download className="w-3.5 h-3.5 text-blue-400" />
              <span>Download (.HTML)</span>
            </button>

            <button
              type="button"
              onClick={handlePrintReceipt}
              className="px-4 py-2 text-xs font-semibold text-white bg-[#830000] hover:bg-[#9e0303] rounded-xl flex items-center gap-1.5 transition shadow-xs"
              title="Print official receipt or save as PDF"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Print / Save PDF</span>
            </button>
          </div>
        </div>
      </div>
    </Modal>
  );
};

