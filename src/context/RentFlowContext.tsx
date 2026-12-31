import React, { createContext, useContext, useState, useEffect, useMemo, useRef, useCallback } from 'react';
import {
  PropertyOwner,
  Building,
  Room,
  Tenant,
  Invoice,
  PaymentTransaction,
  PendingDueItem,
  ToastMessage,
  PaymentMode,
  UserProfileSettings,
  TenantDocument,
} from '../types';
import { initialOwners, initialBuildings, generateInitialData } from '../data/mockData';

interface RentFlowContextType {
  owners: PropertyOwner[];
  buildings: Building[];
  rooms: Room[];
  tenants: Tenant[];
  invoices: Invoice[];
  payments: PaymentTransaction[];
  selectedBuildingId: string;
  setSelectedBuildingId: (id: string) => void;
  selectedMonth: string;
  setSelectedMonth: (month: string) => void;
  globalSearchQuery: string;
  setGlobalSearchQuery: (query: string) => void;
  activeScreen: string;
  setActiveScreen: (screen: string) => void;
  isSidebarCollapsed: boolean;
  setIsSidebarCollapsed: (collapsed: boolean | ((prev: boolean) => boolean)) => void;
  toasts: ToastMessage[];
  showToast: (message: string, type?: ToastMessage['type'], title?: string) => void;
  removeToast: (id: string) => void;

  // Actions
  addBuilding: (building: Omit<Building, 'id' | 'createdAt'>) => void;
  updateBuilding: (building: Building) => void;
  deleteBuilding: (id: string) => void;

  addOwner: (owner: Omit<PropertyOwner, 'id' | 'createdAt'>) => void;
  updateOwner: (owner: PropertyOwner) => void;
  deleteOwner: (id: string) => void;

  addRoom: (room: Omit<Room, 'id'>) => void;
  updateRoom: (room: Room) => void;
  deleteRoom: (id: string) => void;

  registerTenant: (tenantData: Omit<Tenant, 'id'>) => void;
  importTenantsBatch: (tenantsData: Array<Omit<Tenant, 'id'>>) => number;
  updateTenant: (tenant: Tenant) => void;
  updateTenantId: (oldId: string, newId: string) => boolean;
  deleteTenant: (tenantId: string) => void;
  vacateTenant: (tenantId: string) => void;
  assignTenantToRoom: (tenantId: string, roomId: string) => void;
  assignTenantToRooms: (tenantId: string, roomIds: string[]) => void;
  unassignTenantFromRoom: (tenantId: string) => void;
  addTenantDocument: (tenantId: string, doc: Omit<TenantDocument, 'id' | 'uploadDate'>) => void;
  removeTenantDocument: (tenantId: string, docId: string) => void;

  recordPayment: (payment: {
    tenantId: string;
    amount: number;
    mode: PaymentMode;
    date: string;
    month: string;
    referenceNo?: string;
    notes?: string;
  }) => void;

  updateRoomRent: (roomId: string, newRent: number) => void;
  updateInvoiceMaintenance: (invoiceId: string, maintenanceAmount: number) => void;
  updateInvoiceCharges: (
    invoiceId: string,
    updates: {
      electricityAmount?: number;
      maintenanceAmount?: number;
      otherCharges?: number;
      previousBalance?: number;
      previousDueMonth?: string;
    }
  ) => void;
  recordMeterReading: (roomId: string, prevReading: number, currReading: number, ratePerUnit?: number) => void;
  updateBuildingDefaultRate: (buildingId: string, newRate: number) => void;
  updateRoomTariffRate: (roomId: string, newRate: number) => void;
  resetToDemoData: () => void;
  wipeAllData: () => void;
  restoreOfficial2026Ledger: () => void;

  // Persistence & Backup Controls (Desktop-Only Electron Disk Storage)
  isDesktopApp: boolean;
  saveStatus: 'saved' | 'saving' | 'error';
  lastSavedAt: string | null;
  dbPath: string | null;
  saveNow: () => Promise<boolean>;
  exportBackup: () => Promise<void>;
  restoreBackup: () => Promise<boolean>;

  userSettings: UserProfileSettings;
  updateUserSettings: (settings: Partial<UserProfileSettings>) => void;

  // Filtered lists
  filteredRooms: Room[];
  filteredTenants: Tenant[];
  filteredInvoices: Invoice[];
  filteredPayments: PaymentTransaction[];
  pendingDues: PendingDueItem[];

  // KPI calculations
  kpiStats: {
    totalBuildings: number;
    totalRooms: number;
    occupiedRooms: number;
    vacantRooms: number;
    occupancyRate: number;
    activeTenants: number;
    rentCollected: number;
    rentOutstanding: number;
    electricityCollected: number;
    electricityOutstanding: number;
    totalPendingAmount: number;
    collectionEfficiency: number;
    totalUnitsConsumed: number;
  };

  selectedTenantForDrawer: Tenant | null;
  setSelectedTenantForDrawer: (t: Tenant | null) => void;
}

const DEFAULT_SETTINGS: UserProfileSettings = {
  adminName: 'Vikas',
  adminEmail: 'vikas@rentflow.local',
  adminPhone: '+91 98765 43210',
  orgName: 'Vikas Property & Asset Management',
  currency: 'INR (₹)',
  billingCycleDay: 1,
  dueGraceDays: 7,
};

const getElectronStorage = () => {
  if (typeof window === 'undefined') return null;
  const bridge = (window as any).rentflowStorage;
  if (bridge && typeof bridge.readData === 'function' && typeof bridge.writeData === 'function') {
    return bridge;
  }
  return null;
};

const RentFlowContext = createContext<RentFlowContextType | undefined>(undefined);

export const RentFlowProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const isDesktopApp = Boolean(getElectronStorage());

  // Desktop-only state: hydrated exclusively from Electron local disk JSON file
  const [owners, setOwners] = useState<PropertyOwner[]>([]);
  const [buildings, setBuildings] = useState<Building[]>([]);
  const [rooms, setRooms] = useState<Room[]>([]);
  const [tenants, setTenants] = useState<Tenant[]>([]);
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [payments, setPayments] = useState<PaymentTransaction[]>([]);
  const [userSettings, setUserSettings] = useState<UserProfileSettings>(DEFAULT_SETTINGS);

  const getCurrentMonthStr = () => {
    const now = new Date();
    const y = now.getFullYear();
    const m = String(now.getMonth() + 1).padStart(2, '0');
    return `${y}-${m}`;
  };

  const [selectedBuildingId, setSelectedBuildingId] = useState<string>('all');
  const [selectedMonth, setSelectedMonth] = useState<string>(() => getCurrentMonthStr());
  const [globalSearchQuery, setGlobalSearchQuery] = useState<string>('');
  const [activeScreen, setActiveScreen] = useState<string>('dashboard');
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState<boolean>(false);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [selectedTenantForDrawer, setSelectedTenantForDrawer] = useState<Tenant | null>(null);
  const [saveStatus, setSaveStatus] = useState<'saved' | 'saving' | 'error'>(
    isDesktopApp ? 'saving' : 'error'
  );
  const [lastSavedAt, setLastSavedAt] = useState<string | null>(null);
  const [dbPath, setDbPath] = useState<string | null>(null);

  const isHydratedRef = useRef(false);
  const isWipedRef = useRef(false);
  const latestSnapshotRef = useRef<any>(null);

  const clearWipedFlag = useCallback(() => {
    isWipedRef.current = false;
  }, []);

  const buildSnapshot = useCallback(() => {
    const hasRecords =
      rooms.length > 0 || tenants.length > 0 || invoices.length > 0 || payments.length > 0;
    if (hasRecords) {
      isWipedRef.current = false;
    }
    return {
      owners,
      buildings,
      rooms,
      tenants,
      invoices,
      payments,
      userSettings,
      isWiped: !hasRecords && isWipedRef.current,
      lastUpdated: new Date().toISOString(),
    };
  }, [owners, buildings, rooms, tenants, invoices, payments, userSettings]);

  const persistSnapshot = useCallback(async (snapshot: any) => {
    const bridge = getElectronStorage();
    if (!bridge) {
      setSaveStatus('error');
      return false;
    }
    setSaveStatus('saving');
    try {
      const res = await bridge.writeData(snapshot);
      if (res?.success !== false) {
        setSaveStatus('saved');
        setLastSavedAt(res?.savedAt || snapshot.lastUpdated);
        return true;
      }
      setSaveStatus('error');
      return false;
    } catch (err) {
      console.error('Failed to persist state to local disk:', err);
      setSaveStatus('error');
      return false;
    }
  }, []);

  // Keep latest snapshot ref in sync & auto-save directly to Electron disk file
  useEffect(() => {
    const snapshot = buildSnapshot();
    latestSnapshotRef.current = snapshot;
    if (!isHydratedRef.current) return;
    void persistSnapshot(snapshot);
  }, [buildSnapshot, persistSnapshot]);

  // Synchronous flush on window close so no recent changes are ever dropped
  useEffect(() => {
    const handleBeforeUnload = () => {
      const snapshot = latestSnapshotRef.current;
      if (!snapshot || !isHydratedRef.current) return;
      const bridge = getElectronStorage();
      if (bridge && typeof bridge.writeDataSync === 'function') {
        try {
          bridge.writeDataSync(snapshot);
        } catch (e) {
          console.error('Failed to flush database on window close:', e);
        }
      }
    };
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, []);

  // Initial load exclusively from Electron Local Disk File
  useEffect(() => {
    const bridge = getElectronStorage();
    if (!bridge) {
      setSaveStatus('error');
      return;
    }

    if (typeof bridge.getDbPath === 'function') {
      bridge
        .getDbPath()
        .then((p: string) => {
          if (p) setDbPath(p);
        })
        .catch(() => {});
    }

    bridge
      .readData()
      .then((diskData: any) => {
        const diskHasRecords =
          diskData &&
          typeof diskData === 'object' &&
          ((Array.isArray(diskData.rooms) && diskData.rooms.length > 0) ||
            (Array.isArray(diskData.tenants) && diskData.tenants.length > 0) ||
            (Array.isArray(diskData.invoices) && diskData.invoices.length > 0) ||
            (Array.isArray(diskData.payments) && diskData.payments.length > 0));

        if (diskHasRecords) {
          isWipedRef.current = false;
          setOwners(Array.isArray(diskData.owners) ? diskData.owners : initialOwners);
          setBuildings(Array.isArray(diskData.buildings) ? diskData.buildings : initialBuildings);
          setRooms(Array.isArray(diskData.rooms) ? diskData.rooms : []);
          setTenants(Array.isArray(diskData.tenants) ? diskData.tenants : []);
          setInvoices(Array.isArray(diskData.invoices) ? diskData.invoices : []);
          setPayments(Array.isArray(diskData.payments) ? diskData.payments : []);
          setUserSettings(
            diskData.userSettings && typeof diskData.userSettings === 'object'
              ? { ...DEFAULT_SETTINGS, ...diskData.userSettings }
              : DEFAULT_SETTINGS
          );
          if (diskData.lastUpdated) setLastSavedAt(diskData.lastUpdated);
          setSaveStatus('saved');
          return;
        }

        if (diskData?.isWiped === true) {
          isWipedRef.current = true;
          setOwners(Array.isArray(diskData.owners) ? diskData.owners : initialOwners);
          setBuildings(Array.isArray(diskData.buildings) ? diskData.buildings : initialBuildings);
          setRooms([]);
          setTenants([]);
          setInvoices([]);
          setPayments([]);
          setUserSettings(
            diskData.userSettings && typeof diskData.userSettings === 'object'
              ? { ...DEFAULT_SETTINGS, ...diskData.userSettings }
              : DEFAULT_SETTINGS
          );
          if (diskData.lastUpdated) setLastSavedAt(diskData.lastUpdated);
          setSaveStatus('saved');
          return;
        }

        if (diskData && typeof diskData === 'object') {
          isWipedRef.current = false;
          setOwners(Array.isArray(diskData.owners) ? diskData.owners : initialOwners);
          setBuildings(Array.isArray(diskData.buildings) ? diskData.buildings : initialBuildings);
          setRooms(Array.isArray(diskData.rooms) ? diskData.rooms : []);
          setTenants(Array.isArray(diskData.tenants) ? diskData.tenants : []);
          setInvoices(Array.isArray(diskData.invoices) ? diskData.invoices : []);
          setPayments(Array.isArray(diskData.payments) ? diskData.payments : []);
          setUserSettings(
            diskData.userSettings && typeof diskData.userSettings === 'object'
              ? { ...DEFAULT_SETTINGS, ...diskData.userSettings }
              : DEFAULT_SETTINGS
          );
          if (diskData.lastUpdated) setLastSavedAt(diskData.lastUpdated);
          setSaveStatus('saved');
          return;
        }

        // First-time desktop launch with no DB file yet: seed & persist to disk
        isWipedRef.current = false;
        const fresh = generateInitialData();
        const seededSnapshot = {
          owners: initialOwners,
          buildings: initialBuildings,
          rooms: fresh.rooms,
          tenants: fresh.tenants,
          invoices: fresh.invoices,
          payments: fresh.payments,
          userSettings: DEFAULT_SETTINGS,
          isWiped: false,
          lastUpdated: new Date().toISOString(),
        };
        setOwners(seededSnapshot.owners);
        setBuildings(seededSnapshot.buildings);
        setRooms(seededSnapshot.rooms);
        setTenants(seededSnapshot.tenants);
        setInvoices(seededSnapshot.invoices);
        setPayments(seededSnapshot.payments);
        setUserSettings(seededSnapshot.userSettings);
        latestSnapshotRef.current = seededSnapshot;
      })
      .catch((e: any) => {
        console.error('Could not read from desktop storage:', e);
        setSaveStatus('error');
      })
      .finally(() => {
        isHydratedRef.current = true;
        if (latestSnapshotRef.current) {
          void persistSnapshot(latestSnapshotRef.current);
        }
      });
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Toast handler
  const showToast = (message: string, type: ToastMessage['type'] = 'info', title?: string) => {
    const id = Date.now().toString() + Math.random().toString().slice(2, 6);
    setToasts((prev) => [...prev, { id, message, type, title }]);
    setTimeout(() => {
      removeToast(id);
    }, 4000);
  };

  const removeToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  // Actions
  const addBuilding = (data: Omit<Building, 'id' | 'createdAt'>) => {
    clearWipedFlag();
    const newId = `b-${Date.now()}`;
    const newBuilding: Building = {
      ...data,
      id: newId,
      createdAt: new Date().toISOString().split('T')[0],
    };
    setBuildings((prev) => [...prev, newBuilding]);
    showToast(`Building "${data.name}" added successfully`, 'success', 'Building Created');
  };

  const updateBuilding = (building: Building) => {
    setBuildings((prev) => prev.map((b) => (b.id === building.id ? building : b)));
    // Synchronize rooms under this building with updated default tariff rate
    setRooms((prev) =>
      prev.map((r) => {
        if (r.buildingId === building.id) {
          const elecBill = Math.round(r.unitsConsumed * building.defaultRatePerUnit);
          return {
            ...r,
            ratePerUnit: building.defaultRatePerUnit,
            elecBill,
          };
        }
        return r;
      })
    );
    // Recalculate invoices for current month
    setInvoices((prev) =>
      prev.map((inv) => {
        if (inv.buildingId === building.id && inv.month === selectedMonth) {
          const room = rooms.find((r) => r.id === inv.roomId);
          const units = inv.unitsConsumed || (room ? room.unitsConsumed : 0);
          const elecAmount = Math.round(units * building.defaultRatePerUnit);
          const totalDue = inv.rentAmount + elecAmount;
          const balanceDue = Math.max(0, totalDue - inv.paidAmount);
          const status: Invoice['status'] =
            balanceDue <= 0 ? 'paid' : inv.paidAmount > 0 ? 'partial' : 'pending';
          return {
            ...inv,
            ratePerUnit: building.defaultRatePerUnit,
            electricityAmount: elecAmount,
            totalDue,
            balanceDue,
            status,
          };
        }
        return inv;
      })
    );
    showToast(`Building "${building.name}" and tariff rates updated`, 'success');
  };

  const deleteBuilding = (id: string) => {
    const hasOccupied = rooms.some((r) => r.buildingId === id && r.status === 'occupied');
    if (hasOccupied) {
      showToast('Cannot delete building with active occupied rooms', 'error', 'Action Restricted');
      return;
    }
    setBuildings((prev) => prev.filter((b) => b.id !== id));
    setRooms((prev) => prev.filter((r) => r.buildingId !== id));
    showToast('Building removed successfully', 'info');
  };

  const addOwner = (data: Omit<PropertyOwner, 'id' | 'createdAt'>) => {
    clearWipedFlag();
    const newId = `o-${Date.now()}`;
    const newOwner: PropertyOwner = {
      ...data,
      id: newId,
      createdAt: new Date().toISOString().split('T')[0],
    };
    setOwners((prev) => [...prev, newOwner]);
    showToast(`Owner "${data.name}" registered`, 'success');
  };

  const updateOwner = (owner: PropertyOwner) => {
    setOwners((prev) => prev.map((o) => (o.id === owner.id ? owner : o)));
    showToast(`Owner "${owner.name}" updated`, 'success');
  };

  const deleteOwner = (id: string) => {
    const hasBuildings = buildings.some((b) => b.ownerId === id);
    if (hasBuildings) {
      showToast('Cannot remove owner who has registered buildings', 'error', 'Blocked');
      return;
    }
    setOwners((prev) => prev.filter((o) => o.id !== id));
    showToast('Owner deleted', 'info');
  };

  const addRoom = (roomData: Omit<Room, 'id'>) => {
    clearWipedFlag();
    const newId = `room-${Date.now()}`;
    const units = Math.max(0, roomData.currReading - roomData.prevReading);
    const elecBill = Math.round(units * roomData.ratePerUnit);
    const newRoom: Room = {
      ...roomData,
      id: newId,
      unitsConsumed: units,
      elecBill,
    };
    setRooms((prev) => [...prev, newRoom]);
    showToast(`Room ${roomData.number} added`, 'success');
  };

  const updateRoom = (room: Room) => {
    const units = Math.max(0, room.currReading - room.prevReading);
    const elecBill = Math.round(units * room.ratePerUnit);
    const updated = { ...room, unitsConsumed: units, elecBill };
    setRooms((prev) => prev.map((r) => (r.id === room.id ? updated : r)));
    showToast(`Room ${room.number} updated`, 'success');
  };

  const deleteRoom = (id: string) => {
    const room = rooms.find((r) => r.id === id);
    if (room && room.status === 'occupied') {
      showToast(`Cannot delete occupied room ${room.number}`, 'error', 'Blocked');
      return;
    }
    setRooms((prev) => prev.filter((r) => r.id !== id));
    showToast('Room deleted', 'info');
  };

  const registerTenant = (data: Omit<Tenant, 'id'>) => {
    clearWipedFlag();
    const newId = `T${String(tenants.length + 1).padStart(3, '0')}`;
    const newTenant: Tenant = { ...data, id: newId };

    // Update Room status
    setRooms((prev) =>
      prev.map((r) =>
        r.id === data.roomId ? { ...r, status: 'occupied', currentTenantId: newId } : r
      )
    );

    setTenants((prev) => [...prev, newTenant]);

    // Generate current month invoice for tenant
    const targetRoom = rooms.find((r) => r.id === data.roomId);
    if (targetRoom) {
      const invNum = `INV-${selectedMonth.replace('-', '')}-${String(invoices.length + 1001).slice(-4)}`;
      const units = targetRoom.unitsConsumed;
      const elecAmt = targetRoom.elecBill;
      const totalDue = targetRoom.rent + elecAmt;

      const newInv: Invoice = {
        id: `inv-${Date.now()}`,
        invoiceNumber: invNum,
        tenantId: newId,
        roomId: targetRoom.id,
        buildingId: targetRoom.buildingId,
        month: selectedMonth,
        rentAmount: targetRoom.rent,
        prevReading: targetRoom.prevReading,
        currReading: targetRoom.currReading,
        unitsConsumed: units,
        ratePerUnit: targetRoom.ratePerUnit,
        electricityAmount: elecAmt,
        totalDue,
        paidAmount: 0,
        balanceDue: totalDue,
        status: 'pending',
        dueDate: `${selectedMonth}-10`,
        generatedDate: new Date().toISOString().split('T')[0],
      };
      setInvoices((prev) => [...prev, newInv]);
    }

    showToast(`Tenant "${data.name}" onboarded into Room`, 'success', 'Tenant Registered');
  };

  const importTenantsBatch = (tenantsData: Array<Omit<Tenant, 'id'>>) => {
    clearWipedFlag();
    let importedCount = 0;
    const newTenantsList: Tenant[] = [];
    const newInvoicesList: Invoice[] = [];
    const updatedRooms = [...rooms];

    tenantsData.forEach((tData, index) => {
      const newId = `T${String(tenants.length + importedCount + 1).padStart(3, '0')}`;
      const newTenant: Tenant = { ...tData, id: newId };
      newTenantsList.push(newTenant);
      importedCount++;

      // Update Room if matching
      const targetRoomIndex = updatedRooms.findIndex((r) => r.id === tData.roomId);
      if (targetRoomIndex !== -1) {
        updatedRooms[targetRoomIndex] = {
          ...updatedRooms[targetRoomIndex],
          status: 'occupied',
          currentTenantId: newId,
        };

        const targetRoom = updatedRooms[targetRoomIndex];
        const invNum = `INV-${selectedMonth.replace('-', '')}-${String(invoices.length + newInvoicesList.length + 1001).slice(-4)}`;
        const units = targetRoom.unitsConsumed || 0;
        const elecAmt = targetRoom.elecBill || 0;
        const totalDue = targetRoom.rent + elecAmt;

        newInvoicesList.push({
          id: `inv-${Date.now()}-${index}`,
          invoiceNumber: invNum,
          tenantId: newId,
          roomId: targetRoom.id,
          buildingId: targetRoom.buildingId,
          month: selectedMonth,
          rentAmount: targetRoom.rent,
          prevReading: targetRoom.prevReading || 0,
          currReading: targetRoom.currReading || 0,
          unitsConsumed: units,
          ratePerUnit: targetRoom.ratePerUnit || 9,
          electricityAmount: elecAmt,
          totalDue,
          paidAmount: 0,
          balanceDue: totalDue,
          status: 'pending',
          dueDate: `${selectedMonth}-10`,
          generatedDate: new Date().toISOString().split('T')[0],
        });
      }
    });

    if (newTenantsList.length > 0) {
      setTenants((prev) => [...prev, ...newTenantsList]);
      setRooms(updatedRooms);
      if (newInvoicesList.length > 0) {
        setInvoices((prev) => [...prev, ...newInvoicesList]);
      }
      showToast(`Successfully imported ${importedCount} tenants from Excel!`, 'success', 'Excel Batch Complete');
    }

    return importedCount;
  };

  const updateTenant = (tenant: Tenant) => {
    setTenants((prev) => prev.map((t) => (t.id === tenant.id ? tenant : t)));
    showToast(`Tenant details updated for ${tenant.name}`, 'success');
  };

  const vacateTenant = (tenantId: string) => {
    const tenant = tenants.find((t) => t.id === tenantId);
    if (!tenant) return;

    // Check outstanding
    const hasUnpaid = invoices.some(
      (inv) => inv.tenantId === tenantId && inv.balanceDue > 0
    );
    if (hasUnpaid) {
      showToast(
        `Warning: Tenant ${tenant.name} has unpaid dues. Settlement needed before refunding deposit.`,
        'warning',
        'Outstanding Dues'
      );
    }

    // Set tenant to vacated
    setTenants((prev) =>
      prev.map((t) => (t.id === tenantId ? { ...t, status: 'vacated' } : t))
    );

    // Free room
    setRooms((prev) =>
      prev.map((r) =>
        r.id === tenant.roomId ? { ...r, status: 'vacant', currentTenantId: undefined } : r
      )
    );

    showToast(`Tenant ${tenant.name} vacated. Room is now available.`, 'info', 'Lease Terminated');
  };

  const deleteTenant = (tenantId: string) => {
    const tenant = tenants.find((t) => t.id === tenantId);
    if (!tenant) return;

    setRooms((prev) =>
      prev.map((r) =>
        r.currentTenantId === tenantId ? { ...r, status: 'vacant', currentTenantId: undefined } : r
      )
    );
    setTenants((prev) => prev.filter((t) => t.id !== tenantId));

    if (selectedTenantForDrawer && selectedTenantForDrawer.id === tenantId) {
      setSelectedTenantForDrawer(null);
    }

    showToast(`Tenant "${tenant.name}" (${tenant.id}) permanently deleted`, 'info', 'Tenant Removed');
  };

  const updateTenantId = (oldId: string, newId: string): boolean => {
    const trimmed = newId.trim();
    if (!trimmed || oldId === trimmed) return true;
    if (tenants.some((t) => t.id === trimmed)) {
      showToast(`Tenant ID "${trimmed}" already exists`, 'error', 'Duplicate ID');
      return false;
    }

    setTenants((prev) => prev.map((t) => (t.id === oldId ? { ...t, id: trimmed } : t)));
    setRooms((prev) =>
      prev.map((r) => (r.currentTenantId === oldId ? { ...r, currentTenantId: trimmed } : r))
    );
    setInvoices((prev) =>
      prev.map((inv) => (inv.tenantId === oldId ? { ...inv, tenantId: trimmed } : inv))
    );
    setPayments((prev) =>
      prev.map((p) => (p.tenantId === oldId ? { ...p, tenantId: trimmed } : p))
    );
    if (selectedTenantForDrawer && selectedTenantForDrawer.id === oldId) {
      setSelectedTenantForDrawer({ ...selectedTenantForDrawer, id: trimmed });
    }
    return true;
  };

  const assignTenantToRoom = (tenantId: string, targetRoomId: string) => {
    const tenant = tenants.find((t) => t.id === tenantId);
    const newRoom = rooms.find((r) => r.id === targetRoomId);
    if (!tenant || !newRoom) {
      showToast('Invalid tenant or unit selection', 'error');
      return;
    }

    const previousRoomId = tenant.roomId;

    // 1. Update rooms state:
    setRooms((prev) =>
      prev.map((r) => {
        if (r.id === targetRoomId) {
          return {
            ...r,
            status: 'occupied',
            currentTenantId: tenantId,
          };
        }
        if (previousRoomId && r.id === previousRoomId && r.id !== targetRoomId) {
          return {
            ...r,
            status: 'vacant',
            currentTenantId: undefined,
          };
        }
        return r;
      })
    );

    // 2. Update tenant (and clear roomId from any previous occupant of targetRoomId):
    const previousOccupantId = newRoom.currentTenantId;
    const updatedTenant: Tenant = {
      ...tenant,
      roomId: targetRoomId,
      buildingId: newRoom.buildingId,
      accountNumber: newRoom.meterNumber || tenant.accountNumber,
      status: 'active',
    };
    setTenants((prev) =>
      prev.map((t) => {
        if (t.id === tenantId) return updatedTenant;
        if (previousOccupantId && t.id === previousOccupantId) {
          return { ...t, roomId: '' };
        }
        return t;
      })
    );

    // 3. Update current drawer selection if open
    if (selectedTenantForDrawer && selectedTenantForDrawer.id === tenantId) {
      setSelectedTenantForDrawer(updatedTenant);
    }

    // 4. Update current month invoices for this tenant/room
    setInvoices((prev) =>
      prev.map((inv) => {
        if (inv.tenantId === tenantId && inv.month === selectedMonth) {
          return {
            ...inv,
            roomId: targetRoomId,
            buildingId: newRoom.buildingId,
            accountNumber: newRoom.meterNumber || inv.accountNumber,
          };
        }
        return inv;
      })
    );

    showToast(
      `Tenant "${tenant.name}" successfully assigned to Room ${newRoom.number}`,
      'success',
      'Unit Assigned'
    );
  };

  const assignTenantToRooms = (tenantId: string, targetRoomIds: string[]) => {
    const tenant = tenants.find((t) => t.id === tenantId);
    if (!tenant) {
      showToast('Invalid tenant selection', 'error');
      return;
    }

    const uniqueRoomIds = Array.from(new Set(targetRoomIds));
    const targetSet = new Set(uniqueRoomIds);
    const primaryRoom = rooms.find((r) => r.id === uniqueRoomIds[0]);

    // 1. Update rooms: occupy selected rooms, vacate rooms previously held by this tenant that are unselected
    setRooms((prev) =>
      prev.map((r) => {
        if (targetSet.has(r.id)) {
          return {
            ...r,
            status: 'occupied',
            currentTenantId: tenantId,
          };
        }
        if (r.currentTenantId === tenantId) {
          return {
            ...r,
            status: 'vacant',
            currentTenantId: undefined,
          };
        }
        return r;
      })
    );

    // 2. Update tenant & clear roomId from any displaced occupants who no longer hold any room
    const updatedTenant: Tenant = {
      ...tenant,
      roomId: primaryRoom ? primaryRoom.id : '',
      buildingId: primaryRoom ? primaryRoom.buildingId : tenant.buildingId,
      accountNumber: primaryRoom?.meterNumber || tenant.accountNumber,
      status: uniqueRoomIds.length > 0 ? 'active' : tenant.status,
    };

    setTenants((prev) =>
      prev.map((t) => {
        if (t.id === tenantId) return updatedTenant;
        if (t.roomId && targetSet.has(t.roomId)) {
          return { ...t, roomId: '' };
        }
        return t;
      })
    );

    if (selectedTenantForDrawer && selectedTenantForDrawer.id === tenantId) {
      setSelectedTenantForDrawer(updatedTenant);
    }

    showToast(
      uniqueRoomIds.length > 0
        ? `Assigned ${uniqueRoomIds.length} unit(s) to "${tenant.name}"`
        : `Unassigned all units from "${tenant.name}"`,
      'success',
      'Units Updated'
    );
  };

  const unassignTenantFromRoom = (tenantId: string) => {
    const tenant = tenants.find((t) => t.id === tenantId);
    if (!tenant) return;
    const oldRoomId = tenant.roomId;

    setRooms((prev) =>
      prev.map((r) =>
        r.id === oldRoomId ? { ...r, status: 'vacant', currentTenantId: undefined } : r
      )
    );

    const updatedTenant: Tenant = {
      ...tenant,
      roomId: '',
    };
    setTenants((prev) => prev.map((t) => (t.id === tenantId ? updatedTenant : t)));

    if (selectedTenantForDrawer && selectedTenantForDrawer.id === tenantId) {
      setSelectedTenantForDrawer(updatedTenant);
    }

    showToast(`Tenant "${tenant.name}" unassigned from unit`, 'info', 'Unit Unassigned');
  };

  const addTenantDocument = (tenantId: string, doc: Omit<TenantDocument, 'id' | 'uploadDate'>) => {
    const newDoc: TenantDocument = {
      ...doc,
      id: `doc-${Date.now()}`,
      uploadDate: new Date().toISOString().split('T')[0],
    };

    setTenants((prev) =>
      prev.map((t) => {
        if (t.id === tenantId) {
          const currentDocs = t.documents || [];
          return { ...t, documents: [...currentDocs, newDoc] };
        }
        return t;
      })
    );

    // Also update active drawer if selected
    setSelectedTenantForDrawer((prev) => {
      if (prev && prev.id === tenantId) {
        const currentDocs = prev.documents || [];
        return { ...prev, documents: [...currentDocs, newDoc] };
      }
      return prev;
    });

    showToast(`Document "${doc.name}" attached successfully`, 'success', 'Document Uploaded');
  };

  const removeTenantDocument = (tenantId: string, docId: string) => {
    setTenants((prev) =>
      prev.map((t) => {
        if (t.id === tenantId) {
          const updated = (t.documents || []).filter((d) => d.id !== docId);
          return { ...t, documents: updated };
        }
        return t;
      })
    );

    setSelectedTenantForDrawer((prev) => {
      if (prev && prev.id === tenantId) {
        const updated = (prev.documents || []).filter((d) => d.id !== docId);
        return { ...prev, documents: updated };
      }
      return prev;
    });

    showToast('Document removed', 'info');
  };

  const recordPayment = (p: {
    tenantId: string;
    amount: number;
    mode: PaymentMode;
    date: string;
    month: string;
    referenceNo?: string;
    notes?: string;
  }) => {
    clearWipedFlag();
    const tenant = tenants.find((t) => t.id === p.tenantId);
    if (!tenant) {
      showToast('Tenant not found', 'error');
      return;
    }

    const room = rooms.find((r) => r.id === tenant.roomId);
    if (!room) return;

    // Find target invoice for that month
    const inv = invoices.find(
      (i) => i.tenantId === p.tenantId && i.month === p.month
    );

    let rentPortion = 0;
    let elecPortion = 0;

    if (inv) {
      // Allocate payment: first towards rent, remainder to electricity
      rentPortion = Math.min(p.amount, inv.rentAmount);
      elecPortion = Math.max(0, p.amount - rentPortion);

      const newPaid = inv.paidAmount + p.amount;
      const newBal = Math.max(0, inv.totalDue - newPaid);
      const newStatus: Invoice['status'] =
        newBal <= 0 ? 'paid' : newPaid > 0 ? 'partial' : 'pending';

      setInvoices((prev) =>
        prev.map((i) =>
          i.id === inv.id
            ? {
                ...i,
                paidAmount: newPaid,
                balanceDue: newBal,
                status: newStatus,
              }
            : i
        )
      );
    } else {
      // General payment without pre-existing invoice
      rentPortion = Math.min(p.amount, room.rent);
      elecPortion = Math.max(0, p.amount - rentPortion);
    }

    const payId = `pay-${Date.now()}`;
    const rcpNum = `RCP-${p.month.replace('-', '')}-${String(payments.length + 2001).slice(-4)}`;

    const newPayment: PaymentTransaction = {
      id: payId,
      receiptNumber: rcpNum,
      invoiceId: inv?.id,
      tenantId: tenant.id,
      tenantName: tenant.name,
      roomId: room.id,
      roomNumber: room.number,
      buildingId: room.buildingId,
      month: p.month,
      amount: p.amount,
      rentPortion,
      elecPortion,
      mode: p.mode,
      date: p.date,
      referenceNo: p.referenceNo,
      status: 'completed',
      notes: p.notes,
    };

    setPayments((prev) => [newPayment, ...prev]);
    showToast(
      `Payment of ₹${p.amount.toLocaleString('en-IN')} recorded for ${tenant.name} (${rcpNum})`,
      'success',
      'Payment Settled'
    );
  };

  const updateInvoiceCharges = (
    invoiceId: string,
    updates: {
      electricityAmount?: number;
      maintenanceAmount?: number;
      otherCharges?: number;
      previousBalance?: number;
      previousDueMonth?: string;
    }
  ) => {
    setInvoices((prev) =>
      prev.map((inv) => {
        if (inv.id !== invoiceId) return inv;
        const electricityAmount =
          updates.electricityAmount !== undefined
            ? Math.max(0, Number(updates.electricityAmount) || 0)
            : inv.electricityAmount;
        const maintenanceAmount =
          updates.maintenanceAmount !== undefined
            ? Math.max(0, Number(updates.maintenanceAmount) || 0)
            : inv.maintenanceAmount || 0;
        const otherCharges =
          updates.otherCharges !== undefined
            ? Math.max(0, Number(updates.otherCharges) || 0)
            : inv.otherCharges || 0;
        const previousBalance =
          updates.previousBalance !== undefined
            ? Math.max(0, Number(updates.previousBalance) || 0)
            : inv.previousBalance || 0;
        const previousDueMonth =
          updates.previousDueMonth !== undefined ? updates.previousDueMonth : inv.previousDueMonth;

        const totalDue =
          inv.rentAmount + maintenanceAmount + electricityAmount + otherCharges + previousBalance;
        const balanceDue = totalDue - inv.paidAmount;
        return {
          ...inv,
          electricityAmount,
          maintenanceAmount,
          otherCharges,
          previousBalance,
          previousDueMonth,
          totalDue,
          balanceDue,
          status: balanceDue <= 0 ? 'paid' : inv.paidAmount > 0 ? 'partial' : inv.status,
        };
      })
    );
    showToast('Invoice charges updated successfully', 'success');
  };

  const updateInvoiceMaintenance = (invoiceId: string, maintenanceAmount: number) => {
    updateInvoiceCharges(invoiceId, { maintenanceAmount });
  };

  const updateRoomRent = (roomId: string, newRent: number) => {
    setRooms((prev) =>
      prev.map((r) => (r.id === roomId ? { ...r, rent: newRent } : r))
    );
    showToast(`Rent updated to ₹${newRent.toLocaleString('en-IN')}`, 'success');
  };

  const recordMeterReading = (
    roomId: string,
    prevReading: number,
    currReading: number,
    ratePerUnit?: number
  ) => {
    const units = Math.max(0, currReading - prevReading);
    const room = rooms.find((r) => r.id === roomId);
    if (!room) return;

    const rate = ratePerUnit !== undefined ? ratePerUnit : room.ratePerUnit;
    const elecBill = Math.round(units * rate);

    setRooms((prev) =>
      prev.map((r) =>
        r.id === roomId
          ? {
              ...r,
              prevReading,
              currReading,
              unitsConsumed: units,
              ratePerUnit: rate,
              elecBill,
              lastReadingDate: new Date().toISOString().split('T')[0],
            }
          : r
      )
    );

    // Also update current month invoice for this room if exists
    setInvoices((prev) =>
      prev.map((inv) => {
        if (inv.roomId === roomId && inv.month === selectedMonth) {
          const newTotalDue = inv.rentAmount + elecBill;
          const newBal = Math.max(0, newTotalDue - inv.paidAmount);
          const newStatus: Invoice['status'] =
            newBal <= 0 ? 'paid' : inv.paidAmount > 0 ? 'partial' : 'pending';
          return {
            ...inv,
            prevReading,
            currReading,
            unitsConsumed: units,
            ratePerUnit: rate,
            electricityAmount: elecBill,
            totalDue: newTotalDue,
            balanceDue: newBal,
            status: newStatus,
          };
        }
        return inv;
      })
    );

    showToast(
      `Meter updated: ${prevReading} -> ${currReading} kWh (${units} units @ ₹${rate}/kWh = ₹${elecBill})`,
      'success',
      'Meter Reading Logged'
    );
  };

  const updateBuildingDefaultRate = (buildingId: string, newRate: number) => {
    // 1. Update Buildings
    setBuildings((prev) =>
      prev.map((b) => (buildingId === 'all' || b.id === buildingId ? { ...b, defaultRatePerUnit: newRate } : b))
    );

    // 2. Propagate to rooms in target building(s)
    setRooms((prev) =>
      prev.map((r) => {
        if (buildingId === 'all' || r.buildingId === buildingId) {
          const elecBill = Math.round(r.unitsConsumed * newRate);
          return {
            ...r,
            ratePerUnit: newRate,
            elecBill,
          };
        }
        return r;
      })
    );

    // 3. Recalculate monthly invoices immediately
    setInvoices((prev) =>
      prev.map((inv) => {
        if (inv.month === selectedMonth && (buildingId === 'all' || inv.buildingId === buildingId)) {
          const room = rooms.find((r) => r.id === inv.roomId);
          const units = inv.unitsConsumed || (room ? room.unitsConsumed : 0);
          const newElecBill = Math.round(units * newRate);
          const newTotalDue = inv.rentAmount + newElecBill;
          const newBal = Math.max(0, newTotalDue - inv.paidAmount);
          const newStatus: Invoice['status'] =
            newBal <= 0 ? 'paid' : inv.paidAmount > 0 ? 'partial' : 'pending';
          return {
            ...inv,
            ratePerUnit: newRate,
            electricityAmount: newElecBill,
            totalDue: newTotalDue,
            balanceDue: newBal,
            status: newStatus,
          };
        }
        return inv;
      })
    );

    const bName = buildingId === 'all' ? 'All Properties' : buildings.find((b) => b.id === buildingId)?.name || 'Selected Property';
    showToast(`Electricity tariff updated to ₹${newRate}/kWh for ${bName}`, 'success', 'Tariff Configured');
  };

  const updateRoomTariffRate = (roomId: string, newRate: number) => {
    setRooms((prev) =>
      prev.map((r) => {
        if (r.id === roomId) {
          const elecBill = Math.round(r.unitsConsumed * newRate);
          return {
            ...r,
            ratePerUnit: newRate,
            elecBill,
          };
        }
        return r;
      })
    );

    setInvoices((prev) =>
      prev.map((inv) => {
        if (inv.roomId === roomId && inv.month === selectedMonth) {
          const units = inv.unitsConsumed || 0;
          const newElecBill = Math.round(units * newRate);
          const newTotalDue = inv.rentAmount + newElecBill;
          const newBal = Math.max(0, newTotalDue - inv.paidAmount);
          const newStatus: Invoice['status'] =
            newBal <= 0 ? 'paid' : inv.paidAmount > 0 ? 'partial' : 'pending';
          return {
            ...inv,
            ratePerUnit: newRate,
            electricityAmount: newElecBill,
            totalDue: newTotalDue,
            balanceDue: newBal,
            status: newStatus,
          };
        }
        return inv;
      })
    );

    const targetRoom = rooms.find((r) => r.id === roomId);
    showToast(`Tariff updated to ₹${newRate}/kWh for Room ${targetRoom?.number || ''}`, 'success', 'Room Tariff Set');
  };

  const wipeAllData = () => {
    isWipedRef.current = true;

    setRooms([]);
    setTenants([]);
    setInvoices([]);
    setPayments([]);

    const wipedSnapshot = {
      owners,
      buildings,
      rooms: [],
      tenants: [],
      invoices: [],
      payments: [],
      userSettings,
      isWiped: true,
      lastUpdated: new Date().toISOString(),
    };
    latestSnapshotRef.current = wipedSnapshot;
    void persistSnapshot(wipedSnapshot);

    showToast('Local desktop database wiped clean. 0 active rooms, tenants, or bills.', 'info', 'Database Wiped');
  };

  const restoreOfficial2026Ledger = () => {
    isWipedRef.current = false;
    const fresh = generateInitialData();
    const restoredSnapshot = {
      owners: initialOwners,
      buildings: initialBuildings,
      rooms: fresh.rooms,
      tenants: fresh.tenants,
      invoices: fresh.invoices,
      payments: fresh.payments,
      userSettings,
      isWiped: false,
      lastUpdated: new Date().toISOString(),
    };
    setOwners(restoredSnapshot.owners);
    setBuildings(restoredSnapshot.buildings);
    setRooms(restoredSnapshot.rooms);
    setTenants(restoredSnapshot.tenants);
    setInvoices(restoredSnapshot.invoices);
    setPayments(restoredSnapshot.payments);
    setSelectedBuildingId('all');

    latestSnapshotRef.current = restoredSnapshot;
    void persistSnapshot(restoredSnapshot);

    showToast('Official 2026 Ledger restored with all rooms, tenants, and meter readings.', 'success', '2026 Ledger Restored');
  };

  const resetToDemoData = () => {
    wipeAllData();
  };

  const saveNow = async (): Promise<boolean> => {
    const snapshot = buildSnapshot();
    latestSnapshotRef.current = snapshot;
    const ok = await persistSnapshot(snapshot);
    if (ok) {
      showToast('All data safely saved to your PC disk.', 'success', 'Saved Locally');
    } else {
      showToast('Desktop storage unavailable. Open RentFlow as the desktop app.', 'error', 'Save Failed');
    }
    return ok;
  };

  const exportBackup = async (): Promise<void> => {
    const bridge = getElectronStorage();
    if (!bridge || typeof bridge.backupDb !== 'function') {
      showToast('Backup is only available in the RentFlow Desktop application.', 'error', 'Desktop Only');
      return;
    }

    const snapshot = buildSnapshot();
    latestSnapshotRef.current = snapshot;
    await persistSnapshot(snapshot);

    const res = await bridge.backupDb();
    if (res?.success) {
      showToast(`Database backup saved to ${res.path}`, 'success', 'Backup Created');
    } else if (!res?.canceled) {
      showToast(res?.error || 'Failed to create backup file.', 'error', 'Backup Failed');
    }
  };

  const restoreBackup = async (): Promise<boolean> => {
    try {
      const bridge = getElectronStorage();
      if (!bridge || typeof bridge.restoreDb !== 'function') {
        showToast('Restore is only available in the RentFlow Desktop application.', 'error', 'Desktop Only');
        return false;
      }

      const res = await bridge.restoreDb();
      if (res?.canceled) return false;
      if (!res?.success || !res.data) {
        showToast(res?.error || 'Invalid backup file selected.', 'error', 'Restore Failed');
        return false;
      }

      const data = res.data;
      isWipedRef.current = false;
      const restoredSnapshot = {
        owners: Array.isArray(data.owners) ? data.owners : owners,
        buildings: Array.isArray(data.buildings) ? data.buildings : buildings,
        rooms: data.rooms,
        tenants: data.tenants,
        invoices: data.invoices,
        payments: data.payments,
        userSettings:
          data.userSettings && typeof data.userSettings === 'object'
            ? { ...userSettings, ...data.userSettings }
            : userSettings,
        isWiped: false,
        lastUpdated: new Date().toISOString(),
      };

      setOwners(restoredSnapshot.owners);
      setBuildings(restoredSnapshot.buildings);
      setRooms(restoredSnapshot.rooms);
      setTenants(restoredSnapshot.tenants);
      setInvoices(restoredSnapshot.invoices);
      setPayments(restoredSnapshot.payments);
      setUserSettings(restoredSnapshot.userSettings);

      latestSnapshotRef.current = restoredSnapshot;
      await persistSnapshot(restoredSnapshot);
      showToast(
        `Restored ${restoredSnapshot.tenants.length} tenants and ${restoredSnapshot.rooms.length} rooms.`,
        'success',
        'Backup Restored'
      );
      return true;
    } catch (err) {
      console.error('Failed to restore backup:', err);
      showToast('Could not parse or restore backup file.', 'error', 'Restore Failed');
      return false;
    }
  };

  const updateUserSettings = (newSettings: Partial<UserProfileSettings>) => {
    setUserSettings((prev) => {
      const updated = { ...prev, ...newSettings };
      showToast('Settings & profile updated successfully!', 'success', 'Settings Saved');
      return updated;
    });
  };

  // Filtered views based on selectedBuildingId and selectedMonth
  const filteredRooms = useMemo(() => {
    if (selectedBuildingId === 'all') return rooms;
    return rooms.filter((r) => r.buildingId === selectedBuildingId);
  }, [rooms, selectedBuildingId]);

  const filteredTenants = useMemo(() => {
    if (selectedBuildingId === 'all') return tenants;
    return tenants.filter((t) => t.buildingId === selectedBuildingId);
  }, [tenants, selectedBuildingId]);

  const filteredInvoices = useMemo(() => {
    return invoices.filter((inv) => {
      const matchBldg = selectedBuildingId === 'all' || inv.buildingId === selectedBuildingId;
      const matchMonth = selectedMonth === 'all' || inv.month === selectedMonth;
      return matchBldg && matchMonth;
    });
  }, [invoices, selectedBuildingId, selectedMonth]);

  const filteredPayments = useMemo(() => {
    return payments.filter((p) => {
      const matchBldg = selectedBuildingId === 'all' || p.buildingId === selectedBuildingId;
      const matchMonth = selectedMonth === 'all' || p.month === selectedMonth;
      return matchBldg && matchMonth;
    });
  }, [payments, selectedBuildingId, selectedMonth]);

  // Pending Dues with Aging
  const pendingDues = useMemo<PendingDueItem[]>(() => {
    return invoices
      .filter((inv) => inv.balanceDue > 0 && inv.status !== 'paid')
      .map((inv) => {
        const tenant = tenants.find((t) => t.id === inv.tenantId);
        const room = rooms.find((r) => r.id === inv.roomId);
        const bldg = buildings.find((b) => b.id === inv.buildingId);

        // Calculate days overdue based on 10th of month
        const dueDate = new Date(inv.dueDate);
        const today = new Date();
        const diffTime = Math.max(0, today.getTime() - dueDate.getTime());
        const daysOverdue = Math.floor(diffTime / (1000 * 60 * 60 * 24));

        let severity: PendingDueItem['severity'] = 'normal';
        if (daysOverdue > 30) severity = 'critical';
        else if (daysOverdue > 10) severity = 'moderate';

        const rentDue = Math.min(inv.balanceDue, Math.max(0, inv.rentAmount - inv.paidAmount));
        const elecDue = Math.max(0, inv.balanceDue - rentDue);

        return {
          tenantId: inv.tenantId,
          tenantName: tenant?.name || 'Unknown Tenant',
          tenantPhone: tenant?.phone || '+91 90000 00000',
          roomId: inv.roomId,
          roomNumber: room?.number || '---',
          buildingId: inv.buildingId,
          buildingName: bldg?.name || 'Building',
          month: inv.month,
          rentDue,
          electricityDue: elecDue,
          totalDue: inv.balanceDue,
          daysOverdue,
          unitsConsumed: inv.unitsConsumed,
          severity,
        };
      })
      .filter((item) => selectedBuildingId === 'all' || item.buildingId === selectedBuildingId)
      .sort((a, b) => b.daysOverdue - a.daysOverdue);
  }, [invoices, tenants, rooms, buildings, selectedBuildingId]);

  // KPI calculations for currently selected building and month
  const kpiStats = useMemo(() => {
    const relevantRooms = filteredRooms;
    const totalRooms = relevantRooms.length;
    const occupiedRooms = relevantRooms.filter((r) => r.status === 'occupied').length;
    const vacantRooms = totalRooms - occupiedRooms;
    const occupancyRate = totalRooms > 0 ? Math.round((occupiedRooms / totalRooms) * 100) : 0;
    const activeTenants = filteredTenants.filter((t) => t.status === 'active').length;

    // Financial sums from filtered invoices for the selected month
    const totalUnitsConsumed = filteredInvoices.reduce((acc, i) => acc + (i.unitsConsumed || 0), 0);
    const rentCollected = filteredPayments.reduce((acc, p) => acc + p.rentPortion, 0);
    const electricityCollected = filteredPayments.reduce((acc, p) => acc + p.elecPortion, 0);

    const rentOutstanding = filteredInvoices.reduce((acc, i) => {
      const rentPaid = Math.min(i.paidAmount, i.rentAmount);
      return acc + (i.rentAmount - rentPaid);
    }, 0);

    const electricityOutstanding = filteredInvoices.reduce((acc, i) => {
      const elecPaid = Math.max(0, i.paidAmount - i.rentAmount);
      return acc + Math.max(0, i.electricityAmount - elecPaid);
    }, 0);

    const totalPendingAmount = rentOutstanding + electricityOutstanding;
    const totalBilled = rentCollected + electricityCollected + totalPendingAmount;
    const collectionEfficiency =
      totalBilled > 0
        ? Math.round(((rentCollected + electricityCollected) / totalBilled) * 100)
        : 100;

    const totalBuildings =
      selectedBuildingId === 'all'
        ? buildings.length
        : buildings.filter((b) => b.id === selectedBuildingId).length;

    return {
      totalBuildings,
      totalRooms,
      occupiedRooms,
      vacantRooms,
      occupancyRate,
      activeTenants,
      rentCollected,
      rentOutstanding,
      electricityCollected,
      electricityOutstanding,
      totalPendingAmount,
      collectionEfficiency,
      totalUnitsConsumed,
    };
  }, [
    filteredRooms,
    filteredTenants,
    filteredInvoices,
    filteredPayments,
    buildings,
    selectedBuildingId,
  ]);

  return (
    <RentFlowContext.Provider
      value={{
        owners,
        buildings,
        rooms,
        tenants,
        invoices,
        payments,
        selectedBuildingId,
        setSelectedBuildingId,
        selectedMonth,
        setSelectedMonth,
        globalSearchQuery,
        setGlobalSearchQuery,
        activeScreen,
        setActiveScreen,
        isSidebarCollapsed,
        setIsSidebarCollapsed,
        toasts,
        showToast,
        removeToast,

        // Actions
        addBuilding,
        updateBuilding,
        deleteBuilding,
        addOwner,
        updateOwner,
        deleteOwner,
        addRoom,
        updateRoom,
        deleteRoom,
        registerTenant,
        importTenantsBatch,
        updateTenant,
        updateTenantId,
        deleteTenant,
        vacateTenant,
        assignTenantToRoom,
        assignTenantToRooms,
        unassignTenantFromRoom,
        addTenantDocument,
        removeTenantDocument,
        recordPayment,
        updateRoomRent,
        updateInvoiceMaintenance,
        updateInvoiceCharges,
        recordMeterReading,
        updateBuildingDefaultRate,
        updateRoomTariffRate,
        resetToDemoData,
        wipeAllData,
        restoreOfficial2026Ledger,
        isDesktopApp,
        saveStatus,
        lastSavedAt,
        dbPath,
        saveNow,
        exportBackup,
        restoreBackup,
        userSettings,
        updateUserSettings,

        // Filtered data
        filteredRooms,
        filteredTenants,
        filteredInvoices,
        filteredPayments,
        pendingDues,
        kpiStats,

        selectedTenantForDrawer,
        setSelectedTenantForDrawer,
      }}
    >
      {children}
    </RentFlowContext.Provider>
  );
};

export const useRentFlow = () => {
  const context = useContext(RentFlowContext);
  if (!context) {
    throw new Error('useRentFlow must be used within a RentFlowProvider');
  }
  return context;
};
