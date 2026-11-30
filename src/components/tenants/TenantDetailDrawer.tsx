import React, { useState } from 'react';
import { useRentFlow } from '../../context/RentFlowContext';
import { Modal } from '../common/Modal';
import { Badge } from '../common/Badge';
import { ConfirmationModal } from '../common/ConfirmationModal';
import { AssignRoomModal } from '../modals/AssignRoomModal';
import { TenantDocument } from '../../types';
import {
  Phone,
  Mail,
  Home,
  Shield,
  Calendar,
  CreditCard,
  UserX,
  FileText,
  DollarSign,
  AlertCircle,
  Receipt,
  Upload,
  Trash2,
  Paperclip,
  Check,
  Key,
  Eye,
  Download,
} from 'lucide-react';

interface TenantDetailDrawerProps {
  onRecordPaymentForTenant: (tenantId: string) => void;
}

export const TenantDetailDrawer: React.FC<TenantDetailDrawerProps> = ({
  onRecordPaymentForTenant,
}) => {
  const {
    selectedTenantForDrawer,
    setSelectedTenantForDrawer,
    rooms,
    buildings,
    invoices,
    payments,
    vacateTenant,
    addTenantDocument,
    removeTenantDocument,
  } = useRentFlow();

  const [activeTab, setActiveTab] = useState<'overview' | 'documents' | 'invoices' | 'payments'>('overview');
  const [showVacateConfirm, setShowVacateConfirm] = useState(false);
  const [showAssignModal, setShowAssignModal] = useState(false);
  const [docName, setDocName] = useState('');
  const [docType, setDocType] = useState<'Aadhaar' | 'PAN' | 'Rent Agreement' | 'Police Verification' | 'Electricity Bill' | 'Other'>('Aadhaar');
  const [docFileSize, setDocFileSize] = useState('');
  const [docFileData, setDocFileData] = useState<string>('');
  const [isUploadingDoc, setIsUploadingDoc] = useState(false);
  const [previewDoc, setPreviewDoc] = useState<TenantDocument | null>(null);

  if (!selectedTenantForDrawer) return null;

  const tenant = selectedTenantForDrawer;
  const room = rooms.find((r) => r.id === tenant.roomId);
  const building = buildings.find((b) => b.id === tenant.buildingId);

  const tenantInvoices = invoices.filter((inv) => inv.tenantId === tenant.id);
  const tenantPayments = payments.filter((p) => p.tenantId === tenant.id);

  const totalPaid = tenantPayments.reduce((sum, p) => sum + p.amount, 0);
  const totalPending = tenantInvoices.reduce((sum, inv) => sum + inv.balanceDue, 0);

  return (
    <>
      <Modal
        isOpen={Boolean(selectedTenantForDrawer)}
        onClose={() => setSelectedTenantForDrawer(null)}
        title="Tenant Portfolio Details"
        subtitle={`Tenant ID: ${tenant.id} • Registered Property Resident`}
        maxWidth="2xl"
      >
        {/* Header Profile Summary */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-4 rounded-xl bg-[#201d22] border border-[#2e2a32] mb-5">
          <div className="flex items-center gap-3.5">
            <div className="w-14 h-14 rounded-full bg-[#830000] text-white flex items-center justify-center font-bold text-xl shadow-sm">
              {tenant.name
                .split(' ')
                .map((n) => n[0])
                .join('')}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h4 className="text-lg font-bold text-white">{tenant.name}</h4>
                <Badge status={tenant.status} />
              </div>
              <p className="text-xs text-neutral-400 mt-0.5">
                Unit {room?.number || '—'} • {building?.name || 'Assigned Building'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <button
              onClick={() => setShowAssignModal(true)}
              className="flex items-center gap-1.5 bg-[#252228] hover:bg-[#2d2930] text-amber-400 border border-[#38343c] px-3 py-2 rounded-lg text-xs font-semibold transition-colors"
              title="Assign or reassign room/unit"
            >
              <Key className="w-3.5 h-3.5" />
              <span>Assign Room</span>
            </button>
            <button
              onClick={() => onRecordPaymentForTenant(tenant.id)}
              className="flex items-center gap-1.5 bg-[#830000] hover:bg-[#9e0303] text-white px-3.5 py-2 rounded-lg text-xs font-semibold shadow-xs"
            >
              <CreditCard className="w-3.5 h-3.5" />
              <span>Collect Dues</span>
            </button>
            {tenant.status === 'active' && (
              <button
                onClick={() => setShowVacateConfirm(true)}
                className="flex items-center gap-1.5 text-rose-400 bg-rose-950/40 hover:bg-rose-950/70 border border-rose-800/50 px-3 py-2 rounded-lg text-xs font-semibold transition-colors"
              >
                <UserX className="w-3.5 h-3.5" />
                <span>Vacate Unit</span>
              </button>
            )}
          </div>
        </div>

        {/* Quick Financial Snapshot */}
        <div className="grid grid-cols-3 gap-3 mb-5">
          <div className="p-3 bg-[#201d22] rounded-xl border border-[#2e2a32] text-center">
            <span className="text-[10px] font-bold text-neutral-400 uppercase">Monthly Rent</span>
            <div className="text-base font-bold text-white mt-0.5">
              ₹{(room?.rent || 0).toLocaleString('en-IN')}
            </div>
          </div>
          <div className="p-3 bg-emerald-950/40 rounded-xl border border-emerald-800/40 text-center">
            <span className="text-[10px] font-bold text-emerald-400 uppercase">Total Settled</span>
            <div className="text-base font-bold text-emerald-400 mt-0.5">
              ₹{totalPaid.toLocaleString('en-IN')}
            </div>
          </div>
          <div className="p-3 bg-rose-950/40 rounded-xl border border-rose-800/40 text-center">
            <span className="text-[10px] font-bold text-rose-400 uppercase">Outstanding</span>
            <div className="text-base font-bold text-rose-400 mt-0.5">
              ₹{totalPending.toLocaleString('en-IN')}
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-[#28252a] mb-4">
          <button
            onClick={() => setActiveTab('overview')}
            className={`pb-2.5 px-4 text-xs font-semibold transition-colors border-b-2 ${
              activeTab === 'overview'
                ? 'border-[#830000] text-red-400'
                : 'border-transparent text-neutral-400 hover:text-white'
            }`}
          >
            KYC & Lease Info
          </button>
          <button
            onClick={() => setActiveTab('documents')}
            className={`pb-2.5 px-4 text-xs font-semibold transition-colors border-b-2 ${
              activeTab === 'documents'
                ? 'border-[#830000] text-red-400'
                : 'border-transparent text-neutral-400 hover:text-white'
            }`}
          >
            Documents ({tenant.documents?.length || 0})
          </button>
          <button
            onClick={() => setActiveTab('invoices')}
            className={`pb-2.5 px-4 text-xs font-semibold transition-colors border-b-2 ${
              activeTab === 'invoices'
                ? 'border-[#830000] text-red-400'
                : 'border-transparent text-neutral-400 hover:text-white'
            }`}
          >
            Invoices ({tenantInvoices.length})
          </button>
          <button
            onClick={() => setActiveTab('payments')}
            className={`pb-2.5 px-4 text-xs font-semibold transition-colors border-b-2 ${
              activeTab === 'payments'
                ? 'border-[#830000] text-red-400'
                : 'border-transparent text-neutral-400 hover:text-white'
            }`}
          >
            Payments ({tenantPayments.length})
          </button>
        </div>

        {/* Tab 1: Overview */}
        {activeTab === 'overview' && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 text-xs">
              <div className="p-3 rounded-xl bg-[#201d22] border border-[#2e2a32]">
                <span className="text-neutral-400 font-medium">Contact Phone</span>
                <div className="font-semibold text-white flex items-center gap-1.5 mt-1">
                  <Phone className="w-3.5 h-3.5 text-neutral-400" />
                  {tenant.phone}
                </div>
              </div>

              <div className="p-3 rounded-xl bg-[#201d22] border border-[#2e2a32]">
                <span className="text-neutral-400 font-medium">Email Address</span>
                <div className="font-semibold text-white flex items-center gap-1.5 mt-1">
                  <Mail className="w-3.5 h-3.5 text-neutral-400" />
                  {tenant.email}
                </div>
              </div>

              {tenant.accountNumber && (
                <div className="p-3 rounded-xl bg-[#201d22] border border-[#2e2a32]">
                  <span className="text-neutral-400 font-medium">Electricity Consumer / Meter No</span>
                  <div className="font-semibold text-white font-mono flex items-center gap-1.5 mt-1">
                    <span className="w-2 h-2 rounded-full bg-amber-500"></span>
                    {tenant.accountNumber}
                  </div>
                </div>
              )}

              <div className="p-3 rounded-xl bg-[#201d22] border border-[#2e2a32]">
                <span className="text-neutral-400 font-medium">Aadhar KYC Verification</span>
                <div className="font-semibold text-white flex items-center gap-1.5 mt-1">
                  <Shield className="w-3.5 h-3.5 text-emerald-400" />
                  {tenant.aadhar} (Verified)
                </div>
              </div>

              <div className="p-3 rounded-xl bg-[#201d22] border border-[#2e2a32]">
                <span className="text-neutral-400 font-medium">Security Deposit Deposited</span>
                <div className="font-semibold text-white flex items-center gap-1.5 mt-1">
                  <DollarSign className="w-3.5 h-3.5 text-neutral-400" />
                  ₹{tenant.depositPaid.toLocaleString('en-IN')} (Held in Escrow)
                </div>
              </div>

              <div className="p-3 rounded-xl bg-[#201d22] border border-[#2e2a32]">
                <span className="text-neutral-400 font-medium">Move-in / Lease Start</span>
                <div className="font-semibold text-white flex items-center gap-1.5 mt-1">
                  <Calendar className="w-3.5 h-3.5 text-neutral-400" />
                  {tenant.joinDate}
                </div>
              </div>

              <div className="p-3 rounded-xl bg-[#201d22] border border-[#2e2a32]">
                <span className="text-neutral-400 font-medium">Emergency Contact</span>
                <div className="font-semibold text-white mt-1">
                  {tenant.emergencyName} ({tenant.emergencyPhone})
                </div>
              </div>
            </div>

            {tenant.notes && (
              <div className="p-3 bg-[#201d22] rounded-xl border border-[#2e2a32] text-xs">
                <span className="text-neutral-400 font-bold uppercase text-[10px] block mb-1">
                  Internal Property Manager Notes
                </span>
                <p className="text-neutral-200">{tenant.notes}</p>
              </div>
            )}
          </div>
        )}

        {/* Tab 2: Documents */}
        {activeTab === 'documents' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h5 className="text-xs font-bold text-white">Attached Tenant Verification Documents</h5>
                <p className="text-[11px] text-neutral-400">Aadhaar, PAN, Lease Agreements & Police Verifications</p>
              </div>
              <button
                type="button"
                onClick={() => setIsUploadingDoc(true)}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-[#830000] hover:bg-[#9e0303] text-white rounded-lg text-xs font-semibold shadow-xs transition"
              >
                <Upload className="w-3.5 h-3.5" />
                <span>Upload Document</span>
              </button>
            </div>

            {/* Document Upload Form */}
            {isUploadingDoc && (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!docName.trim()) return;
                  addTenantDocument(tenant.id, {
                    name: docName.trim(),
                    type: docType,
                    fileSize: docFileSize || 'PDF / 1.2 MB',
                    fileData: docFileData || undefined,
                  });
                  setDocName('');
                  setDocFileSize('');
                  setDocFileData('');
                  setIsUploadingDoc(false);
                }}
                className="p-4 bg-[#201d22] border border-[#2e2a32] rounded-xl space-y-3"
              >
                <div className="flex items-center justify-between pb-2 border-b border-[#28252a] text-xs font-bold text-white">
                  <span>Add Verification File</span>
                  <button
                    type="button"
                    onClick={() => setIsUploadingDoc(false)}
                    className="text-neutral-400 hover:text-white text-xs font-normal"
                  >
                    Cancel
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <div>
                    <label className="block text-[11px] font-semibold text-neutral-300 uppercase mb-1">
                      Document Type
                    </label>
                    <select
                      value={docType}
                      onChange={(e) => setDocType(e.target.value as any)}
                      className="w-full px-2.5 py-1.5 bg-[#18161a] border border-[#2e2a32] text-white rounded-lg text-xs outline-none focus:border-[#830000]"
                    >
                      <option value="Aadhaar" className="bg-[#18161a] text-white">Aadhaar Card</option>
                      <option value="PAN" className="bg-[#18161a] text-white">PAN Card</option>
                      <option value="Rent Agreement" className="bg-[#18161a] text-white">Signed Rent Agreement</option>
                      <option value="Police Verification" className="bg-[#18161a] text-white">Police Verification Certificate</option>
                      <option value="Electricity Bill" className="bg-[#18161a] text-white">Electricity Meter NOC</option>
                      <option value="Other" className="bg-[#18161a] text-white">Other Document</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-neutral-300 uppercase mb-1">
                      Select File from PC
                    </label>
                    <input
                      type="file"
                      accept=".pdf,.png,.jpg,.jpeg,.webp,.doc,.docx"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (!file) return;
                        if (!docName.trim()) {
                          setDocName(file.name);
                        }
                        const sizeKB = Math.round(file.size / 1024);
                        setDocFileSize(sizeKB > 1024 ? `${(sizeKB / 1024).toFixed(1)} MB` : `${sizeKB} KB`);
                        const reader = new FileReader();
                        reader.onload = () => {
                          if (typeof reader.result === 'string') {
                            setDocFileData(reader.result);
                          }
                        };
                        reader.readAsDataURL(file);
                      }}
                      className="w-full px-2 py-1 bg-[#18161a] border border-[#2e2a32] text-neutral-300 rounded-lg text-xs file:mr-2 file:py-1 file:px-2.5 file:rounded-md file:border-0 file:text-xs file:font-semibold file:bg-[#830000] file:text-white hover:file:bg-[#9e0303] cursor-pointer"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className="block text-[11px] font-semibold text-neutral-300 uppercase mb-1">
                      Document Title / Name
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. Vikas_Aadhaar_Front_Back.pdf"
                      value={docName}
                      onChange={(e) => setDocName(e.target.value)}
                      className="w-full px-2.5 py-1.5 bg-[#18161a] border border-[#2e2a32] text-white rounded-lg text-xs outline-none focus:border-[#830000]"
                      required
                    />
                  </div>
                </div>

                <div className="flex justify-end gap-2 pt-1">
                  <button
                    type="submit"
                    className="px-4 py-1.5 bg-emerald-700 hover:bg-emerald-600 text-white rounded-lg text-xs font-semibold shadow-xs"
                  >
                    Confirm & Save Document
                  </button>
                </div>
              </form>
            )}

            {/* Documents List */}
            <div className="space-y-2 max-h-64 overflow-y-auto">
              {(!tenant.documents || tenant.documents.length === 0) ? (
                <div className="text-center py-8 text-neutral-400 text-xs border border-dashed border-[#2e2a32] rounded-xl">
                  <Paperclip className="w-6 h-6 mx-auto mb-1.5 text-neutral-500" />
                  No documents attached yet for this tenant. Click "Upload Document" above.
                </div>
              ) : (
                tenant.documents.map((doc) => (
                  <div
                    key={doc.id}
                    className="flex items-center justify-between p-3 rounded-xl border border-[#28252a] bg-[#1e1b20] hover:bg-[#221f24] transition text-xs"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg bg-red-950/60 text-red-400 border border-red-800/40 flex items-center justify-center font-bold">
                        <FileText className="w-4 h-4" />
                      </div>
                      <div>
                        <div className="font-semibold text-white">{doc.name}</div>
                        <div className="text-[11px] text-neutral-400 mt-0.5">
                          <span className="font-medium text-emerald-400">{doc.type}</span> • Attached: {doc.uploadDate} {doc.fileSize && `• ${doc.fileSize}`}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <span className="inline-flex items-center gap-1 text-[11px] px-2 py-0.5 bg-emerald-950/60 text-emerald-300 rounded-full font-medium border border-emerald-800/40 mr-1">
                        <Check className="w-3 h-3" /> Verified
                      </span>
                      {doc.fileData && (
                        <>
                          <button
                            type="button"
                            onClick={() => setPreviewDoc(doc)}
                            className="p-1.5 text-neutral-300 hover:text-white rounded-lg hover:bg-[#2a262d] transition"
                            title="View Document"
                          >
                            <Eye className="w-3.5 h-3.5" />
                          </button>
                          <a
                            href={doc.fileData}
                            download={doc.name}
                            className="p-1.5 text-neutral-300 hover:text-blue-400 rounded-lg hover:bg-blue-950/40 transition"
                            title="Download Document"
                          >
                            <Download className="w-3.5 h-3.5" />
                          </a>
                        </>
                      )}
                      <button
                        type="button"
                        onClick={() => removeTenantDocument(tenant.id, doc.id)}
                        className="p-1.5 text-neutral-400 hover:text-rose-400 rounded-lg hover:bg-rose-950/40 transition"
                        title="Delete Document"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {/* Tab 3: Invoices */}
        {activeTab === 'invoices' && (
          <div className="space-y-2 max-h-72 overflow-y-auto">
            {tenantInvoices.map((inv) => (
              <div
                key={inv.id}
                className="flex items-center justify-between p-3 rounded-xl border border-[#28252a] bg-[#1e1b20] hover:bg-[#221f24] text-xs"
              >
                <div>
                  <div className="font-semibold text-white">{inv.invoiceNumber}</div>
                  <div className="text-[11px] text-neutral-400 mt-0.5">
                    Month: {inv.month} • Rent: ₹{inv.rentAmount.toLocaleString('en-IN')} + Elec: ₹
                    {inv.electricityAmount.toLocaleString('en-IN')}
                  </div>
                </div>

                <div className="text-right flex items-center gap-3">
                  <div>
                    <div className="font-bold text-white">
                      ₹{inv.totalDue.toLocaleString('en-IN')}
                    </div>
                    {inv.balanceDue > 0 && (
                      <div className="text-[10px] text-rose-400 font-medium">
                        Due: ₹{inv.balanceDue.toLocaleString('en-IN')}
                      </div>
                    )}
                  </div>
                  <Badge status={inv.status} />
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Tab 4: Payments */}
        {activeTab === 'payments' && (
          <div className="space-y-2 max-h-72 overflow-y-auto">
            {tenantPayments.length === 0 ? (
              <div className="text-center py-6 text-xs text-neutral-400">
                No recorded payment transactions yet.
              </div>
            ) : (
              tenantPayments.map((p) => (
                <div
                  key={p.id}
                  className="flex items-center justify-between p-3 rounded-xl border border-[#28252a] bg-[#1e1b20] hover:bg-[#221f24] text-xs"
                >
                  <div>
                    <div className="font-semibold text-white flex items-center gap-1.5">
                      <Receipt className="w-3.5 h-3.5 text-neutral-400" />
                      {p.receiptNumber}
                    </div>
                    <div className="text-[11px] text-neutral-400 mt-0.5">
                      {p.date} • Mode: <Badge status={p.mode} /> {p.referenceNo && `• ${p.referenceNo}`}
                    </div>
                  </div>

                  <div className="text-right">
                    <div className="font-bold text-emerald-400">
                      +₹{p.amount.toLocaleString('en-IN')}
                    </div>
                    <div className="text-[10px] text-neutral-400">
                      Rent: ₹{p.rentPortion} | Elec: ₹{p.elecPortion}
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        )}
      </Modal>

      {/* Assign Room Modal */}
      {showAssignModal && (
        <AssignRoomModal
          isOpen={showAssignModal}
          onClose={() => setShowAssignModal(false)}
          tenant={tenant}
        />
      )}

      {/* Vacate Confirmation Modal */}
      <ConfirmationModal
        isOpen={showVacateConfirm}
        onClose={() => setShowVacateConfirm(false)}
        onConfirm={() => {
          vacateTenant(tenant.id);
          setSelectedTenantForDrawer(null);
        }}
        title="Vacate Tenant & Release Room?"
        message={`Are you sure you want to mark tenant "${tenant.name}" as vacated? Room ${room?.number || ''} will be set to Vacant status for new allocations.`}
        confirmLabel="Yes, Vacate Unit"
        variant="danger"
      />

      {/* Document Preview Modal */}
      {previewDoc && previewDoc.fileData && (
        <Modal
          isOpen={Boolean(previewDoc)}
          onClose={() => setPreviewDoc(null)}
          title={previewDoc.name}
          subtitle={`${previewDoc.type} • Uploaded ${previewDoc.uploadDate} ${previewDoc.fileSize ? `• ${previewDoc.fileSize}` : ''}`}
          maxWidth="2xl"
        >
          <div className="space-y-4">
            <div className="bg-[#0f0e11] border border-[#28252a] rounded-xl overflow-hidden flex items-center justify-center min-h-[400px] max-h-[65vh]">
              {previewDoc.fileData.startsWith('data:image/') ? (
                <img
                  src={previewDoc.fileData}
                  alt={previewDoc.name}
                  className="max-w-full max-h-[65vh] object-contain"
                />
              ) : (
                <iframe
                  src={previewDoc.fileData}
                  title={previewDoc.name}
                  className="w-full h-[65vh] border-0"
                />
              )}
            </div>
            <div className="flex justify-end gap-2">
              <a
                href={previewDoc.fileData}
                download={previewDoc.name}
                className="px-4 py-2 text-xs font-semibold text-white bg-[#830000] hover:bg-[#9e0303] rounded-xl flex items-center gap-1.5 transition"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Download File</span>
              </a>
            </div>
          </div>
        </Modal>
      )}
    </>
  );
};

