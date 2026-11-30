import * as XLSX from 'xlsx';
import { Invoice, Room, Tenant, Building, PaymentTransaction } from '../types';

interface ExportLedgerOptions {
  invoices: Invoice[];
  rooms: Room[];
  tenants: Tenant[];
  buildings: Building[];
  payments: PaymentTransaction[];
  selectedMonth?: string; // If provided, export single month or all
  filename?: string;
}

const MONTH_NAMES: { [key: string]: string } = {
  '01': 'JANUARY',
  '02': 'FEBRUARY',
  '03': 'MARCH',
  '04': 'APRIL',
  '05': 'MAY',
  '06': 'JUNE',
  '07': 'JULY',
  '08': 'AUGUST',
  '09': 'SEPTEMBER',
  '10': 'OCTOBER',
  '11': 'NOVEMBER',
  '12': 'DECEMBER',
};

export const exportComprehensiveExcelLedger = ({
  invoices,
  rooms,
  tenants,
  buildings,
  payments,
  selectedMonth,
  filename,
}: ExportLedgerOptions) => {
  const roomMap = new Map(rooms.map((r) => [r.id, r]));
  const tenantMap = new Map(tenants.map((t) => [t.id, t]));
  const paymentByInvoice = new Map<string, PaymentTransaction>();
  const paymentByRoomMonth = new Map<string, PaymentTransaction>();
  payments.forEach((p) => {
    if (p.invoiceId && !paymentByInvoice.has(p.invoiceId)) {
      paymentByInvoice.set(p.invoiceId, p);
    }
    const rmKey = `${p.roomId}:${p.month}`;
    if (!paymentByRoomMonth.has(rmKey)) {
      paymentByRoomMonth.set(rmKey, p);
    }
  });

  // Sort invoices chronologically by month, then room number
  const sortedInvoices = [...invoices].sort((a, b) => {
    if (a.month !== b.month) return a.month.localeCompare(b.month);
    return a.roomId.localeCompare(b.roomId);
  });

  // Group invoices by month
  const monthsGroup: { [month: string]: Invoice[] } = {};
  sortedInvoices.forEach((inv) => {
    if (selectedMonth && selectedMonth !== 'all' && inv.month !== selectedMonth) return;
    if (!monthsGroup[inv.month]) monthsGroup[inv.month] = [];
    monthsGroup[inv.month].push(inv);
  });

  const exportRows: any[] = [];

  let grandElec = 0;
  let grandRent = 0;
  let grandOther = 0;
  let grandArrears = 0;
  let grandTotalDue = 0;
  let grandPaid = 0;
  let grandBalance = 0;

  // Process month by month matching user's exact format
  Object.keys(monthsGroup)
    .sort()
    .forEach((mStr) => {
      const monthInvs = monthsGroup[mStr];
      const mParts = mStr.split('-');
      const monthLabel = MONTH_NAMES[mParts[1]] || mStr;

      let monthElec = 0;
      let monthUnits = 0;
      let monthRent = 0;
      let monthOther = 0;
      let monthArrears = 0;
      let monthTotalDue = 0;
      let monthPaid = 0;
      let monthBalance = 0;

      monthInvs.forEach((inv, idx) => {
        const room = roomMap.get(inv.roomId);
        const tenant = tenantMap.get(inv.tenantId);
        const payment =
          paymentByInvoice.get(inv.id) ||
          paymentByRoomMonth.get(`${inv.roomId}:${inv.month}`);

        const accNo =
          inv.accountNumber ||
          tenant?.accountNumber ||
          room?.meterNumber ||
          '314000000';
        const roomNum = room?.number || '1';
        const tenantName = tenant?.name || 'Tenant';
        const prevMeter = inv.prevReading || 0;
        const currMeter = inv.currReading || 0;
        const units = inv.unitsConsumed || 0;
        const elec = inv.electricityAmount || 0;
        const rent = inv.rentAmount || 0;
        const other = inv.otherCharges || 0;
        const arrears = inv.previousBalance || 0;
        const total = inv.totalDue || rent + elec + other + arrears;
        const paid = inv.paidAmount || (payment ? payment.amount : 0);
        const bal = inv.balanceDue !== undefined ? inv.balanceDue : total - paid;

        // Payment date format DD-MM-YYYY
        let pDate = inv.paymentDate || 'NA';
        if (pDate === 'NA' && payment?.date) {
          const dp = payment.date.split('-');
          if (dp.length === 3) pDate = `${dp[2]}-${dp[1]}-${dp[0]}`;
        }

        const pMode =
          inv.paymentMode ||
          (paid > 0 ? payment?.mode || 'Cash' : 'NA');

        monthElec += elec;
        monthUnits += units;
        monthRent += rent;
        monthOther += other;
        monthArrears += arrears;
        monthTotalDue += total;
        monthPaid += paid;
        monthBalance += bal;

        exportRows.push({
          'Month': idx === 0 ? monthLabel : '',
          'Tenant ID': accNo,
          'Room No.': roomNum,
          'Name ': tenantName,
          'Last Meter': prevMeter,
          'Curr Meter': currMeter,
          'Units Used': units,
          'El. Bill': elec,
          'Ment+rent': rent,
          ' Fine/R.Cost': other,
          'Last Due': arrears,
          'Total': total,
          'Paid Amount': paid > 0 ? paid : 0,
          'Left Amount ': bal,
          'Date': pDate,
          '(cash\\UPI)': pMode,
        });
      });

      // Month TOTAL row
      exportRows.push({
        'Month': '',
        'Tenant ID': 'TOTAL',
        'Room No.': '',
        'Name ': '',
        'Last Meter': '',
        'Curr Meter': '',
        'Units Used': monthUnits,
        'El. Bill': monthElec,
        'Ment+rent': monthRent,
        ' Fine/R.Cost': monthOther,
        'Last Due': monthArrears,
        'Total': monthTotalDue,
        'Paid Amount': monthPaid,
        'Left Amount ': monthBalance,
        'Date': '',
        '(cash\\UPI)': '',
      });

      // Empty separator row between months
      exportRows.push({});

      grandElec += monthElec;
      grandRent += monthRent;
      grandOther += monthOther;
      grandArrears += monthArrears;
      grandTotalDue += monthTotalDue;
      grandPaid += monthPaid;
      grandBalance += monthBalance;
    });

  // GRAND TOTAL Row if multiple months
  if (Object.keys(monthsGroup).length > 1) {
    exportRows.push({
      'Month': 'GRAND TOTAL',
      'Tenant ID': 'ALL MONTHS',
      'Room No.': '',
      'Name ': '',
      'Last Meter': '',
      'Curr Meter': '',
      'Units Used': '',
      'El. Bill': grandElec,
      'Ment+rent': grandRent,
      ' Fine/R.Cost': grandOther,
      'Last Due': grandArrears,
      'Total': grandTotalDue,
      'Paid Amount': grandPaid,
      'Left Amount ': grandBalance,
      'Date': '',
      '(cash\\UPI)': '',
    });
  }

  // Create Sheet
  const ws = XLSX.utils.json_to_sheet(exportRows);

  // Set column widths for readability
  ws['!cols'] = [
    { wch: 14 }, // Month
    { wch: 14 }, // Tenant ID
    { wch: 10 }, // Room No.
    { wch: 18 }, // Name 
    { wch: 12 }, // Last Meter
    { wch: 12 }, // Curr Meter
    { wch: 12 }, // Units Used
    { wch: 12 }, // El. Bill
    { wch: 12 }, // Ment+rent
    { wch: 14 }, // Fine/R.Cost
    { wch: 12 }, // Last Due
    { wch: 12 }, // Total
    { wch: 14 }, // Paid Amount
    { wch: 14 }, // Left Amount 
    { wch: 14 }, // Date
    { wch: 14 }, // (cash\UPI)
  ];

  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'Rental_Ledger_2026');

  const defaultName = selectedMonth && selectedMonth !== 'all'
    ? `RentFlow_Ledger_${selectedMonth}.xlsx`
    : `RentFlow_Master_Ledger_2026.xlsx`;

  XLSX.writeFile(wb, filename || defaultName);
};

