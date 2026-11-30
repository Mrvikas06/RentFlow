import React, { useState, useEffect } from 'react';
import { useRentFlow } from '../../context/RentFlowContext';
import { Modal } from '../common/Modal';
import { TenantDocument } from '../../types';
import { Upload, X, FileText } from 'lucide-react';

interface RegisterTenantModalProps {
  isOpen: boolean;
  onClose: () => void;
  preselectedRoomId?: string;
}

export const RegisterTenantModal: React.FC<RegisterTenantModalProps> = ({
  isOpen,
  onClose,
  preselectedRoomId,
}) => {
  const { rooms, buildings, registerTenant } = useRentFlow();

  // Find vacant rooms
  const vacantRooms = rooms.filter((r) => r.status === 'vacant');

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [aadhar, setAadhar] = useState('');
  const [roomId, setRoomId] = useState(preselectedRoomId || (vacantRooms[0]?.id || ''));
  const [joinDate, setJoinDate] = useState(new Date().toISOString().split('T')[0]);
  const [deposit, setDeposit] = useState(15000);
  const [emergencyName, setEmergencyName] = useState('');
  const [emergencyPhone, setEmergencyPhone] = useState('');
  const [notes, setNotes] = useState('');
  const [docType, setDocType] = useState<'Aadhaar' | 'PAN' | 'Rent Agreement' | 'Police Verification' | 'Electricity Bill' | 'Other'>('Aadhaar');
  const [uploadedDocs, setUploadedDocs] = useState<TenantDocument[]>([]);

  useEffect(() => {
    if (isOpen) {
      const targetId = preselectedRoomId || vacantRooms[0]?.id || '';
      setRoomId(targetId);
      const rm = rooms.find((r) => r.id === targetId);
      if (rm) {
        setDeposit(rm.deposit || rm.rent * 2);
      }
    }
  }, [isOpen, preselectedRoomId, rooms]);

  // Update deposit based on selected room
  const handleRoomChange = (rId: string) => {
    setRoomId(rId);
    const rm = rooms.find((r) => r.id === rId);
    if (rm) {
      setDeposit(rm.deposit || rm.rent * 2);
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const sizeKB = Math.round(file.size / 1024);
    const fileSize = sizeKB > 1024 ? `${(sizeKB / 1024).toFixed(1)} MB` : `${sizeKB} KB`;
    const reader = new FileReader();
    reader.onload = () => {
      const newDoc: TenantDocument = {
        id: `doc-${Date.now()}`,
        name: file.name,
        type: docType,
        fileSize,
        fileData: typeof reader.result === 'string' ? reader.result : undefined,
        uploadDate: new Date().toISOString().split('T')[0],
        status: 'verified',
      };
      setUploadedDocs((prev) => [...prev, newDoc]);
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !phone.trim() || !roomId) return;

    const selectedRoom = rooms.find((r) => r.id === roomId);
    if (!selectedRoom) return;

    registerTenant({
      name: name.trim(),
      phone: phone.trim(),
      email: email.trim() || `${name.trim().toLowerCase().replace(/\s+/g, '')}@gmail.com`,
      aadhar: aadhar.trim() || '4829 1928 3920',
      roomId,
      buildingId: selectedRoom.buildingId,
      joinDate,
      emergencyName: emergencyName.trim() || 'Family Member',
      emergencyPhone: emergencyPhone.trim() || '+91 98111 22233',
      status: 'active',
      depositPaid: deposit,
      documents: uploadedDocs,
      notes: notes.trim(),
    });

    setName('');
    setPhone('');
    setEmail('');
    setAadhar('');
    setEmergencyName('');
    setEmergencyPhone('');
    setNotes('');
    setUploadedDocs([]);
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Register New Tenant & Allocate Room"
      subtitle="Complete KYC verification and assign unit"
      maxWidth="xl"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div>
            <label className="block text-xs font-semibold text-neutral-300 uppercase tracking-wider mb-1">
              Full Legal Name *
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Vikas Kumar"
              className="w-full px-3 py-2 text-sm bg-[#201d22] border border-[#2e2a32] text-white placeholder-neutral-500 rounded-xl focus:border-[#830000] outline-none"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-neutral-300 uppercase tracking-wider mb-1">
              Phone Number *
            </label>
            <input
              type="text"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="e.g. +91 98765 43210"
              className="w-full px-3 py-2 text-sm bg-[#201d22] border border-[#2e2a32] text-white placeholder-neutral-500 rounded-xl focus:border-[#830000] outline-none"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-neutral-300 uppercase tracking-wider mb-1">
              Email Address
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="e.g. vikram@corporate.com"
              className="w-full px-3 py-2 text-sm bg-[#201d22] border border-[#2e2a32] text-white placeholder-neutral-500 rounded-xl focus:border-[#830000] outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-neutral-300 uppercase tracking-wider mb-1">
              Aadhar Card Number
            </label>
            <input
              type="text"
              value={aadhar}
              onChange={(e) => setAadhar(e.target.value)}
              placeholder="e.g. 5829 4829 1049"
              className="w-full px-3 py-2 text-sm bg-[#201d22] border border-[#2e2a32] text-white placeholder-neutral-500 rounded-xl focus:border-[#830000] outline-none"
            />
          </div>
        </div>

        {/* Room Allocation */}
        <div>
          <label className="block text-xs font-semibold text-neutral-300 uppercase tracking-wider mb-1">
            Allocate Available Room *
          </label>
          <select
            value={roomId}
            onChange={(e) => handleRoomChange(e.target.value)}
            className="w-full px-3 py-2 text-sm bg-[#201d22] border border-[#2e2a32] text-white rounded-xl focus:border-[#830000] outline-none"
            required
          >
            {vacantRooms.length === 0 ? (
              <option value="" className="bg-[#201d22] text-neutral-400">No vacant rooms currently available</option>
            ) : (
              vacantRooms.map((r) => {
                const b = buildings.find((bld) => bld.id === r.buildingId);
                return (
                  <option key={r.id} value={r.id} className="bg-[#201d22] text-white">
                    Room {r.number} ({r.type}) — {b?.name} • Rent: ₹{r.rent.toLocaleString('en-IN')}/mo
                  </option>
                );
              })
            )}
          </select>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div>
            <label className="block text-xs font-semibold text-neutral-300 uppercase tracking-wider mb-1">
              Security Deposit (₹)
            </label>
            <input
              type="number"
              value={deposit}
              onChange={(e) => setDeposit(Number(e.target.value))}
              className="w-full px-3 py-2 text-sm bg-[#201d22] border border-[#2e2a32] text-white rounded-xl focus:border-[#830000] outline-none"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-neutral-300 uppercase tracking-wider mb-1">
              Move-in / Lease Start Date
            </label>
            <input
              type="date"
              value={joinDate}
              onChange={(e) => setJoinDate(e.target.value)}
              className="w-full px-3 py-2 text-sm bg-[#201d22] border border-[#2e2a32] text-white rounded-xl focus:border-[#830000] outline-none"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-neutral-300 uppercase tracking-wider mb-1">
              Emergency Contact Name
            </label>
            <input
              type="text"
              value={emergencyName}
              onChange={(e) => setEmergencyName(e.target.value)}
              placeholder="e.g. Ramesh Malhotra (Father)"
              className="w-full px-3 py-2 text-sm bg-[#201d22] border border-[#2e2a32] text-white placeholder-neutral-500 rounded-xl focus:border-[#830000] outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-neutral-300 uppercase tracking-wider mb-1">
              Emergency Phone
            </label>
            <input
              type="text"
              value={emergencyPhone}
              onChange={(e) => setEmergencyPhone(e.target.value)}
              placeholder="e.g. +91 98111 00011"
              className="w-full px-3 py-2 text-sm bg-[#201d22] border border-[#2e2a32] text-white placeholder-neutral-500 rounded-xl focus:border-[#830000] outline-none"
            />
          </div>
        </div>

        {/* KYC Document Upload */}
        <div className="p-3 bg-[#18161a] border border-[#2e2a32] rounded-xl space-y-2.5">
          <div className="flex items-center justify-between">
            <label className="text-xs font-semibold text-neutral-300 uppercase tracking-wider flex items-center gap-1.5">
              <Upload className="w-3.5 h-3.5 text-red-400" />
              <span>Upload KYC Documents (Optional)</span>
            </label>
            <span className="text-[11px] text-neutral-500">{uploadedDocs.length} attached</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <select
              value={docType}
              onChange={(e) => setDocType(e.target.value as any)}
              className="w-full px-3 py-1.5 text-xs bg-[#201d22] border border-[#2e2a32] text-white rounded-lg outline-none focus:border-[#830000]"
            >
              <option value="Aadhaar" className="bg-[#201d22] text-white">Aadhaar Card</option>
              <option value="PAN" className="bg-[#201d22] text-white">PAN Card</option>
              <option value="Rent Agreement" className="bg-[#201d22] text-white">Signed Rent Agreement</option>
              <option value="Police Verification" className="bg-[#201d22] text-white">Police Verification</option>
              <option value="Other" className="bg-[#201d22] text-white">Other Document</option>
            </select>

            <input
              type="file"
              accept=".pdf,.png,.jpg,.jpeg,.webp,.doc,.docx"
              onChange={handleFileSelect}
              className="w-full px-2 py-1 bg-[#201d22] border border-[#2e2a32] text-neutral-300 rounded-lg text-xs file:mr-2 file:py-1 file:px-2.5 file:rounded-md file:border-0 file:text-xs file:font-semibold file:bg-[#830000] file:text-white hover:file:bg-[#9e0303] cursor-pointer"
            />
          </div>

          {uploadedDocs.length > 0 && (
            <div className="space-y-1.5 pt-1">
              {uploadedDocs.map((doc) => (
                <div
                  key={doc.id}
                  className="flex items-center justify-between px-2.5 py-1.5 bg-[#201d22] border border-[#28252a] rounded-lg text-xs"
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <FileText className="w-3.5 h-3.5 text-red-400 shrink-0" />
                    <span className="text-white font-medium truncate">{doc.name}</span>
                    <span className="text-[10px] text-neutral-400 shrink-0">({doc.type} • {doc.fileSize})</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setUploadedDocs((prev) => prev.filter((d) => d.id !== doc.id))}
                    className="text-neutral-400 hover:text-red-400 p-0.5"
                    title="Remove document"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        <div>
          <label className="block text-xs font-semibold text-neutral-300 uppercase tracking-wider mb-1">
            Notes & Terms
          </label>
          <textarea
            rows={2}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="e.g. IT Software Engineer, works hybrid, 11-month registered lease."
            className="w-full px-3 py-2 text-sm bg-[#201d22] border border-[#2e2a32] text-white placeholder-neutral-500 rounded-xl focus:border-[#830000] outline-none"
          />
        </div>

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
            disabled={vacantRooms.length === 0}
            className="px-5 py-2 text-sm font-semibold text-white bg-[#830000] hover:bg-[#9e0303] disabled:opacity-50 rounded-xl shadow-xs transition-colors"
          >
            Register & Allocate Unit
          </button>
        </div>
      </form>
    </Modal>
  );
};

