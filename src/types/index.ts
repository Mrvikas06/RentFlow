export type PaymentMode = 'Cash' | 'UPI' | 'Bank Transfer' | 'Cheque';
export type PaymentStatus = 'paid' | 'partial' | 'pending';
export type RoomStatus = 'occupied' | 'vacant' | 'maintenance';
export type TenantStatus = 'active' | 'vacated' | 'suspended';

export interface PropertyOwner {
  id: string;
  name: string;
  phone: string;
  email: string;
  pan: string;
  address: string;
  bankAccount?: string;
  ifscCode?: string;
  totalBuildingsCount?: number;
  createdAt: string;
}

export interface Building {
  id: string;
  name: string;
  address: string;
  ownerId: string;
  floors: number;
  totalRooms: number;
  defaultRatePerUnit: number; // default rate per kWh (e.g. ₹9.00)
  description?: string;
  createdAt: string;
}

export interface Room {
  id: string;
  buildingId: string;
  number: string;
  meterNumber?: string;    // e.g. '314017005'
  floor: number;
  type: '1BHK' | '2BHK' | '3BHK' | 'Studio' | 'Single Room';
  rent: number;
  deposit: number;
  
  // Meter-based electricity tracking
  prevReading: number;     // e.g. 1420 kWh
  currReading: number;     // e.g. 1545 kWh
  unitsConsumed: number;   // currReading - prevReading
  ratePerUnit: number;     // e.g. 9.0
  elecBill: number;        // unitsConsumed * ratePerUnit
  lastReadingDate: string;
  
  status: RoomStatus;
  amenities: string;
  currentTenantId?: string;
}

export interface TenantDocument {
  id: string;
  name: string;
  type: 'Aadhaar' | 'PAN' | 'Rent Agreement' | 'Police Verification' | 'Electricity Bill' | 'Other';
  fileData?: string; // base64 or data URL
  fileSize?: string;
  uploadDate: string;
  status?: 'verified' | 'pending' | 'rejected';
}

export interface Tenant {
  id: string; // e.g. 'T001'
  name: string;
  phone: string;
  email: string;
  aadhar: string;
  accountNumber?: string; // e.g. '314017005'
  roomId: string;
  buildingId: string;
  joinDate: string;
  vacateDate?: string;
  leaseEndDate?: string;
  emergencyName: string;
  emergencyPhone: string;
  status: TenantStatus;
  depositPaid: number;
  documents?: TenantDocument[];
  notes?: string;
}

export interface Invoice {
  id: string;
  invoiceNumber: string;
  tenantId: string;
  roomId: string;
  buildingId: string;
  accountNumber?: string; // e.g. '314017005'
  month: string; // YYYY-MM
  rentAmount: number;
  
  // Meter specifics
  prevReading: number;
  currReading: number;
  unitsConsumed: number;
  ratePerUnit: number;
  electricityAmount: number; // unitsConsumed * ratePerUnit
  
  // Additional Ledger components matching property management sheet
  maintenanceAmount?: number;
  otherCharges?: number;
  previousBalance?: number; // arrears / carried-forward dues
  previousDueMonth?: string; // e.g. '2026-10' or 'OCTOBER'
  paymentDate?: string;
  paymentMode?: string;

  totalDue: number; // rentAmount + electricityAmount + (otherCharges || 0) + (previousBalance || 0)
  paidAmount: number;
  balanceDue: number;
  status: PaymentStatus;
  dueDate: string;
  generatedDate: string;
}

export interface PaymentTransaction {
  id: string;
  receiptNumber: string;
  invoiceId?: string;
  tenantId: string;
  tenantName: string;
  roomId: string;
  roomNumber: string;
  buildingId: string;
  month: string; // YYYY-MM
  amount: number;
  rentPortion: number;
  elecPortion: number;
  mode: PaymentMode;
  date: string;
  referenceNo?: string;
  status: 'completed' | 'reverted';
  notes?: string;
  recordedBy?: string;
  createdAt?: string;
}

export interface PendingDueItem {
  tenantId: string;
  tenantName: string;
  tenantPhone: string;
  roomId: string;
  roomNumber: string;
  buildingId: string;
  buildingName: string;
  month: string;
  rentDue: number;
  electricityDue: number;
  totalDue: number;
  daysOverdue: number;
  unitsConsumed: number;
  severity: 'normal' | 'moderate' | 'critical'; // >30 days = critical
}

export interface ToastMessage {
  id: string;
  type: 'success' | 'warning' | 'error' | 'info';
  title?: string;
  message: string;
}

export interface UserProfileSettings {
  adminName: string;
  adminEmail: string;
  adminPhone: string;
  orgName: string;
  currency: string;
  billingCycleDay: number;
  dueGraceDays: number;
}

