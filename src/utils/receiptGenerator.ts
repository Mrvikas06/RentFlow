import { PaymentTransaction, UserProfileSettings, Invoice, Room, Tenant } from '../types';

export function numberToIndianWords(num: number): string {
  if (!num || !Number.isFinite(num)) return 'Zero Rupees Only';
  const a = [
    '', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten',
    'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen', 'Seventeen', 'Eighteen', 'Nineteen',
  ];
  const b = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];

  const convertTwoDigits = (n: number): string => {
    if (n === 0) return '';
    if (n < 20) return a[n];
    return b[Math.floor(n / 10)] + (n % 10 !== 0 ? ' ' + a[n % 10] : '');
  };

  const convertThreeDigits = (n: number): string => {
    const hundred = Math.floor(n / 100);
    const rest = n % 100;
    let res = '';
    if (hundred > 0) {
      res += a[hundred] + ' Hundred';
    }
    if (rest > 0) {
      if (res) res += ' ';
      res += convertTwoDigits(rest);
    }
    return res;
  };

  const integerPart = Math.floor(Math.abs(num));
  if (integerPart === 0) return 'Zero Rupees Only';

  let remaining = integerPart;
  const crore = Math.floor(remaining / 10000000);
  remaining %= 10000000;
  const lakh = Math.floor(remaining / 100000);
  remaining %= 100000;
  const thousand = Math.floor(remaining / 1000);
  remaining %= 1000;
  const hundreds = remaining;

  const parts: string[] = [];
  if (crore > 0) parts.push(convertThreeDigits(crore) + ' Crore');
  if (lakh > 0) parts.push(convertThreeDigits(lakh) + ' Lakh');
  if (thousand > 0) parts.push(convertThreeDigits(thousand) + ' Thousand');
  if (hundreds > 0) parts.push(convertThreeDigits(hundreds));

  return 'Rupees ' + parts.join(' ') + ' Only';
}

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function generateReceiptHTML(params: {
  receipt: PaymentTransaction;
  userSettings?: UserProfileSettings;
  room?: Room;
  tenant?: Tenant;
  invoice?: Invoice;
}): string {
  const { receipt, userSettings, room, tenant, invoice } = params;
  const orgName = escapeHtml(userSettings?.orgName || 'Vikas Property & Asset Management');
  const adminName = escapeHtml(userSettings?.adminName || 'Vikas');
  const adminPhone = escapeHtml(userSettings?.adminPhone || '+91 98765 43210');

  const amountInWords = numberToIndianWords(receipt.amount);
  const remainingBalance = invoice ? invoice.balanceDue : 0;
  const meterNo = escapeHtml(room?.meterNumber || invoice?.accountNumber || tenant?.accountNumber || '314000000');
  const unitsConsumed = invoice?.unitsConsumed || (room ? room.unitsConsumed : 0);
  const safeReceiptNo = escapeHtml(receipt.receiptNumber);
  const safeTenantName = escapeHtml(receipt.tenantName);
  const safeRoomNumber = escapeHtml(receipt.roomNumber);
  const safeDate = escapeHtml(receipt.date);
  const safeMonth = escapeHtml(receipt.month);
  const safeMode = escapeHtml(receipt.mode);
  const safeRef = escapeHtml(receipt.referenceNo || 'Direct Ledger Entry');

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>Receipt - ${receipt.receiptNumber}</title>
  <style>
    @page {
      size: A4 portrait;
      margin: 15mm;
    }
    * {
      box-sizing: border-box;
      margin: 0;
      padding: 0;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
    }
    body {
      background: #f8fafc;
      color: #0f172a;
      padding: 30px 15px;
      display: flex;
      justify-content: center;
    }
    .receipt-card {
      background: #ffffff;
      width: 100%;
      max-width: 680px;
      border: 2px solid #830000;
      border-radius: 16px;
      padding: 36px;
      box-shadow: 0 10px 25px -5px rgba(0, 0, 0, 0.1);
      position: relative;
    }
    .watermark {
      position: absolute;
      top: 50%;
      left: 50%;
      transform: translate(-50%, -50%) rotate(-30deg);
      font-size: 80px;
      font-weight: 900;
      color: rgba(131, 0, 0, 0.04);
      letter-spacing: 6px;
      pointer-events: none;
      text-transform: uppercase;
      z-index: 0;
    }
    .header {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      border-bottom: 2px solid #f1f5f9;
      padding-bottom: 20px;
      position: relative;
      z-index: 1;
    }
    .brand-logo {
      display: flex;
      align-items: center;
      gap: 12px;
    }
    .logo-badge {
      width: 48px;
      height: 48px;
      background: #830000;
      color: white;
      border-radius: 12px;
      display: flex;
      align-items: center;
      justify-content: center;
      font-weight: 900;
      font-size: 20px;
      letter-spacing: -1px;
    }
    .org-title {
      font-size: 18px;
      font-weight: 800;
      color: #0f172a;
    }
    .org-subtitle {
      font-size: 12px;
      color: #64748b;
      margin-top: 2px;
    }
    .receipt-badge {
      background: #ecfdf5;
      color: #065f46;
      border: 1px solid #a7f3d0;
      padding: 6px 14px;
      border-radius: 9999px;
      font-size: 12px;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }
    .meta-grid {
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      gap: 16px;
      margin-top: 24px;
      padding: 16px;
      background: #f8fafc;
      border-radius: 12px;
      border: 1px solid #e2e8f0;
      position: relative;
      z-index: 1;
    }
    .meta-item {
      font-size: 12px;
    }
    .meta-label {
      color: #64748b;
      font-weight: 600;
      text-transform: uppercase;
      font-size: 10px;
      letter-spacing: 0.5px;
    }
    .meta-val {
      font-weight: 700;
      color: #0f172a;
      margin-top: 2px;
      font-size: 13px;
    }
    .table-container {
      margin-top: 24px;
      border: 1px solid #e2e8f0;
      border-radius: 12px;
      overflow: hidden;
      position: relative;
      z-index: 1;
    }
    table {
      width: 100%;
      border-collapse: collapse;
      text-align: left;
      font-size: 13px;
    }
    th {
      background: #f1f5f9;
      color: #475569;
      padding: 12px 16px;
      font-weight: 700;
      font-size: 11px;
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }
    td {
      padding: 12px 16px;
      border-top: 1px solid #f1f5f9;
      color: #1e293b;
    }
    .text-right {
      text-align: right;
    }
    .font-mono {
      font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
    }
    .total-banner {
      margin-top: 24px;
      padding: 18px 24px;
      background: #830000;
      color: white;
      border-radius: 12px;
      display: flex;
      justify-content: space-between;
      align-items: center;
      position: relative;
      z-index: 1;
    }
    .total-label {
      font-size: 12px;
      text-transform: uppercase;
      letter-spacing: 1px;
      font-weight: 600;
      opacity: 0.9;
    }
    .total-words {
      font-size: 12px;
      margin-top: 4px;
      opacity: 0.95;
      font-style: italic;
    }
    .total-amount {
      font-size: 26px;
      font-weight: 900;
      font-family: ui-monospace, monospace;
    }
    .footer {
      margin-top: 32px;
      display: flex;
      justify-content: space-between;
      align-items: flex-end;
      padding-top: 20px;
      border-top: 1px dashed #cbd5e1;
      position: relative;
      z-index: 1;
    }
    .notes-box {
      font-size: 11px;
      color: #64748b;
      max-width: 320px;
      line-height: 1.5;
    }
    .signature-box {
      text-align: center;
    }
    .seal-stamp {
      display: inline-block;
      padding: 4px 12px;
      border: 2px solid #059669;
      color: #059669;
      border-radius: 6px;
      font-size: 11px;
      font-weight: 800;
      text-transform: uppercase;
      letter-spacing: 1px;
      margin-bottom: 6px;
      transform: rotate(-3deg);
    }
    .sign-line {
      font-size: 11px;
      font-weight: 700;
      color: #0f172a;
    }
    .sign-caption {
      font-size: 10px;
      color: #64748b;
    }
    @media print {
      body {
        background: white;
        padding: 0;
      }
      .receipt-card {
        box-shadow: none;
        border: 2px solid #830000;
        max-width: 100%;
        margin: 0;
      }
    }
  </style>
</head>
<body>
  <div class="receipt-card">
    <div class="watermark">PAID</div>
    
    <div class="header">
      <div class="brand-logo">
        <div class="logo-badge">RF</div>
        <div>
          <div class="org-title">${orgName}</div>
          <div class="org-subtitle">Residential & Commercial Property Management • ${adminPhone}</div>
        </div>
      </div>
      <div class="receipt-badge">✓ Verified Payment</div>
    </div>

    <div class="meta-grid">
      <div class="meta-item">
        <div class="meta-label">Receipt Voucher No</div>
        <div class="meta-val font-mono" style="color:#830000">${safeReceiptNo}</div>
      </div>
      <div class="meta-item">
        <div class="meta-label">Payment Date</div>
        <div class="meta-val">${safeDate}</div>
      </div>
      <div class="meta-item">
        <div class="meta-label">Resident Name</div>
        <div class="meta-val">${safeTenantName}</div>
      </div>
      <div class="meta-item">
        <div class="meta-label">Allocated Unit</div>
        <div class="meta-val">Unit ${safeRoomNumber} (Meter: ${meterNo})</div>
      </div>
      <div class="meta-item">
        <div class="meta-label">Billing Month</div>
        <div class="meta-val font-mono">${safeMonth}</div>
      </div>
      <div class="meta-item">
        <div class="meta-label">Payment Mode & Reference</div>
        <div class="meta-val">${safeMode} • ${safeRef}</div>
      </div>
    </div>

    <div class="table-container">
      <table>
        <thead>
          <tr>
            <th>Description</th>
            <th class="text-right">Unit Metric</th>
            <th class="text-right">Amount (₹)</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td><strong>Room Rent & Unit Maintenance</strong><br><span style="font-size:11px;color:#64748b">Monthly occupancy lease fee</span></td>
            <td class="text-right font-mono">1 Month</td>
            <td class="text-right font-mono">₹${receipt.rentPortion.toLocaleString('en-IN')}</td>
          </tr>
          <tr>
            <td><strong>Electricity Sub-Meter Consumption</strong><br><span style="font-size:11px;color:#64748b">Direct meter clearing (₹9.0/unit)</span></td>
            <td class="text-right font-mono">${unitsConsumed} kWh</td>
            <td class="text-right font-mono">₹${receipt.elecPortion.toLocaleString('en-IN')}</td>
          </tr>
          ${invoice?.previousBalance && invoice.previousBalance !== 0 ? `
          <tr>
            <td><strong>Previous Balance / Arrears Cleared</strong></td>
            <td class="text-right font-mono">—</td>
            <td class="text-right font-mono">₹${invoice.previousBalance.toLocaleString('en-IN')}</td>
          </tr>
          ` : ''}
          ${invoice?.otherCharges && invoice.otherCharges > 0 ? `
          <tr>
            <td><strong>Other Charges / Repair Cost</strong></td>
            <td class="text-right font-mono">—</td>
            <td class="text-right font-mono">₹${invoice.otherCharges.toLocaleString('en-IN')}</td>
          </tr>
          ` : ''}
        </tbody>
      </table>
    </div>

    <div class="total-banner">
      <div>
        <div class="total-label">Total Amount Paid</div>
        <div class="total-words">${amountInWords}</div>
      </div>
      <div class="total-amount">₹${receipt.amount.toLocaleString('en-IN')}</div>
    </div>

    ${remainingBalance > 0 ? `
    <div style="margin-top:14px;padding:10px 14px;background:#fef2f2;border:1px solid #fecaca;border-radius:10px;font-size:12px;color:#991b1b;display:flex;justify-content:space-between;">
      <span>Remaining Balance Due:</span>
      <strong class="font-mono">₹${remainingBalance.toLocaleString('en-IN')}</strong>
    </div>
    ` : `
    <div style="margin-top:14px;padding:10px 14px;background:#f0fdf4;border:1px solid #bbf7d0;border-radius:10px;font-size:12px;color:#166534;display:flex;justify-content:space-between;">
      <span>Account Balance Status:</span>
      <strong>✓ All dues fully cleared for this billing cycle</strong>
    </div>
    `}

    <div class="footer">
      <div class="notes-box">
        <strong>Terms & Conditions:</strong><br>
        This is an official system-generated payment receipt from ${orgName}. All sub-meter readings and rent records are stored securely on local device vault.
      </div>
      <div class="signature-box">
        <div class="seal-stamp">✓ Verified & Cleared</div>
        <div class="sign-line">${adminName}</div>
        <div class="sign-caption">Authorized Property Manager</div>
      </div>
    </div>
  </div>
</body>
</html>`;
}

export function printReceipt(params: {
  receipt: PaymentTransaction;
  userSettings?: UserProfileSettings;
  room?: Room;
  tenant?: Tenant;
  invoice?: Invoice;
}) {
  const html = generateReceiptHTML(params);
  const iframe = document.createElement('iframe');
  iframe.style.position = 'fixed';
  iframe.style.right = '0';
  iframe.style.bottom = '0';
  iframe.style.width = '0';
  iframe.style.height = '0';
  iframe.style.border = '0';
  document.body.appendChild(iframe);

  const doc = iframe.contentWindow?.document;
  if (!doc || !iframe.contentWindow) {
    document.body.removeChild(iframe);
    return;
  }

  doc.open();
  doc.write(html);
  doc.close();

  setTimeout(() => {
    iframe.contentWindow?.focus();
    iframe.contentWindow?.print();
    setTimeout(() => {
      if (iframe.parentNode) {
        document.body.removeChild(iframe);
      }
    }, 1000);
  }, 250);
}

export function downloadReceiptHTML(params: {
  receipt: PaymentTransaction;
  userSettings?: UserProfileSettings;
  room?: Room;
  tenant?: Tenant;
  invoice?: Invoice;
}) {
  const html = generateReceiptHTML(params);
  const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `RentFlow_Receipt_${params.receipt.receiptNumber}_${params.receipt.roomNumber}.html`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export async function generateUnpaidBillImageBlob(params: {
  tenantName: string;
  roomNumber: string;
  month: string;
  accountNumber: string;
  prevReading: number;
  currReading: number;
  unitsConsumed: number;
  elecAmount: number;
  rentAmount: number;
  arrears: number;
  other: number;
  totalDue: number;
  totalPaid: number;
  balanceDue: number;
  userSettings?: UserProfileSettings;
}): Promise<Blob | null> {
  const {
    tenantName,
    roomNumber,
    month,
    accountNumber,
    prevReading,
    currReading,
    unitsConsumed,
    elecAmount,
    rentAmount,
    arrears,
    other,
    totalPaid,
    balanceDue,
    userSettings,
  } = params;

  const canvas = document.createElement('canvas');
  canvas.width = 800;
  canvas.height = 880;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  const orgName = userSettings?.orgName || 'Vikas Property & Asset Management';
  const adminPhone = userSettings?.adminPhone || '+91 98765 43210';

  // Background
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Top crimson border bar
  ctx.fillStyle = '#830000';
  ctx.fillRect(0, 0, canvas.width, 14);

  // Header Logo Badge
  ctx.fillStyle = '#830000';
  ctx.beginPath();
  ctx.roundRect(44, 44, 56, 56, 12);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 24px Segoe UI, Arial, sans-serif';
  ctx.fillText('RF', 56, 81);

  // Org Name & Phone
  ctx.fillStyle = '#0f172a';
  ctx.font = 'bold 24px Segoe UI, Arial, sans-serif';
  ctx.fillText(orgName, 118, 68);
  ctx.fillStyle = '#64748b';
  ctx.font = '15px Segoe UI, Arial, sans-serif';
  ctx.fillText(`Property Management • ${adminPhone}`, 118, 94);

  // Pending Bill Pill
  ctx.fillStyle = '#fef2f2';
  ctx.beginPath();
  ctx.roundRect(570, 50, 186, 38, 19);
  ctx.fill();
  ctx.strokeStyle = '#fecaca';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.fillStyle = '#b91c1c';
  ctx.font = 'bold 14px Segoe UI, Arial, sans-serif';
  ctx.fillText('RENT BILL • DUE', 602, 74);

  // Divider
  ctx.strokeStyle = '#e2e8f0';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(44, 124);
  ctx.lineTo(756, 124);
  ctx.stroke();

  // Tenant Info Box
  ctx.fillStyle = '#f8fafc';
  ctx.beginPath();
  ctx.roundRect(44, 144, 712, 128, 14);
  ctx.fill();
  ctx.strokeStyle = '#e2e8f0';
  ctx.stroke();

  const drawMeta = (label: string, val: string, x: number, y: number) => {
    ctx.fillStyle = '#64748b';
    ctx.font = 'bold 12px Segoe UI, Arial, sans-serif';
    ctx.fillText(label.toUpperCase(), x, y);
    ctx.fillStyle = '#0f172a';
    ctx.font = 'bold 18px Segoe UI, Arial, sans-serif';
    ctx.fillText(val, x, y + 24);
  };

  drawMeta('Resident Name', tenantName, 68, 174);
  drawMeta('Unit / Room', `Unit ${roomNumber}`, 320, 174);
  drawMeta('Billing Month', month, 550, 174);
  drawMeta('Meter / Acc No', accountNumber, 68, 228);
  drawMeta('Meter Reading', `${prevReading} → ${currReading} (${unitsConsumed} u)`, 320, 228);

  // Table Header
  ctx.fillStyle = '#f1f5f9';
  ctx.beginPath();
  ctx.roundRect(44, 296, 712, 44, 10);
  ctx.fill();
  ctx.fillStyle = '#475569';
  ctx.font = 'bold 13px Segoe UI, Arial, sans-serif';
  ctx.fillText('CHARGE DESCRIPTION', 64, 323);
  ctx.textAlign = 'right';
  ctx.fillText('AMOUNT (₹)', 736, 323);
  ctx.textAlign = 'left';

  // Table Rows
  let rowY = 374;
  const drawRow = (title: string, sub: string, amt: string, color = '#0f172a') => {
    ctx.fillStyle = '#0f172a';
    ctx.font = 'bold 17px Segoe UI, Arial, sans-serif';
    ctx.fillText(title, 64, rowY);
    ctx.fillStyle = '#64748b';
    ctx.font = '13px Segoe UI, Arial, sans-serif';
    ctx.fillText(sub, 64, rowY + 20);

    ctx.fillStyle = color;
    ctx.font = 'bold 18px Consolas, monospace';
    ctx.textAlign = 'right';
    ctx.fillText(amt, 736, rowY + 10);
    ctx.textAlign = 'left';

    ctx.strokeStyle = '#f1f5f9';
    ctx.beginPath();
    ctx.moveTo(44, rowY + 38);
    ctx.lineTo(756, rowY + 38);
    ctx.stroke();
    rowY += 64;
  };

  drawRow('Monthly Room Rent & Maintenance', 'Regular monthly unit lease', `₹${rentAmount.toLocaleString('en-IN')}`);
  drawRow(
    'Electricity Sub-Meter Bill',
    `Prev: ${prevReading} • Curr: ${currReading} • Used: ${unitsConsumed} kWh`,
    `₹${elecAmount.toLocaleString('en-IN')}`
  );
  if (arrears !== 0) {
    drawRow('Previous Balance / Arrears', 'Carried forward from last month', `₹${arrears.toLocaleString('en-IN')}`);
  }
  if (other > 0) {
    drawRow('Other Charges / Fine', 'Additional maintenance or repair', `₹${other.toLocaleString('en-IN')}`);
  }
  if (totalPaid > 0) {
    drawRow('Amount Already Paid', 'Partial payment received', `-₹${totalPaid.toLocaleString('en-IN')}`, '#059669');
  }

  // Total Balance Due Banner
  const bannerY = Math.max(rowY + 16, 680);
  ctx.fillStyle = '#830000';
  ctx.beginPath();
  ctx.roundRect(44, bannerY, 712, 96, 14);
  ctx.fill();

  ctx.fillStyle = '#fecaca';
  ctx.font = 'bold 13px Segoe UI, Arial, sans-serif';
  ctx.fillText('TOTAL BALANCE DUE', 68, bannerY + 32);

  ctx.fillStyle = '#ffffff';
  ctx.font = 'italic 14px Segoe UI, Arial, sans-serif';
  ctx.fillText(numberToIndianWords(balanceDue), 68, bannerY + 62);

  ctx.font = 'bold 34px Consolas, monospace';
  ctx.textAlign = 'right';
  ctx.fillText(`₹${balanceDue.toLocaleString('en-IN')}`, 732, bannerY + 58);
  ctx.textAlign = 'left';

  // Footer
  ctx.fillStyle = '#64748b';
  ctx.font = '13px Segoe UI, Arial, sans-serif';
  ctx.fillText('Please clear your monthly dues at the earliest. Thank you!', 44, bannerY + 132);

  return new Promise((resolve) => {
    canvas.toBlob((blob) => resolve(blob), 'image/png');
  });
}

export async function generatePaidReceiptImageBlob(params: {
  receipt: PaymentTransaction;
  userSettings?: UserProfileSettings;
  room?: Room;
  tenant?: Tenant;
  invoice?: Invoice;
}): Promise<Blob | null> {
  const { receipt, userSettings, room, tenant, invoice } = params;
  const canvas = document.createElement('canvas');
  canvas.width = 800;
  canvas.height = 880;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  const orgName = userSettings?.orgName || 'Vikas Property & Asset Management';
  const adminPhone = userSettings?.adminPhone || '+91 98765 43210';
  const meterNo = room?.meterNumber || invoice?.accountNumber || tenant?.accountNumber || '314000000';
  const unitsConsumed = invoice?.unitsConsumed || (room ? room.unitsConsumed : 0);
  const remainingBalance = invoice ? invoice.balanceDue : 0;

  // Background
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Top crimson border bar
  ctx.fillStyle = '#830000';
  ctx.fillRect(0, 0, canvas.width, 14);

  // Header Logo Badge
  ctx.fillStyle = '#830000';
  ctx.beginPath();
  ctx.roundRect(44, 44, 56, 56, 12);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 24px Segoe UI, Arial, sans-serif';
  ctx.fillText('RF', 56, 81);

  // Org Name & Phone
  ctx.fillStyle = '#0f172a';
  ctx.font = 'bold 24px Segoe UI, Arial, sans-serif';
  ctx.fillText(orgName, 118, 68);
  ctx.fillStyle = '#64748b';
  ctx.font = '15px Segoe UI, Arial, sans-serif';
  ctx.fillText(`Property Management • ${adminPhone}`, 118, 94);

  // Verified Paid Pill
  ctx.fillStyle = '#ecfdf5';
  ctx.beginPath();
  ctx.roundRect(560, 50, 196, 38, 19);
  ctx.fill();
  ctx.strokeStyle = '#a7f3d0';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.fillStyle = '#065f46';
  ctx.font = 'bold 14px Segoe UI, Arial, sans-serif';
  ctx.fillText('✓ VERIFIED PAID', 592, 74);

  // Divider
  ctx.strokeStyle = '#e2e8f0';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(44, 124);
  ctx.lineTo(756, 124);
  ctx.stroke();

  // Meta Box
  ctx.fillStyle = '#f8fafc';
  ctx.beginPath();
  ctx.roundRect(44, 144, 712, 134, 14);
  ctx.fill();
  ctx.strokeStyle = '#e2e8f0';
  ctx.stroke();

  const drawMeta = (label: string, val: string, x: number, y: number, color = '#0f172a') => {
    ctx.fillStyle = '#64748b';
    ctx.font = 'bold 12px Segoe UI, Arial, sans-serif';
    ctx.fillText(label.toUpperCase(), x, y);
    ctx.fillStyle = color;
    ctx.font = 'bold 17px Segoe UI, Arial, sans-serif';
    ctx.fillText(val, x, y + 23);
  };

  drawMeta('Receipt Voucher No', receipt.receiptNumber, 68, 174, '#830000');
  drawMeta('Payment Date', receipt.date, 320, 174);
  drawMeta('Billing Month', receipt.month, 550, 174);
  drawMeta('Resident Name', receipt.tenantName, 68, 232);
  drawMeta('Unit & Meter', `Unit ${receipt.roomNumber} (${meterNo})`, 320, 232);
  drawMeta('Payment Mode', receipt.mode, 550, 232);

  // Table Header
  ctx.fillStyle = '#f1f5f9';
  ctx.beginPath();
  ctx.roundRect(44, 300, 712, 44, 10);
  ctx.fill();
  ctx.fillStyle = '#475569';
  ctx.font = 'bold 13px Segoe UI, Arial, sans-serif';
  ctx.fillText('DESCRIPTION', 64, 327);
  ctx.textAlign = 'right';
  ctx.fillText('AMOUNT (₹)', 736, 327);
  ctx.textAlign = 'left';

  let rowY = 378;
  const drawRow = (title: string, sub: string, amt: string) => {
    ctx.fillStyle = '#0f172a';
    ctx.font = 'bold 17px Segoe UI, Arial, sans-serif';
    ctx.fillText(title, 64, rowY);
    ctx.fillStyle = '#64748b';
    ctx.font = '13px Segoe UI, Arial, sans-serif';
    ctx.fillText(sub, 64, rowY + 20);

    ctx.fillStyle = '#0f172a';
    ctx.font = 'bold 18px Consolas, monospace';
    ctx.textAlign = 'right';
    ctx.fillText(amt, 736, rowY + 10);
    ctx.textAlign = 'left';

    ctx.strokeStyle = '#f1f5f9';
    ctx.beginPath();
    ctx.moveTo(44, rowY + 38);
    ctx.lineTo(756, rowY + 38);
    ctx.stroke();
    rowY += 66;
  };

  drawRow('Monthly Room Rent & Maintenance', 'Regular monthly unit lease clearance', `₹${receipt.rentPortion.toLocaleString('en-IN')}`);
  drawRow('Electricity Sub-Meter Consumption', `${unitsConsumed} kWh consumed`, `₹${receipt.elecPortion.toLocaleString('en-IN')}`);

  // Total Paid Banner
  const bannerY = Math.max(rowY + 24, 650);
  ctx.fillStyle = '#830000';
  ctx.beginPath();
  ctx.roundRect(44, bannerY, 712, 96, 14);
  ctx.fill();

  ctx.fillStyle = '#fecaca';
  ctx.font = 'bold 13px Segoe UI, Arial, sans-serif';
  ctx.fillText('TOTAL AMOUNT PAID', 68, bannerY + 32);

  ctx.fillStyle = '#ffffff';
  ctx.font = 'italic 14px Segoe UI, Arial, sans-serif';
  ctx.fillText(numberToIndianWords(receipt.amount), 68, bannerY + 62);

  ctx.font = 'bold 34px Consolas, monospace';
  ctx.textAlign = 'right';
  ctx.fillText(`₹${receipt.amount.toLocaleString('en-IN')}`, 732, bannerY + 58);
  ctx.textAlign = 'left';

  // Status Footer
  ctx.fillStyle = remainingBalance > 0 ? '#b91c1c' : '#059669';
  ctx.font = 'bold 14px Segoe UI, Arial, sans-serif';
  ctx.fillText(
    remainingBalance > 0
      ? `Remaining Balance Due: ₹${remainingBalance.toLocaleString('en-IN')}`
      : '✓ All monthly dues fully cleared',
    44,
    bannerY + 132
  );

  return new Promise((resolve) => {
    canvas.toBlob((blob) => resolve(blob), 'image/png');
  });
}
