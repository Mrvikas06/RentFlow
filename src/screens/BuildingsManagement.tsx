import React, { useState } from 'react';
import { useRentFlow } from '../context/RentFlowContext';
import { Building } from '../types';
import { Modal } from '../components/common/Modal';
import { ConfirmationModal } from '../components/common/ConfirmationModal';
import {
  Building2,
  Plus,
  Edit2,
  Trash2,
  DoorOpen,
  Users2,
  Layers,
  Zap,
  MapPin,
  Eye,
  DollarSign,
} from 'lucide-react';

export const BuildingsManagement: React.FC = () => {
  const {
    buildings,
    owners,
    rooms,
    tenants,
    addBuilding,
    updateBuilding,
    deleteBuilding,
    setSelectedBuildingId,
    setActiveScreen,
  } = useRentFlow();

  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingBuilding, setEditingBuilding] = useState<Building | null>(null);
  const [viewingBuilding, setViewingBuilding] = useState<Building | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  // Form State
  const [name, setName] = useState('');
  const [address, setAddress] = useState('');
  const [ownerId, setOwnerId] = useState(owners[0]?.id || '');
  const [floors, setFloors] = useState(4);
  const [totalRooms, setTotalRooms] = useState(16);
  const [defaultRatePerUnit, setDefaultRatePerUnit] = useState(9.0);
  const [description, setDescription] = useState('');

  const openAddModal = () => {
    setName('');
    setAddress('');
    setOwnerId(owners[0]?.id || '');
    setFloors(4);
    setTotalRooms(16);
    setDefaultRatePerUnit(9.0);
    setDescription('');
    setIsAddModalOpen(true);
  };

  const openEditModal = (b: Building) => {
    setEditingBuilding(b);
    setName(b.name);
    setAddress(b.address);
    setOwnerId(b.ownerId);
    setFloors(b.floors);
    setTotalRooms(b.totalRooms);
    setDefaultRatePerUnit(b.defaultRatePerUnit || 9.0);
    setDescription(b.description || '');
  };

  const handleSaveAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !address) return;
    addBuilding({
      name,
      address,
      ownerId,
      floors: Number(floors),
      totalRooms: Number(totalRooms),
      defaultRatePerUnit: Number(defaultRatePerUnit),
      description,
    });
    setIsAddModalOpen(false);
  };

  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingBuilding || !name || !address) return;
    updateBuilding({
      ...editingBuilding,
      name,
      address,
      ownerId,
      floors: Number(floors),
      totalRooms: Number(totalRooms),
      defaultRatePerUnit: Number(defaultRatePerUnit),
      description,
    });
    setEditingBuilding(null);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-white tracking-tight">
            Buildings & Property Management
          </h2>
          <p className="text-xs text-neutral-400 mt-0.5">
            Manage your commercial residential assets, room inventories, and floor configurations
          </p>
        </div>
        <button
          onClick={openAddModal}
          className="flex items-center gap-2 bg-[#830000] hover:bg-[#9e0303] text-white px-4 py-2 rounded-xl text-xs font-semibold shadow-xs transition-colors"
        >
          <Plus className="w-4 h-4" />
          <span>Add New Building</span>
        </button>
      </div>

      {/* Buildings Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-5">
        {buildings.map((b) => {
          const owner = owners.find((o) => o.id === b.ownerId);
          const bRooms = rooms.filter((r) => r.buildingId === b.id);
          const occupied = bRooms.filter((r) => r.status === 'occupied').length;
          const occupancyRate = bRooms.length > 0 ? Math.round((occupied / bRooms.length) * 100) : 0;
          const monthlyRentRoll = bRooms
            .filter((r) => r.status === 'occupied')
            .reduce((sum, r) => sum + r.rent, 0);

          return (
            <div
              key={b.id}
              className="bg-[#18161a] rounded-2xl border border-[#28252a] shadow-xs hover:border-[#38333c] transition-all p-5 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-start justify-between gap-3 mb-3">
                  <div className="flex items-center gap-3">
                    <div className="p-3 rounded-xl bg-red-950/60 text-red-400 border border-red-800/40 flex-shrink-0">
                      <Building2 className="w-6 h-6" />
                    </div>
                    <div>
                      <h3 className="text-base font-bold text-white leading-tight">
                        {b.name}
                      </h3>
                      <div className="flex items-center gap-1 text-xs text-neutral-400 mt-1">
                        <MapPin className="w-3.5 h-3.5 text-neutral-500 flex-shrink-0" />
                        <span className="line-clamp-1">{b.address}</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => setViewingBuilding(b)}
                      title="View Building Units"
                      className="p-1.5 text-neutral-400 hover:text-white rounded-lg hover:bg-[#201d22] transition-colors"
                    >
                      <Eye className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => openEditModal(b)}
                      title="Edit Building Details"
                      className="p-1.5 text-neutral-400 hover:text-red-400 rounded-lg hover:bg-[#201d22] transition-colors"
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => setDeletingId(b.id)}
                      title="Delete Building"
                      className="p-1.5 text-neutral-400 hover:text-rose-400 rounded-lg hover:bg-[#201d22] transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Owner & Default Electricity */}
                <div className="grid grid-cols-2 gap-2 text-xs py-3 border-y border-[#28252a] mb-4 bg-[#201d22] rounded-xl px-3">
                  <div>
                    <span className="text-neutral-400 text-[10px] uppercase font-bold">
                      Property Owner
                    </span>
                    <div className="font-semibold text-neutral-200 truncate">
                      {owner?.name || 'Assigned Owner'}
                    </div>
                  </div>
                  <div>
                    <span className="text-neutral-400 text-[10px] uppercase font-bold">
                      Default Tariff Rate
                    </span>
                    <div className="font-semibold text-neutral-200 flex items-center gap-1">
                      <Zap className="w-3.5 h-3.5 text-amber-400" />₹
                      {b.defaultRatePerUnit}/kWh
                    </div>
                  </div>
                </div>

                {/* Metrics */}
                <div className="grid grid-cols-3 gap-2 text-center text-xs mb-4">
                  <div className="p-2.5 rounded-xl bg-[#201d22] border border-[#2e2a32]">
                    <div className="text-[10px] text-neutral-400 font-semibold uppercase">
                      Floors
                    </div>
                    <div className="text-base font-bold text-white mt-0.5">{b.floors}</div>
                  </div>
                  <div className="p-2.5 rounded-xl bg-[#201d22] border border-[#2e2a32]">
                    <div className="text-[10px] text-neutral-400 font-semibold uppercase">
                      Total Units
                    </div>
                    <div className="text-base font-bold text-white mt-0.5">
                      {b.totalRooms}
                    </div>
                  </div>
                  <div className="p-2.5 rounded-xl bg-emerald-950/40 border border-emerald-800/40">
                    <div className="text-[10px] text-emerald-400 font-semibold uppercase">
                      Active Rent
                    </div>
                    <div className="text-base font-bold text-emerald-400 mt-0.5">
                      ₹{(monthlyRentRoll / 1000).toFixed(0)}k
                    </div>
                  </div>
                </div>

                {/* Occupancy bar */}
                <div>
                  <div className="flex justify-between text-xs font-medium mb-1">
                    <span className="text-neutral-300">Unit Occupancy</span>
                    <span className="font-bold text-white">
                      {occupied} / {b.totalRooms} ({occupancyRate}%)
                    </span>
                  </div>
                  <div className="w-full bg-[#201d22] h-2.5 rounded-full overflow-hidden border border-[#2e2a32]">
                    <div
                      className="bg-[#830000] h-full rounded-full transition-all duration-300"
                      style={{ width: `${occupancyRate}%` }}
                    />
                  </div>
                </div>
              </div>

              {/* Card Footer Actions */}
              <div className="flex items-center justify-between pt-4 mt-4 border-t border-[#28252a]">
                <button
                  onClick={() => {
                    setSelectedBuildingId(b.id);
                    setActiveScreen('rooms');
                  }}
                  className="text-xs font-semibold text-red-400 hover:text-red-300 hover:underline flex items-center gap-1"
                >
                  <DoorOpen className="w-3.5 h-3.5" />
                  <span>Inspect Units</span>
                </button>
                <button
                  onClick={() => {
                    setSelectedBuildingId(b.id);
                    setActiveScreen('dashboard');
                  }}
                  className="text-xs font-semibold text-neutral-400 hover:text-white"
                >
                  Filter Dashboard →
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Add / Edit Modal */}
      <Modal
        isOpen={isAddModalOpen || Boolean(editingBuilding)}
        onClose={() => {
          setIsAddModalOpen(false);
          setEditingBuilding(null);
        }}
        title={editingBuilding ? 'Edit Building Profile' : 'Add New Building to Portfolio'}
        subtitle="Manage building structural attributes and financial defaults"
        maxWidth="lg"
      >
        <form onSubmit={editingBuilding ? handleSaveEdit : handleSaveAdd} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-neutral-300 uppercase mb-1">
              Building Name *
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Royal Palms Residency"
              className="w-full px-3 py-2 text-sm bg-[#201d22] text-white border border-[#2e2a32] rounded-xl focus:border-[#830000] outline-none"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-neutral-300 uppercase mb-1">
              Complete Physical Address *
            </label>
            <input
              type="text"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="e.g. Sector 28, Golf Course Road, Gurugram"
              className="w-full px-3 py-2 text-sm bg-[#201d22] text-white border border-[#2e2a32] rounded-xl focus:border-[#830000] outline-none"
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-3.5">
            <div>
              <label className="block text-xs font-semibold text-neutral-300 uppercase mb-1">
                Property Owner
              </label>
              <select
                value={ownerId}
                onChange={(e) => setOwnerId(e.target.value)}
                className="w-full px-3 py-2 text-sm bg-[#201d22] text-white border border-[#2e2a32] rounded-xl focus:border-[#830000] outline-none"
              >
                {owners.map((o) => (
                  <option key={o.id} value={o.id} className="bg-[#18161a] text-white">
                    {o.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-neutral-300 uppercase mb-1">
                Default Rate per Unit (₹/kWh)
              </label>
              <input
                type="number"
                step="0.1"
                value={defaultRatePerUnit}
                onChange={(e) => setDefaultRatePerUnit(Number(e.target.value))}
                className="w-full px-3 py-2 text-sm bg-[#201d22] text-white border border-[#2e2a32] rounded-xl focus:border-[#830000] outline-none"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-neutral-300 uppercase mb-1">
                Total Floors
              </label>
              <input
                type="number"
                min="1"
                max="50"
                value={floors}
                onChange={(e) => setFloors(Number(e.target.value))}
                className="w-full px-3 py-2 text-sm bg-[#201d22] text-white border border-[#2e2a32] rounded-xl focus:border-[#830000] outline-none"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-neutral-300 uppercase mb-1">
                Total Room Capacity
              </label>
              <input
                type="number"
                min="1"
                max="200"
                value={totalRooms}
                onChange={(e) => setTotalRooms(Number(e.target.value))}
                className="w-full px-3 py-2 text-sm bg-[#201d22] text-white border border-[#2e2a32] rounded-xl focus:border-[#830000] outline-none"
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-neutral-300 uppercase mb-1">
              Description & Highlights
            </label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="e.g. Equipped with 100% DG power backup, CCTV, and 24/7 security guard."
              className="w-full px-3 py-2 text-sm bg-[#201d22] text-white border border-[#2e2a32] rounded-xl focus:border-[#830000] outline-none"
            />
          </div>

          <div className="flex items-center justify-end gap-3 pt-3 border-t border-[#28252a]">
            <button
              type="button"
              onClick={() => {
                setIsAddModalOpen(false);
                setEditingBuilding(null);
              }}
              className="px-4 py-2 text-sm font-medium text-neutral-400 hover:text-white hover:bg-[#201d22] rounded-xl transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 text-sm font-semibold text-white bg-[#830000] hover:bg-[#9e0303] rounded-xl shadow-xs transition-colors"
            >
              {editingBuilding ? 'Save Changes' : 'Create Building'}
            </button>
          </div>
        </form>
      </Modal>

      {/* View Building Units Modal */}
      {viewingBuilding && (
        <Modal
          isOpen={Boolean(viewingBuilding)}
          onClose={() => setViewingBuilding(null)}
          title={viewingBuilding.name}
          subtitle={`Floor Count: ${viewingBuilding.floors} • Total Capacity: ${viewingBuilding.totalRooms} Units`}
          maxWidth="xl"
        >
          <div className="space-y-4">
            <div className="p-3 bg-[#201d22] rounded-xl border border-[#2e2a32] text-xs text-neutral-300">
              {viewingBuilding.description || 'Residential complex located in Gurugram.'}
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 max-h-80 overflow-y-auto">
              {rooms
                .filter((r) => r.buildingId === viewingBuilding.id)
                .map((rm) => {
                  const t = tenants.find((tn) => tn.roomId === rm.id);
                  return (
                    <div
                      key={rm.id}
                      className={`p-3 rounded-xl border text-xs flex flex-col justify-between ${
                        rm.status === 'occupied'
                          ? 'bg-emerald-950/40 border-emerald-800/40'
                          : 'bg-[#201d22] border-[#2e2a32]'
                      }`}
                    >
                      <div className="flex items-center justify-between font-bold text-white font-mono">
                        <span>Unit {rm.number}</span>
                        <span
                          className={`w-2 h-2 rounded-full ${
                            rm.status === 'occupied' ? 'bg-emerald-400' : 'bg-sky-400'
                          }`}
                        />
                      </div>
                      <div className="text-[11px] text-neutral-400 mt-1">
                        Floor {rm.floor} • {rm.type}
                      </div>
                      <div className="text-xs font-semibold text-neutral-200 mt-2">
                        ₹{rm.rent.toLocaleString('en-IN')}/mo
                      </div>
                      {t && (
                        <div className="text-[10px] text-emerald-300 font-medium truncate mt-1">
                          👤 {t.name}
                        </div>
                      )}
                    </div>
                  );
                })}
            </div>

            <div className="pt-2 text-right">
              <button
                onClick={() => setViewingBuilding(null)}
                className="px-4 py-2 bg-[#201d22] hover:bg-[#252228] text-neutral-200 rounded-xl text-xs font-semibold border border-[#2e2a32]"
              >
                Close View
              </button>
            </div>
          </div>
        </Modal>
      )}

      {/* Delete Confirmation Modal */}
      <ConfirmationModal
        isOpen={Boolean(deletingId)}
        onClose={() => setDeletingId(null)}
        onConfirm={() => {
          if (deletingId) deleteBuilding(deletingId);
          setDeletingId(null);
        }}
        title="Delete Building Record?"
        message="Deleting this building will remove all linked room inventories and disassociate active tenants. This action cannot be undone."
        confirmLabel="Yes, Delete Building"
        variant="danger"
      />
    </div>
  );
};

