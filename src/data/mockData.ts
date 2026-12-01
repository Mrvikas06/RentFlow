import { PropertyOwner, Building, Room, Tenant, Invoice, PaymentTransaction } from '../types';

export const initialOwners: PropertyOwner[] = [];

export const initialBuildings: Building[] = [];

export const generateInitialData = (): {
  rooms: Room[];
  tenants: Tenant[];
  invoices: Invoice[];
  payments: PaymentTransaction[];
} => ({
  rooms: [],
  tenants: [],
  invoices: [],
  payments: [],
});
