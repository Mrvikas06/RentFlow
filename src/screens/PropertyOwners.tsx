import React, { useState } from 'react';
import { useRentFlow } from '../context/RentFlowContext';
import { PropertyOwner } from '../types';
import { Modal } from '../components/common/Modal';
import { ConfirmationModal } from '../components/common/ConfirmationModal';
import {
  Users2,
  Plus,
  Edit2,
  Trash2,
  Building2,
  Phone,
  Mail,
  CreditCard,
  MapPin,
  ShieldCheck,
} from 'lucide-react';

export const PropertyOwners: React.FC = () => {
  const { owners, buildings, addOwner, updateOwner, deleteOwner } = useRentFlow();

  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingOwner, setEditingOwner] = useState<PropertyOwner | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  // Form State
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [pan, setPan] = useState('');
  const [address, setAddress] = useState('');
  const [bankAccount, setBankAccount] = useState('');
  const [ifscCode, setIfscCode] = useState('');

  const openAddModal = () => {
    setName('Vikas');
    setPhone('+91 98765 43210');
    setEmail('vikas@rentflow.co');
    setPan('ABCDE1234F');
    setAddress('Sector 14, Gurugram, Haryana');
    setBankAccount('HDFC0001234 - 501004928192');
    setIfscCode('HDFC0001234');
    setIsAddModalOpen(true);
  };

  const openEditModal = (o: PropertyOwner) => {
    setEditingOwner(o);
    setName(o.name);
    setPhone(o.phone);
    setEmail(o.email);
    setPan(o.pan);
    setAddress(o.address);
    setBankAccount(o.bankAccount || '');
    setIfscCode(o.ifscCode || '');
  };

  const handleSaveAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !phone) return;
    addOwner({
      name,
      phone,
      email: email || `${name.toLowerCase().replace(/\s+/g, '')}@gmail.com`,
      pan: pan || 'ABCDE1234F',
      address: address || 'Gurugram, Haryana',
      bankAccount,
      ifscCode,
    });
    setIsAddModalOpen(false);
  };

  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingOwner || !name || !phone) return;
    updateOwner({
      ...editingOwner,
      name,
      phone,
      email,
      pan,
      address,
      bankAccount,
      ifscCode,
    });
    setEditingOwner(null);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-white tracking-tight">
            Property Owners Directory
          </h2>
          <p className="text-xs text-neutral-400 mt-0.5">
            Manage legal titleholders, bank disbursement credentials, and tax identifiers
          </p>
        </div>
        <button
          onClick={openAddModal}
          className="flex items-center gap-2 bg-[#830000] hover:bg-[#9e0303] text-white px-4 py-2 rounded-xl text-xs font-semibold shadow-xs transition-colors"
        >
          <Plus className="w-4 h-4" />
          <span>Register Owner</span>
        </button>
      </div>

      {/* Owners Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {owners.map((owner) => {
          const ownedBuildings = buildings.filter((b) => b.ownerId === owner.id);
          const totalUnits = ownedBuildings.reduce((sum, b) => sum + b.totalRooms, 0);

          return (
            <div
              key={owner.id}
              className="bg-[#18161a] rounded-2xl border border-[#28252a] shadow-xs hover:border-[#38333c] transition-all p-5 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-start justify-between gap-3 mb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-xl bg-[#830000] text-white flex items-center justify-center font-bold text-base shadow-sm">
                      {owner.name
                        .split(' ')
                        .map((n) => n[0])
                        .join('')}
                    </div>
                    <div>
                      <h3 className="text-base font-bold text-white">{owner.name}</h3>
                      <span className="text-[11px] font-semibold text-emerald-300 bg-emerald-950/60 px-2 py-0.5 rounded-full border border-emerald-800/40">
                        Verified Titleholder
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => openEditModal(owner)}
                      className="p-1.5 text-neutral-400 hover:text-red-400 rounded-lg hover:bg-[#201d22] transition-colors"
                      title="Edit Owner Details"
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>
                    {owners.length > 1 && (
                      <button
                        onClick={() => setDeletingId(owner.id)}
                        className="p-1.5 text-neutral-400 hover:text-rose-400 rounded-lg hover:bg-[#201d22] transition-colors"
                        title="Delete Owner"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>

                {/* Details List */}
                <div className="space-y-2.5 text-xs py-3 border-t border-[#28252a]">
                  <div className="flex items-center gap-2 text-neutral-400">
                    <Phone className="w-3.5 h-3.5 text-neutral-500 flex-shrink-0" />
                    <span className="font-medium text-neutral-200">{owner.phone}</span>
                  </div>

                  <div className="flex items-center gap-2 text-neutral-400">
                    <Mail className="w-3.5 h-3.5 text-neutral-500 flex-shrink-0" />
                    <span className="truncate text-neutral-300">{owner.email}</span>
                  </div>

                  <div className="flex items-center gap-2 text-neutral-400">
                    <ShieldCheck className="w-3.5 h-3.5 text-emerald-400 flex-shrink-0" />
                    <span>PAN: </span>
                    <span className="font-mono font-semibold text-white">{owner.pan}</span>
                  </div>

                  <div className="flex items-start gap-2 text-neutral-400">
                    <MapPin className="w-3.5 h-3.5 text-neutral-500 flex-shrink-0 mt-0.5" />
                    <span className="line-clamp-1 text-neutral-300">{owner.address}</span>
                  </div>

                  {owner.bankAccount && (
                    <div className="p-2.5 rounded-xl bg-[#201d22] border border-[#2e2a32] text-[11px] mt-2">
                      <span className="text-[10px] text-neutral-400 font-bold uppercase block mb-0.5">
                        Bank Payout Account
                      </span>
                      <div className="font-mono font-medium text-white">
                        {owner.bankAccount}
                      </div>
                      {owner.ifscCode && (
                        <div className="text-[10px] text-neutral-400 mt-0.5">
                          IFSC: {owner.ifscCode}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>

              {/* Owned Assets List */}
              <div className="pt-3 border-t border-[#28252a]">
                <span className="text-[10px] font-bold text-neutral-400 uppercase tracking-wider block mb-2">
                  Managed Assets ({ownedBuildings.length} Properties • {totalUnits} Units)
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {ownedBuildings.length === 0 ? (
                    <span className="text-xs text-neutral-500 italic">No assigned buildings</span>
                  ) : (
                    ownedBuildings.map((b) => (
                      <span
                        key={b.id}
                        className="px-2.5 py-1 bg-[#201d22] border border-[#2e2a32] text-neutral-200 rounded-lg text-xs font-medium flex items-center gap-1.5"
                      >
                        <Building2 className="w-3 h-3 text-red-400" />
                        {b.name}
                      </span>
                    ))
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Add / Edit Owner Modal */}
      <Modal
        isOpen={isAddModalOpen || Boolean(editingOwner)}
        onClose={() => {
          setIsAddModalOpen(false);
          setEditingOwner(null);
        }}
        title={editingOwner ? 'Edit Property Owner' : 'Register New Property Owner'}
        subtitle="Manage owner contact credentials, tax ID, and banking details"
        maxWidth="lg"
      >
        <form onSubmit={editingOwner ? handleSaveEdit : handleSaveAdd} className="space-y-4">
          <div className="grid grid-cols-2 gap-3.5">
            <div>
              <label className="block text-xs font-semibold text-neutral-300 uppercase mb-1">
                Owner Full Name *
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Sunil Narang"
                className="w-full px-3 py-2 text-sm bg-[#201d22] border border-[#2e2a32] text-white rounded-xl focus:border-[#830000] outline-none"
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
                placeholder="+91 98123 45678"
                className="w-full px-3 py-2 text-sm bg-[#201d22] border border-[#2e2a32] text-white rounded-xl focus:border-[#830000] outline-none"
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
                placeholder="sunil.narang@email.com"
                className="w-full px-3 py-2 text-sm bg-[#201d22] border border-[#2e2a32] text-white rounded-xl focus:border-[#830000] outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-neutral-300 uppercase mb-1">
                Income Tax PAN Card
              </label>
              <input
                type="text"
                value={pan}
                onChange={(e) => setPan(e.target.value.toUpperCase())}
                placeholder="ABCDE1234F"
                className="w-full px-3 py-2 text-sm bg-[#201d22] border border-[#2e2a32] text-white rounded-xl focus:border-[#830000] outline-none font-mono"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-neutral-300 uppercase mb-1">
              Registered Residential Address
            </label>
            <input
              type="text"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="e.g. House 54, Sector 15, Gurugram"
              className="w-full px-3 py-2 text-sm bg-[#201d22] border border-[#2e2a32] text-white rounded-xl focus:border-[#830000] outline-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-3.5">
            <div>
              <label className="block text-xs font-semibold text-neutral-300 uppercase mb-1">
                Bank Account Details
              </label>
              <input
                type="text"
                value={bankAccount}
                onChange={(e) => setBankAccount(e.target.value)}
                placeholder="HDFC Bank - 50100481928"
                className="w-full px-3 py-2 text-sm bg-[#201d22] border border-[#2e2a32] text-white rounded-xl focus:border-[#830000] outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-neutral-300 uppercase mb-1">
                IFSC Code
              </label>
              <input
                type="text"
                value={ifscCode}
                onChange={(e) => setIfscCode(e.target.value.toUpperCase())}
                placeholder="HDFC0001234"
                className="w-full px-3 py-2 text-sm bg-[#201d22] border border-[#2e2a32] text-white rounded-xl focus:border-[#830000] outline-none font-mono"
              />
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 pt-3 border-t border-[#28252a]">
            <button
              type="button"
              onClick={() => {
                setIsAddModalOpen(false);
                setEditingOwner(null);
              }}
              className="px-4 py-2 text-sm font-medium text-neutral-400 hover:text-white hover:bg-[#201d22] rounded-xl transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 text-sm font-semibold text-white bg-[#830000] hover:bg-[#9e0303] rounded-xl shadow-xs transition-colors"
            >
              {editingOwner ? 'Save Changes' : 'Register Owner'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Delete Confirmation */}
      <ConfirmationModal
        isOpen={Boolean(deletingId)}
        onClose={() => setDeletingId(null)}
        onConfirm={() => {
          if (deletingId) deleteOwner(deletingId);
          setDeletingId(null);
        }}
        title="Remove Owner Record?"
        message="This owner record will be deleted. Any attached buildings will need to be reassigned."
        confirmLabel="Yes, Remove"
        variant="danger"
      />
    </div>
  );
};

