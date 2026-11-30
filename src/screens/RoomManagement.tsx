import React, { useState } from 'react';
import { useRentFlow } from '../context/RentFlowContext';
import { Room } from '../types';
import { Badge } from '../components/common/Badge';
import { Modal } from '../components/common/Modal';
import { ConfirmationModal } from '../components/common/ConfirmationModal';
import { AssignRoomModal } from '../components/modals/AssignRoomModal';
import {
  DoorOpen,
  Plus,
  Edit2,
  Trash2,
  Filter,
  DollarSign,
  Zap,
  Building2,
  User,
  Key,
} from 'lucide-react';

export const RoomManagement: React.FC = () => {
  const {
    rooms,
    buildings,
    tenants,
    filteredRooms,
    addRoom,
    updateRoom,
    deleteRoom,
    selectedBuildingId,
    setSelectedBuildingId,
    setSelectedTenantForDrawer,
  } = useRentFlow();

  const [filterFloor, setFilterFloor] = useState<string>('all');
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');

  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingRoom, setEditingRoom] = useState<Room | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [assigningRoom, setAssigningRoom] = useState<Room | null>(null);

  // Form fields
  const [buildingId, setBuildingId] = useState(buildings[0]?.id || '');
  const [roomNumber, setRoomNumber] = useState('');
  const [floor, setFloor] = useState(1);
  const [type, setType] = useState<Room['type']>('1BHK');
  const [rent, setRent] = useState(8000);
  const [deposit, setDeposit] = useState(16000);
  const [currReading, setCurrReading] = useState(1350);
  const [prevReading, setPrevReading] = useState(1280);
  const [ratePerUnit, setRatePerUnit] = useState(9.5);
  const [amenities, setAmenities] = useState('AC, Geyser, Attached Balcony');

  const openAdd = () => {
    setBuildingId(selectedBuildingId !== 'all' ? selectedBuildingId : (buildings[0]?.id || ''));
    setRoomNumber('');
    setFloor(1);
    setType('1BHK');
    setRent(8000);
    setDeposit(16000);
    setPrevReading(1280);
    setCurrReading(1350);
    setRatePerUnit(9.5);
    setAmenities('AC, Geyser, Modular Kitchen');
    setIsAddModalOpen(true);
  };

  const openEdit = (r: Room) => {
    setEditingRoom(r);
    setBuildingId(r.buildingId);
    setRoomNumber(r.number);
    setFloor(r.floor);
    setType(r.type);
    setRent(r.rent);
    setDeposit(r.deposit);
    setPrevReading(r.prevReading || 1200);
    setCurrReading(r.currReading || 1280);
    setRatePerUnit(r.ratePerUnit || 9.5);
    setAmenities(r.amenities);
  };

  const handleSaveAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!roomNumber || !buildingId) return;

    const units = Math.max(0, Number(currReading) - Number(prevReading));
    const elecBill = Math.round(units * Number(ratePerUnit));

    addRoom({
      buildingId,
      number: roomNumber,
      floor: Number(floor),
      type,
      rent: Number(rent),
      deposit: Number(deposit),
      prevReading: Number(prevReading),
      currReading: Number(currReading),
      unitsConsumed: units,
      ratePerUnit: Number(ratePerUnit),
      elecBill,
      lastReadingDate: new Date().toISOString().split('T')[0],
      status: 'vacant',
      amenities,
    });
    setIsAddModalOpen(false);
  };

  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingRoom || !roomNumber) return;

    const units = Math.max(0, Number(currReading) - Number(prevReading));
    const elecBill = Math.round(units * Number(ratePerUnit));

    updateRoom({
      ...editingRoom,
      buildingId,
      number: roomNumber,
      floor: Number(floor),
      type,
      rent: Number(rent),
      deposit: Number(deposit),
      prevReading: Number(prevReading),
      currReading: Number(currReading),
      unitsConsumed: units,
      ratePerUnit: Number(ratePerUnit),
      elecBill,
      amenities,
    });
    setEditingRoom(null);
  };

  const displayedRooms = filteredRooms.filter((r) => {
    const matchFloor = filterFloor === 'all' || String(r.floor) === filterFloor;
    const matchStatus = filterStatus === 'all' || r.status === filterStatus;
    const matchQuery =
      !searchQuery.trim() || r.number.toLowerCase().includes(searchQuery.toLowerCase());
    return matchFloor && matchStatus && matchQuery;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-white tracking-tight">
            Rooms & Units Inventory
          </h2>
          <p className="text-xs text-neutral-400 mt-0.5">
            {rooms.length} units total • {rooms.filter((r) => r.status === 'occupied').length}{' '}
            occupied • {rooms.filter((r) => r.status === 'vacant').length} vacant ready
          </p>
        </div>
        <button
          onClick={openAdd}
          className="flex items-center gap-2 bg-[#830000] hover:bg-[#9e0303] text-white px-4 py-2 rounded-xl text-xs font-semibold shadow-xs transition-colors"
        >
          <Plus className="w-4 h-4" />
          <span>Add New Unit</span>
        </button>
      </div>

      {/* Filter Toolbar */}
      <div className="flex flex-wrap items-center gap-3 bg-[#18161a] p-3.5 rounded-2xl border border-[#28252a] shadow-xs">
        <input
          type="text"
          placeholder="Filter by room no..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="px-3 py-1.5 text-xs bg-[#201d22] text-neutral-100 placeholder-neutral-500 rounded-xl border border-[#2e2a32] focus:border-[#830000] outline-none w-44"
        />

        <div className="flex items-center gap-1.5 bg-[#201d22] px-3 py-1.5 rounded-xl border border-[#2e2a32] text-xs text-neutral-300">
          <Building2 className="w-3.5 h-3.5 text-neutral-400" />
          <select
            value={selectedBuildingId}
            onChange={(e) => setSelectedBuildingId(e.target.value)}
            className="bg-transparent text-neutral-200 font-medium outline-none cursor-pointer"
          >
            <option value="all" className="bg-[#18161a] text-neutral-200">All Properties</option>
            {buildings.map((b) => (
              <option key={b.id} value={b.id} className="bg-[#18161a] text-neutral-200">
                {b.name}
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center gap-1.5 bg-[#201d22] px-3 py-1.5 rounded-xl border border-[#2e2a32] text-xs text-neutral-300">
          <Filter className="w-3.5 h-3.5 text-neutral-400" />
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="bg-transparent text-neutral-200 font-medium outline-none cursor-pointer"
          >
            <option value="all" className="bg-[#18161a] text-neutral-200">All Status</option>
            <option value="occupied" className="bg-[#18161a] text-neutral-200">Occupied</option>
            <option value="vacant" className="bg-[#18161a] text-neutral-200">Vacant</option>
          </select>
        </div>

        <div className="flex items-center gap-1.5 bg-[#201d22] px-3 py-1.5 rounded-xl border border-[#2e2a32] text-xs text-neutral-300">
          <span className="text-neutral-400">Floor:</span>
          <select
            value={filterFloor}
            onChange={(e) => setFilterFloor(e.target.value)}
            className="bg-transparent text-neutral-200 font-medium outline-none cursor-pointer"
          >
            <option value="all" className="bg-[#18161a] text-neutral-200">All Floors</option>
            {[1, 2, 3, 4, 5].map((fl) => (
              <option key={fl} value={String(fl)} className="bg-[#18161a] text-neutral-200">
                Floor {fl}
              </option>
            ))}
          </select>
        </div>

        <span className="text-xs text-neutral-500 ml-auto font-medium">
          Showing {displayedRooms.length} units
        </span>
      </div>

      {/* Table Card */}
      <div className="bg-[#18161a] rounded-2xl border border-[#28252a] shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#1e1b20] border-b border-[#28252a] text-neutral-400 uppercase tracking-wider font-semibold text-[11px]">
              <tr>
                <th className="py-3 px-4">Room No.</th>
                <th className="py-3 px-4">Building</th>
                <th className="py-3 px-4">Floor / Type</th>
                <th className="py-3 px-4 text-right">Monthly Rent</th>
                <th className="py-3 px-4 text-right">Meter Reading</th>
                <th className="py-3 px-4 text-right">Elec. Bill</th>
                <th className="py-3 px-4 text-right">Security Deposit</th>
                <th className="py-3 px-4 text-center">Status</th>
                <th className="py-3 px-4">Assigned Tenant</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#28252a]">
              {displayedRooms.map((r) => {
                const b = buildings.find((bld) => bld.id === r.buildingId);
                const tenant = tenants.find((t) => t.roomId === r.id && t.status === 'active');

                return (
                  <tr key={r.id} className="hover:bg-[#201d22] transition-colors">
                    <td className="py-3 px-4 font-bold text-white text-sm font-mono">
                      {r.number}
                    </td>
                    <td className="py-3 px-4 text-neutral-300 font-medium">{b?.name || '—'}</td>
                    <td className="py-3 px-4 text-neutral-400">
                      Floor {r.floor} • <span className="font-semibold text-neutral-200">{r.type}</span>
                    </td>
                    <td className="py-3 px-4 text-right font-bold text-white">
                      ₹{r.rent.toLocaleString('en-IN')}
                    </td>
                    <td className="py-3 px-4 text-right font-mono text-xs">
                      <span className="text-neutral-500">{r.prevReading}</span> → <span className="font-bold text-white">{r.currReading}</span>
                      <div className="text-[10px] text-amber-400 font-semibold">{r.unitsConsumed} units</div>
                    </td>
                    <td className="py-3 px-4 text-right font-bold text-red-400">
                      ₹{r.elecBill.toLocaleString('en-IN')}
                    </td>
                    <td className="py-3 px-4 text-right text-neutral-400">
                      ₹{r.deposit.toLocaleString('en-IN')}
                    </td>
                    <td className="py-3 px-4 text-center">
                      <Badge status={r.status} />
                    </td>
                    <td className="py-3 px-4">
                      {tenant ? (
                        <button
                          onClick={() => setSelectedTenantForDrawer(tenant)}
                          className="font-semibold text-red-400 hover:text-red-300 hover:underline flex items-center gap-1"
                        >
                          <User className="w-3.5 h-3.5" />
                          <span>{tenant.name}</span>
                        </button>
                      ) : (
                        <button
                          onClick={() => setAssigningRoom(r)}
                          className="text-amber-400 hover:text-amber-300 hover:underline flex items-center gap-1 font-medium"
                        >
                          <Key className="w-3 h-3" />
                          <span>+ Assign Tenant</span>
                        </button>
                      )}
                    </td>
                    <td className="py-3 px-4 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          onClick={() => setAssigningRoom(r)}
                          className="p-1.5 text-neutral-400 hover:text-amber-400 rounded-lg hover:bg-[#201d22] transition-colors"
                          title={r.status === 'occupied' ? 'Change / Reassign Occupant' : 'Assign Tenant to Unit'}
                        >
                          <Key className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => openEdit(r)}
                          className="p-1.5 text-neutral-400 hover:text-red-400 rounded-lg hover:bg-[#201d22] transition-colors"
                          title="Edit Unit"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        {r.status === 'vacant' && (
                          <button
                            onClick={() => setDeletingId(r.id)}
                            className="p-1.5 text-neutral-400 hover:text-rose-400 rounded-lg hover:bg-[#201d22] transition-colors"
                            title="Delete Unit"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add / Edit Modal */}
      <Modal
        isOpen={isAddModalOpen || Boolean(editingRoom)}
        onClose={() => {
          setIsAddModalOpen(false);
          setEditingRoom(null);
        }}
        title={editingRoom ? `Edit Unit ${editingRoom.number}` : 'Add New Room Unit'}
        subtitle="Manage room configuration, floor, rent amount, and fixed electricity"
        maxWidth="lg"
      >
        <form onSubmit={editingRoom ? handleSaveEdit : handleSaveAdd} className="space-y-4">
          <div className="grid grid-cols-2 gap-3.5">
            <div>
              <label className="block text-xs font-semibold text-neutral-300 uppercase mb-1">
                Property Building *
              </label>
              <select
                value={buildingId}
                onChange={(e) => setBuildingId(e.target.value)}
                className="w-full px-3 py-2 text-sm bg-[#201d22] text-white border border-[#2e2a32] rounded-xl focus:border-[#830000] outline-none"
                required
              >
                {buildings.map((b) => (
                  <option key={b.id} value={b.id} className="bg-[#18161a] text-white">
                    {b.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-neutral-300 uppercase mb-1">
                Room / Unit Number *
              </label>
              <input
                type="text"
                value={roomNumber}
                onChange={(e) => setRoomNumber(e.target.value)}
                placeholder="e.g. 204"
                className="w-full px-3 py-2 text-sm bg-[#201d22] text-white border border-[#2e2a32] rounded-xl focus:border-[#830000] outline-none"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-neutral-300 uppercase mb-1">
                Floor Level
              </label>
              <input
                type="number"
                min="0"
                max="50"
                value={floor}
                onChange={(e) => setFloor(Number(e.target.value))}
                className="w-full px-3 py-2 text-sm bg-[#201d22] text-white border border-[#2e2a32] rounded-xl focus:border-[#830000] outline-none"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-neutral-300 uppercase mb-1">
                Room Layout Type
              </label>
              <select
                value={type}
                onChange={(e) => setType(e.target.value as Room['type'])}
                className="w-full px-3 py-2 text-sm bg-[#201d22] text-white border border-[#2e2a32] rounded-xl focus:border-[#830000] outline-none"
              >
                <option value="Studio" className="bg-[#18161a] text-white">Studio Apartment</option>
                <option value="1BHK" className="bg-[#18161a] text-white">1 BHK</option>
                <option value="2BHK" className="bg-[#18161a] text-white">2 BHK</option>
                <option value="3BHK" className="bg-[#18161a] text-white">3 BHK</option>
                <option value="Single Room" className="bg-[#18161a] text-white">Single Room</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-neutral-300 uppercase mb-1">
                Monthly Rent (₹) *
              </label>
              <input
                type="number"
                value={rent}
                onChange={(e) => setRent(Number(e.target.value))}
                className="w-full px-3 py-2 text-sm bg-[#201d22] text-white border border-[#2e2a32] rounded-xl focus:border-[#830000] outline-none font-semibold"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-neutral-300 uppercase mb-1">
                Previous Reading (kWh)
              </label>
              <input
                type="number"
                value={prevReading}
                onChange={(e) => setPrevReading(Number(e.target.value))}
                className="w-full px-3 py-2 text-sm bg-[#201d22] text-white border border-[#2e2a32] rounded-xl focus:border-[#830000] outline-none font-semibold font-mono"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-neutral-300 uppercase mb-1">
                Current Reading (kWh)
              </label>
              <input
                type="number"
                value={currReading}
                onChange={(e) => setCurrReading(Number(e.target.value))}
                className="w-full px-3 py-2 text-sm bg-[#201d22] text-white border border-[#2e2a32] rounded-xl focus:border-[#830000] outline-none font-semibold font-mono"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-neutral-300 uppercase mb-1">
                Tariff Rate (₹/kWh)
              </label>
              <input
                type="number"
                step="0.1"
                value={ratePerUnit}
                onChange={(e) => setRatePerUnit(Number(e.target.value))}
                className="w-full px-3 py-2 text-sm bg-[#201d22] text-white border border-[#2e2a32] rounded-xl focus:border-[#830000] outline-none font-semibold"
                required
              />
            </div>

            <div className="col-span-2">
              <label className="block text-xs font-semibold text-neutral-300 uppercase mb-1">
                Security Deposit (₹)
              </label>
              <input
                type="number"
                value={deposit}
                onChange={(e) => setDeposit(Number(e.target.value))}
                className="w-full px-3 py-2 text-sm bg-[#201d22] text-white border border-[#2e2a32] rounded-xl focus:border-[#830000] outline-none"
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-neutral-300 uppercase mb-1">
              Unit Amenities
            </label>
            <input
              type="text"
              value={amenities}
              onChange={(e) => setAmenities(e.target.value)}
              placeholder="e.g. Attached Balcony, Geyser, Wardrobe"
              className="w-full px-3 py-2 text-sm bg-[#201d22] text-white border border-[#2e2a32] rounded-xl focus:border-[#830000] outline-none"
            />
          </div>

          <div className="flex items-center justify-end gap-3 pt-3 border-t border-[#28252a]">
            <button
              type="button"
              onClick={() => {
                setIsAddModalOpen(false);
                setEditingRoom(null);
              }}
              className="px-4 py-2 text-sm font-medium text-neutral-400 hover:text-white hover:bg-[#201d22] rounded-xl transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 text-sm font-semibold text-white bg-[#830000] hover:bg-[#9e0303] rounded-xl shadow-xs transition-colors"
            >
              {editingRoom ? 'Save Changes' : 'Add Unit'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Assign Room Modal */}
      {assigningRoom && (
        <AssignRoomModal
          isOpen={Boolean(assigningRoom)}
          onClose={() => setAssigningRoom(null)}
          room={assigningRoom}
        />
      )}

      {/* Delete Confirmation */}
      <ConfirmationModal
        isOpen={Boolean(deletingId)}
        onClose={() => setDeletingId(null)}
        onConfirm={() => {
          if (deletingId) deleteRoom(deletingId);
          setDeletingId(null);
        }}
        title="Remove Unit from Inventory?"
        message="This vacant room will be permanently removed from inventory records."
        confirmLabel="Yes, Remove"
        variant="danger"
      />
    </div>
  );
};

