import React, { useState } from 'react';
import { useRentFlow } from '../context/RentFlowContext';
import { Tenant } from '../types';
import { Badge } from '../components/common/Badge';
import { Modal } from '../components/common/Modal';
import { ConfirmationModal } from '../components/common/ConfirmationModal';
import { AssignRoomModal } from '../components/modals/AssignRoomModal';
import {
  Users2,
  Plus,
  Edit2,
  Eye,
  CreditCard,
  UserX,
  Phone,
  Mail,
  Shield,
  Building2,
  Search,
  FileSpreadsheet,
  Upload,
  Download,
  Key,
  Trash2,
} from 'lucide-react';
import * as XLSX from 'xlsx';

interface TenantManagementProps {
  onOpenRegisterTenant: () => void;
  onOpenRecordPaymentForTenant: (tenantId: string) => void;
}

export const TenantManagement: React.FC<TenantManagementProps> = ({
  onOpenRegisterTenant,
  onOpenRecordPaymentForTenant,
}) => {
  const {
    tenants,
    rooms,
    buildings,
    filteredTenants,
    updateTenant,
    updateTenantId,
    updateRoomRent,
    deleteTenant,
    vacateTenant,
    importTenantsBatch,
    setSelectedTenantForDrawer,
    showToast,
  } = useRentFlow();

  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [editingTenant, setEditingTenant] = useState<Tenant | null>(null);
  const [vacatingTenant, setVacatingTenant] = useState<Tenant | null>(null);
  const [deletingTenant, setDeletingTenant] = useState<Tenant | null>(null);
  const [assigningRoomTenant, setAssigningRoomTenant] = useState<Tenant | null>(null);
  const [isImportModalOpen, setIsImportModalOpen] = useState(false);
  const [excelPreviewData, setExcelPreviewData] = useState<any[]>([]);

  // Form edit fields
  const [editId, setEditId] = useState('');
  const [editRent, setEditRent] = useState<number>(0);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [aadhar, setAadhar] = useState('');
  const [emergencyName, setEmergencyName] = useState('');
  const [emergencyPhone, setEmergencyPhone] = useState('');
  const [notes, setNotes] = useState('');

  const openEdit = (t: Tenant) => {
    setEditingTenant(t);
    setEditId(t.id);
    const assignedRoom = rooms.find((r) => r.id === t.roomId);
    setEditRent(assignedRoom?.rent || 0);
    setName(t.name);
    setPhone(t.phone);
    setEmail(t.email);
    setAadhar(t.aadhar);
    setEmergencyName(t.emergencyName);
    setEmergencyPhone(t.emergencyPhone);
    setNotes(t.notes || '');
  };

  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingTenant || !name || !phone) return;

    const idOk = updateTenantId(editingTenant.id, editId);
    if (!idOk) return;

    updateTenant({
      ...editingTenant,
      id: editId.trim() || editingTenant.id,
      name,
      phone,
      email,
      aadhar,
      emergencyName,
      emergencyPhone,
      notes,
    });
    if (editingTenant.roomId && editRent > 0) {
      updateRoomRent(editingTenant.roomId, editRent);
    }
    setEditingTenant(null);
  };

  const handleDownloadExcelTemplate = () => {
    const todayIsoDate = new Date().toISOString().split('T')[0];
    const templateData = [
      {
        'Account / Meter No': '314017005',
        'Room No': '1',
        'Tenant Name': 'Anil',
        'Phone Number': '+91 98101 70005',
        'Monthly Rent': 3500,
        'Electricity (₹)': 108,
        'Previous Balance / Arrears (₹)': 9147,
        'Security Deposit': 7000,
        'Move In Date': '2026-01-01',
        'Payment Mode': 'Cash',
        'Emergency Contact': 'Family',
        'Emergency Phone': '+91 98111 22233',
        'Notes': 'Unit 1 Ground Floor, Cash ledger',
      },
      {
        'Account / Meter No': '314025536',
        'Room No': '2',
        'Tenant Name': 'Saoshilesh Kr.',
        'Phone Number': '+91 98102 55036',
        'Monthly Rent': 3700,
        'Electricity (₹)': 171,
        'Previous Balance / Arrears (₹)': 0,
        'Security Deposit': 7400,
        'Move In Date': '2026-01-01',
        'Payment Mode': 'Cash',
        'Emergency Contact': 'Family',
        'Emergency Phone': '+91 98222 33445',
        'Notes': 'Unit 2 Regular Tenant',
      },
      {
        'Account / Meter No': '314345683',
        'Room No': '3&4',
        'Tenant Name': 'Bhvnesh Kr.',
        'Phone Number': '+91 98134 56083',
        'Monthly Rent': 7500,
        'Electricity (₹)': 648,
        'Previous Balance / Arrears (₹)': 0,
        'Security Deposit': 15000,
        'Move In Date': '2026-01-01',
        'Payment Mode': 'Cash',
        'Emergency Contact': 'Family',
        'Emergency Phone': '+91 98333 44556',
        'Notes': 'Units 3&4 Combined Suite',
      },
    ];

    const ws = XLSX.utils.json_to_sheet(templateData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'TenantsTemplate');
    XLSX.writeFile(wb, 'RentFlow_Tenant_Import_Template.xlsx');
    showToast('Downloaded Tenant Import Excel Template!', 'success');
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (evt) => {
      try {
        const bstr = evt.target?.result;
        const wb = XLSX.read(bstr, { type: 'binary' });
        const wsName = wb.SheetNames[0];
        const ws = wb.Sheets[wsName];
        const rawJson: any[] = XLSX.utils.sheet_to_json(ws);

        if (!rawJson || rawJson.length === 0) {
          showToast('The Excel file appears to be empty!', 'error');
          return;
        }

        const parsed = rawJson
          .map((row) => {
            const rawRoomNum = String(
              row['Room No.'] || row['Room No'] || row['Room Number'] || row['Room'] || row['Unit'] || ''
            ).trim();
            const rawName = String(
              row['Name '] || row['Name'] || row['Tenant Name'] || row['Full Name'] || ''
            ).trim();
            const rawAccNo = String(
              row['Tenant ID'] || row['Tenant Id'] || row['Account / Meter No'] || row['Meter No'] || row['Account No'] || row['Account Number'] || ''
            ).trim();

            // Skip total or blank rows
            if (
              !rawName ||
              rawName.toUpperCase() === 'TOTAL' ||
              rawRoomNum.toUpperCase() === 'TOTAL' ||
              rawAccNo.toUpperCase() === 'TOTAL'
            ) {
              return null;
            }

            const targetRoom = rooms.find(
              (r) => r.number.toLowerCase() === rawRoomNum.toLowerCase()
            );

            return {
              name: rawName,
              accountNumber: rawAccNo,
              phone: String(row['Phone Number'] || row['Phone'] || row['Mobile'] || '+91 98000 00000').trim(),
              email: String(row['Email Address'] || row['Email'] || `${rawName.toLowerCase().replace(/\s+/g, '')}@rentflow.local`).trim(),
              aadhar: String(row['Aadhaar Number'] || row['Aadhaar'] || row['Aadhar'] || '4000 0000 0000').trim(),
              roomNumber: rawRoomNum,
              roomId: targetRoom?.id || rooms[0]?.id || '',
              buildingId: targetRoom?.buildingId || buildings[0]?.id || '',
              joinDate: String(
                row['Move In Date'] || row['Join Date'] || row['Payment Date'] || new Date().toISOString().split('T')[0]
              ).trim(),
              depositPaid: Number(row['Security Deposit'] || row['Deposit'] || 7000),
              emergencyName: String(row['Emergency Contact'] || row['Emergency Contact Name'] || 'Family').trim(),
              emergencyPhone: String(row['Emergency Phone'] || '').trim(),
              notes: String(row['Notes'] || `Imported ledger entry (Acc: ${rawAccNo})`).trim(),
              status: 'active' as const,
              isValidRoom: Boolean(targetRoom),
            };
          })
          .filter(Boolean) as any[];

        setExcelPreviewData(parsed);
      } catch (err: any) {
        showToast(`Failed to parse Excel file: ${err.message}`, 'error');
      }
    };
    reader.readAsBinaryString(file);
  };

  const handleConfirmImport = () => {
    if (excelPreviewData.length === 0) return;

    const formatted = excelPreviewData.map((item) => ({
      name: item.name,
      phone: item.phone,
      email: item.email || `${item.name.toLowerCase().replace(/\s+/g, '')}@gmail.com`,
      aadhar: item.aadhar || '4829 1928 3920',
      roomId: item.roomId,
      buildingId: item.buildingId,
      joinDate: item.joinDate,
      emergencyName: item.emergencyName,
      emergencyPhone: item.emergencyPhone || '+91 98111 22233',
      status: 'active' as const,
      depositPaid: item.depositPaid,
      notes: item.notes,
    }));

    importTenantsBatch(formatted);
    setIsImportModalOpen(false);
    setExcelPreviewData([]);
  };

  const displayedTenants = filteredTenants.filter((t) => {
    const matchStatus = filterStatus === 'all' || t.status === filterStatus;
    const matchQuery =
      !search.trim() ||
      t.name.toLowerCase().includes(search.toLowerCase()) ||
      t.id.toLowerCase().includes(search.toLowerCase()) ||
      t.phone.includes(search);
    return matchStatus && matchQuery;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-white tracking-tight">
            Tenant Directory & KYC Management
          </h2>
          <p className="text-xs text-neutral-400 mt-0.5">
            {tenants.filter((t) => t.status === 'active').length} active residents • Full lease records
            and emergency contacts
          </p>
        </div>
        <div className="flex items-center gap-2.5">
          <button
            onClick={() => setIsImportModalOpen(true)}
            className="flex items-center gap-2 bg-emerald-800 hover:bg-emerald-700 text-white px-3.5 py-2 rounded-xl text-xs font-semibold shadow-xs transition-colors border border-emerald-700"
          >
            <FileSpreadsheet className="w-4 h-4 text-emerald-200" />
            <span>Import from Excel</span>
          </button>

          <button
            onClick={onOpenRegisterTenant}
            className="flex items-center gap-2 bg-[#830000] hover:bg-[#9e0303] text-white px-4 py-2 rounded-xl text-xs font-semibold shadow-xs transition-colors"
          >
            <Plus className="w-4 h-4" />
            <span>Register New Tenant</span>
          </button>
        </div>
      </div>

      {/* Filter toolbar */}
      <div className="flex flex-wrap items-center gap-3 bg-[#18161a] p-3.5 rounded-2xl border border-[#28252a] shadow-xs">
        <div className="relative flex-1 max-w-sm">
          <Search className="w-3.5 h-3.5 text-neutral-500 absolute left-3 top-2.5" />
          <input
            type="text"
            placeholder="Search tenant by name, ID, phone..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-8 pr-3 py-1.5 text-xs bg-[#201d22] text-neutral-100 placeholder-neutral-500 rounded-xl border border-[#2e2a32] focus:border-[#830000] outline-none"
          />
        </div>

        <div className="flex items-center gap-1.5 bg-[#201d22] px-3 py-1.5 rounded-xl border border-[#2e2a32] text-xs text-neutral-300">
          <span className="text-neutral-400">Status:</span>
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="bg-transparent text-neutral-200 font-medium outline-none cursor-pointer"
          >
            <option value="all" className="bg-[#18161a] text-neutral-200">All Tenants</option>
            <option value="active" className="bg-[#18161a] text-neutral-200">Active Only</option>
            <option value="vacated" className="bg-[#18161a] text-neutral-200">Vacated</option>
          </select>
        </div>

        <span className="text-xs text-neutral-500 ml-auto font-medium">
          Showing {displayedTenants.length} tenants
        </span>
      </div>

      {/* Table */}
      <div className="bg-[#18161a] rounded-2xl border border-[#28252a] shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#1e1b20] border-b border-[#28252a] text-neutral-400 uppercase tracking-wider font-semibold text-[11px]">
              <tr>
                <th className="py-3 px-4">ID</th>
                <th className="py-3 px-4">Resident Name</th>
                <th className="py-3 px-4">Phone / Email</th>
                <th className="py-3 px-4">Unit & Property</th>
                <th className="py-3 px-4">Aadhar KYC</th>
                <th className="py-3 px-4">Move-in Date</th>
                <th className="py-3 px-4 text-right">Deposit Paid</th>
                <th className="py-3 px-4 text-center">Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#28252a]">
              {displayedTenants.map((t) => {
                const room = rooms.find((r) => r.id === t.roomId);
                const building = buildings.find((b) => b.id === t.buildingId);

                return (
                  <tr key={t.id} className="hover:bg-[#201d22] transition-colors">
                    <td className="py-3 px-4 font-bold text-white font-mono">{t.id}</td>
                    <td className="py-3 px-4">
                      <div className="font-bold text-white text-sm">{t.name}</div>
                      <div className="text-[11px] text-neutral-400 font-mono">
                        {t.accountNumber ? `Acc/Meter: ${t.accountNumber}` : 'Resident'}
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <div className="font-medium text-neutral-200">{t.phone}</div>
                      <div className="text-[11px] text-neutral-400">{t.email}</div>
                    </td>
                    <td className="py-3 px-4">
                      <div className="font-semibold text-white">
                        {room ? `Unit ${room.number} (${room.type})` : '—'}
                      </div>
                      <div className="text-[11px] text-neutral-400">{building?.name || '—'}</div>
                    </td>
                    <td className="py-3 px-4">
                      <span className="font-mono text-neutral-300 bg-[#201d22] border border-[#2e2a32] px-2 py-0.5 rounded text-[11px]">
                        {t.aadhar}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-neutral-400">{t.joinDate}</td>
                    <td className="py-3 px-4 text-right font-bold text-emerald-400">
                      ₹{t.depositPaid.toLocaleString('en-IN')}
                    </td>
                    <td className="py-3 px-4 text-center">
                      <Badge status={t.status} />
                    </td>
                    <td className="py-3 px-4 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          onClick={() => setSelectedTenantForDrawer(t)}
                          className="p-1.5 text-neutral-400 hover:text-white rounded-lg hover:bg-[#221f24] transition-colors"
                          title="View Tenant Portfolio"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => setAssigningRoomTenant(t)}
                          className="p-1.5 text-neutral-400 hover:text-amber-400 rounded-lg hover:bg-[#221f24] transition-colors"
                          title="Assign / Change Room Unit"
                        >
                          <Key className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => openEdit(t)}
                          className="p-1.5 text-neutral-400 hover:text-red-400 rounded-lg hover:bg-[#221f24] transition-colors"
                          title="Edit Tenant"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => onOpenRecordPaymentForTenant(t.id)}
                          className="p-1.5 text-emerald-400 hover:bg-emerald-950/60 rounded-lg transition-colors"
                          title="Collect Rent"
                        >
                          <CreditCard className="w-4 h-4" />
                        </button>
                        {t.status === 'active' && (
                          <button
                            onClick={() => setVacatingTenant(t)}
                            className="p-1.5 text-rose-400 hover:bg-rose-950/60 rounded-lg transition-colors"
                            title="Vacate Unit"
                          >
                            <UserX className="w-4 h-4" />
                          </button>
                        )}
                        <button
                          onClick={() => setDeletingTenant(t)}
                          className="p-1.5 text-neutral-400 hover:text-rose-400 hover:bg-rose-950/60 rounded-lg transition-colors"
                          title="Delete Tenant Permanently"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Edit Tenant Modal */}
      {editingTenant && (
        <Modal
          isOpen={Boolean(editingTenant)}
          onClose={() => setEditingTenant(null)}
          title={`Edit Tenant Profile — ${editingTenant.name}`}
          subtitle="Update resident contact credentials and KYC details"
          maxWidth="lg"
        >
          <form onSubmit={handleSaveEdit} className="space-y-4">
            <div className="grid grid-cols-2 gap-3.5">
              <div>
                <label className="block text-xs font-semibold text-neutral-300 uppercase mb-1">
                  Tenant ID *
                </label>
                <input
                  type="text"
                  value={editId}
                  onChange={(e) => setEditId(e.target.value)}
                  className="w-full px-3 py-2 text-sm font-mono bg-[#201d22] text-white border border-[#2e2a32] rounded-xl focus:border-[#830000] outline-none"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-neutral-300 uppercase mb-1">
                  Monthly Room Rent (₹)
                </label>
                <input
                  type="number"
                  min={0}
                  value={editRent}
                  onChange={(e) => setEditRent(Number(e.target.value))}
                  disabled={!editingTenant.roomId}
                  className="w-full px-3 py-2 text-sm font-mono bg-[#201d22] text-white border border-[#2e2a32] rounded-xl focus:border-[#830000] outline-none disabled:opacity-50"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-neutral-300 uppercase mb-1">
                  Full Legal Name *
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-3 py-2 text-sm bg-[#201d22] text-white border border-[#2e2a32] rounded-xl focus:border-[#830000] outline-none"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-neutral-300 uppercase mb-1">
                  Primary Phone *
                </label>
                <input
                  type="text"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full px-3 py-2 text-sm bg-[#201d22] text-white border border-[#2e2a32] rounded-xl focus:border-[#830000] outline-none"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-neutral-300 uppercase mb-1">
                  Email Address
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-3 py-2 text-sm bg-[#201d22] text-white border border-[#2e2a32] rounded-xl focus:border-[#830000] outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-neutral-300 uppercase mb-1">
                  Aadhar Card KYC
                </label>
                <input
                  type="text"
                  value={aadhar}
                  onChange={(e) => setAadhar(e.target.value)}
                  className="w-full px-3 py-2 text-sm bg-[#201d22] text-white border border-[#2e2a32] rounded-xl focus:border-[#830000] outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-neutral-300 uppercase mb-1">
                  Emergency Contact Name
                </label>
                <input
                  type="text"
                  value={emergencyName}
                  onChange={(e) => setEmergencyName(e.target.value)}
                  className="w-full px-3 py-2 text-sm bg-[#201d22] text-white border border-[#2e2a32] rounded-xl focus:border-[#830000] outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-neutral-300 uppercase mb-1">
                  Emergency Phone
                </label>
                <input
                  type="text"
                  value={emergencyPhone}
                  onChange={(e) => setEmergencyPhone(e.target.value)}
                  className="w-full px-3 py-2 text-sm bg-[#201d22] text-white border border-[#2e2a32] rounded-xl focus:border-[#830000] outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-neutral-300 uppercase mb-1">
                Internal Property Manager Notes
              </label>
              <textarea
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="w-full px-3 py-2 text-sm bg-[#201d22] text-white border border-[#2e2a32] rounded-xl focus:border-[#830000] outline-none"
              />
            </div>

            <div className="flex items-center justify-end gap-3 pt-3 border-t border-[#28252a]">
              <button
                type="button"
                onClick={() => setEditingTenant(null)}
                className="px-4 py-2 text-sm font-medium text-neutral-400 hover:text-white hover:bg-[#201d22] rounded-xl transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 text-sm font-semibold text-white bg-[#830000] hover:bg-[#9e0303] rounded-xl shadow-xs transition-colors"
              >
                Save Tenant Changes
              </button>
            </div>
          </form>
        </Modal>
      )}

      {/* Assign Room Modal */}
      {assigningRoomTenant && (
        <AssignRoomModal
          isOpen={Boolean(assigningRoomTenant)}
          onClose={() => setAssigningRoomTenant(null)}
          tenant={assigningRoomTenant}
        />
      )}

      {/* Vacate Confirmation */}
      <ConfirmationModal
        isOpen={Boolean(vacatingTenant)}
        onClose={() => setVacatingTenant(null)}
        onConfirm={() => {
          if (vacatingTenant) vacateTenant(vacatingTenant.id);
          setVacatingTenant(null);
        }}
        title="Vacate Resident & Release Unit?"
        message={`Confirm move-out for ${vacatingTenant?.name}? The assigned unit will be switched to Vacant status for new lease allocations.`}
        confirmLabel="Yes, Vacate Unit"
        variant="danger"
      />

      {/* Excel Import Modal */}
      {isImportModalOpen && (
        <Modal
          isOpen={true}
          onClose={() => {
            setIsImportModalOpen(false);
            setExcelPreviewData([]);
          }}
          title="Import Tenants from Excel Spreadsheet"
          subtitle="Upload .xlsx or .xls files with tenant details, units, and deposits"
          maxWidth="2xl"
        >
          <div className="space-y-4">
            {/* Step 1: Template Download & File Selector */}
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 p-4 bg-emerald-950/40 border border-emerald-800/50 rounded-2xl">
              <div>
                <h4 className="text-xs font-bold text-emerald-300 flex items-center gap-1.5">
                  <FileSpreadsheet className="w-4 h-4 text-emerald-400" />
                  <span>Download Excel Standard Format</span>
                </h4>
                <p className="text-[11px] text-emerald-400/80 mt-0.5">
                  Includes pre-configured columns: Full Name, Phone, Aadhaar, Room Number, Deposit
                </p>
              </div>
              <button
                type="button"
                onClick={handleDownloadExcelTemplate}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-[#201d22] hover:bg-[#252228] text-emerald-300 border border-emerald-800/60 rounded-xl text-xs font-semibold shadow-xs transition"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Get Template (.xlsx)</span>
              </button>
            </div>

            {/* Step 2: Upload Dropzone */}
            <div className="p-6 border-2 border-dashed border-[#38343e] hover:border-emerald-600 rounded-2xl bg-[#1e1b20] text-center transition">
              <Upload className="w-8 h-8 text-neutral-500 mx-auto mb-2" />
              <p className="text-xs font-bold text-neutral-200">
                Choose an Excel spreadsheet file from your computer
              </p>
              <p className="text-[11px] text-neutral-500 mt-0.5 mb-3">
                Supported formats: .xlsx, .xls, .csv
              </p>
              <label className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#252228] hover:bg-[#2d2930] text-white border border-[#38343c] rounded-xl text-xs font-semibold cursor-pointer shadow-xs transition">
                <span>Select Excel File</span>
                <input
                  type="file"
                  accept=".xlsx, .xls, .csv"
                  onChange={handleFileUpload}
                  className="hidden"
                />
              </label>
            </div>

            {/* Step 3: Parsed Data Preview */}
            {excelPreviewData.length > 0 && (
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs font-bold text-neutral-200">
                  <span>Excel Preview ({excelPreviewData.length} records ready to import)</span>
                  <span className="text-[11px] text-emerald-400 font-semibold">
                    ✓ {excelPreviewData.filter((p) => p.isValidRoom).length} matched to existing rooms
                  </span>
                </div>

                <div className="border border-[#28252a] rounded-xl overflow-hidden max-h-56 overflow-y-auto text-xs">
                  <table className="w-full text-left">
                    <thead className="bg-[#1e1b20] text-neutral-400 font-semibold text-[11px]">
                      <tr>
                        <th className="py-2 px-3">Name</th>
                        <th className="py-2 px-3">Phone</th>
                        <th className="py-2 px-3">Room #</th>
                        <th className="py-2 px-3">Deposit</th>
                        <th className="py-2 px-3 text-center">Room Match</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#28252a] bg-[#18161a]">
                      {excelPreviewData.map((row, idx) => (
                        <tr key={idx} className="hover:bg-[#201d22]">
                          <td className="py-2 px-3 font-semibold text-white">{row.name}</td>
                          <td className="py-2 px-3 text-neutral-400">{row.phone}</td>
                          <td className="py-2 px-3 font-bold text-white">{row.roomNumber}</td>
                          <td className="py-2 px-3 text-emerald-400 font-mono">₹{row.depositPaid}</td>
                          <td className="py-2 px-3 text-center">
                            {row.isValidRoom ? (
                              <span className="inline-block px-1.5 py-0.5 rounded text-[10px] font-bold bg-emerald-950/60 text-emerald-300 border border-emerald-800/40">
                                Matched
                              </span>
                            ) : (
                              <span className="inline-block px-1.5 py-0.5 rounded text-[10px] font-bold bg-amber-950/60 text-amber-300 border border-amber-800/40">
                                Auto Assigned
                              </span>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* Actions */}
            <div className="flex items-center justify-end gap-3 pt-3 border-t border-[#28252a]">
              <button
                type="button"
                onClick={() => {
                  setIsImportModalOpen(false);
                  setExcelPreviewData([]);
                }}
                className="px-4 py-2 text-xs font-semibold text-neutral-400 hover:text-white hover:bg-[#201d22] rounded-xl transition"
              >
                Cancel
              </button>

              <button
                type="button"
                disabled={excelPreviewData.length === 0}
                onClick={handleConfirmImport}
                className="px-5 py-2 text-xs font-semibold text-white bg-emerald-700 hover:bg-emerald-600 disabled:opacity-40 disabled:cursor-not-allowed rounded-xl shadow-xs transition"
              >
                Confirm & Import {excelPreviewData.length} Tenants
              </button>
            </div>
          </div>
        </Modal>
      )}
      {deletingTenant && (
        <ConfirmationModal
          isOpen={Boolean(deletingTenant)}
          onClose={() => setDeletingTenant(null)}
          onConfirm={() => {
            deleteTenant(deletingTenant.id);
            setDeletingTenant(null);
          }}
          title="Permanently Delete Tenant?"
          message={`Are you sure you want to permanently remove "${deletingTenant.name}" (${deletingTenant.id})? This will delete their profile from the tenant list and release any occupied room.`}
          confirmLabel="Delete Permanently"
          variant="danger"
        />
      )}
    </div>
  );
};

