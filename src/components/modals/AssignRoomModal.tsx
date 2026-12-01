import React, { useState, useEffect } from 'react';
import { useRentFlow } from '../../context/RentFlowContext';
import { Modal } from '../common/Modal';
import { Badge } from '../common/Badge';
import { DoorOpen, UserCheck, Building2, Zap, AlertCircle, CheckCircle2, ArrowRightLeft, UserX } from 'lucide-react';

interface AssignRoomModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialTenantId?: string | null;
  initialRoomId?: string | null;
  tenant?: any;
  room?: any;
}

export const AssignRoomModal: React.FC<AssignRoomModalProps> = ({
  isOpen,
  onClose,
  initialTenantId,
  initialRoomId,
}) => {
  const {
    tenants,
    rooms,
    buildings,
    assignTenantToRooms,
    unassignTenantFromRoom,
  } = useRentFlow();

  const [selectedTenantId, setSelectedTenantId] = useState<string>('');
  const [selectedRoomIds, setSelectedRoomIds] = useState<string[]>([]);

  useEffect(() => {
    if (initialTenantId) {
      setSelectedTenantId(initialTenantId);
      const assigned = rooms.filter((r) => r.currentTenantId === initialTenantId).map((r) => r.id);
      const t = tenants.find((item) => item.id === initialTenantId);
      setSelectedRoomIds(assigned.length > 0 ? assigned : t?.roomId ? [t.roomId] : []);
    } else if (initialRoomId) {
      const r = rooms.find((item) => item.id === initialRoomId);
      const tid = r?.currentTenantId || '';
      setSelectedTenantId(tid);
      if (tid) {
        const assigned = rooms.filter((rm) => rm.currentTenantId === tid).map((rm) => rm.id);
        setSelectedRoomIds(assigned.length > 0 ? assigned : [initialRoomId]);
      } else {
        setSelectedRoomIds([initialRoomId]);
      }
    } else {
      const firstTid = tenants[0]?.id || '';
      setSelectedTenantId(firstTid);
      const assigned = rooms.filter((r) => r.currentTenantId === firstTid).map((r) => r.id);
      setSelectedRoomIds(assigned);
    }
  }, [initialTenantId, initialRoomId, isOpen, tenants, rooms]);

  if (!isOpen) return null;

  const currentTenant = tenants.find((t) => t.id === selectedTenantId);
  const currentAssignedRooms = rooms.filter((r) => r.currentTenantId === selectedTenantId);
  const occupiedSelectedRooms = rooms.filter(
    (r) => selectedRoomIds.includes(r.id) && r.currentTenantId && r.currentTenantId !== selectedTenantId
  );

  const toggleRoomSelection = (roomId: string) => {
    setSelectedRoomIds((prev) =>
      prev.includes(roomId) ? prev.filter((id) => id !== roomId) : [...prev, roomId]
    );
  };

  const handleConfirmAssignment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTenantId || selectedRoomIds.length === 0) return;

    assignTenantToRooms(selectedTenantId, selectedRoomIds);
    onClose();
  };

  const handleUnassign = () => {
    if (!selectedTenantId) return;
    unassignTenantFromRoom(selectedTenantId);
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Assign Room / Unit Allocation"
      subtitle="Connect resident to specific room unit and synchronize meter tracking"
      maxWidth="lg"
    >
      <form onSubmit={handleConfirmAssignment} className="space-y-4">
        {/* Tenant Selection */}
        <div>
          <label className="block text-xs font-semibold text-neutral-300 uppercase tracking-wider mb-1.5 flex items-center gap-1.5">
            <UserCheck className="w-3.5 h-3.5 text-red-500" />
            <span>Select Resident / Tenant *</span>
          </label>
          <select
            value={selectedTenantId}
            onChange={(e) => {
              const newTid = e.target.value;
              setSelectedTenantId(newTid);
              const assigned = rooms.filter((r) => r.currentTenantId === newTid).map((r) => r.id);
              const foundTenant = tenants.find((t) => t.id === newTid);
              setSelectedRoomIds(assigned.length > 0 ? assigned : foundTenant?.roomId ? [foundTenant.roomId] : []);
            }}
            className="w-full bg-[#201d22] border border-[#2e2a31] text-white rounded-xl px-3.5 py-2.5 text-xs font-medium focus:outline-none focus:border-red-600 transition"
          >
            <option value="" disabled className="bg-[#1c1a1e] text-neutral-400">
              -- Choose Tenant --
            </option>
            {tenants.map((t) => {
              const r = rooms.find((room) => room.id === t.roomId);
              return (
                <option key={t.id} value={t.id} className="bg-[#1c1a1e] text-white">
                  {t.name} (ID: {t.accountNumber || t.id}) — {r ? `Unit ${r.number}` : 'Unassigned'}
                </option>
              );
            })}
          </select>
        </div>

        {/* Current Tenant Info Pill */}
        {currentTenant && (
          <div className="p-3 bg-[#1e1b21] rounded-xl border border-[#2b2730] text-xs flex items-center justify-between">
            <div>
              <span className="text-neutral-400">Current Status:</span>{' '}
              <span className="font-semibold text-white">{currentTenant.name}</span>
              <div className="text-[11px] text-neutral-500 mt-0.5">
                {currentAssignedRooms.length > 0
                  ? `Assigned to ${currentAssignedRooms.map((r) => `Unit ${r.number}`).join(', ')}`
                  : 'Currently has NO unit assigned'}
              </div>
            </div>
            {currentTenant.roomId && (
              <button
                type="button"
                onClick={handleUnassign}
                className="px-2.5 py-1 text-[11px] font-medium text-rose-400 hover:text-rose-300 bg-rose-950/40 hover:bg-rose-900/50 border border-rose-800/40 rounded-lg flex items-center gap-1 transition"
                title="Unassign current unit from tenant"
              >
                <UserX className="w-3 h-3" />
                <span>Unassign Unit</span>
              </button>
            )}
          </div>
        )}

        {/* Target Room / Unit Selection */}
        <div>
          <label className="block text-xs font-semibold text-neutral-300 uppercase tracking-wider mb-1.5 flex items-center justify-between">
            <span className="flex items-center gap-1.5">
              <DoorOpen className="w-3.5 h-3.5 text-red-500" />
              <span>Target Room / Unit (Select 1 or many) *</span>
            </span>
            <span className="text-[11px] text-neutral-400 normal-case font-normal">
              {selectedRoomIds.length} selected
            </span>
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-56 overflow-y-auto p-1 border border-[#2e2a31] rounded-xl bg-[#141216]">
            {rooms.map((r) => {
              const isSelected = selectedRoomIds.includes(r.id);
              const isVacant = r.status === 'vacant';
              const occupant = tenants.find((t) => t.id === r.currentTenantId);

              return (
                <div
                  key={r.id}
                  onClick={() => toggleRoomSelection(r.id)}
                  className={`p-2.5 rounded-lg border text-xs cursor-pointer transition flex flex-col justify-between ${
                    isSelected
                      ? 'bg-red-950/30 border-red-600 text-white shadow-xs ring-1 ring-red-500/50'
                      : 'bg-[#1c1a1e] border-[#29252c] text-neutral-300 hover:border-neutral-600 hover:bg-[#232026]'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-bold text-sm text-white flex items-center gap-1.5">
                      <span className="w-6 h-6 rounded bg-neutral-800 flex items-center justify-center text-xs text-red-400 font-mono">
                        {r.number}
                      </span>
                      <span>Unit {r.number}</span>
                    </span>
                    <span
                      className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${
                        isVacant
                          ? 'bg-emerald-950/60 text-emerald-300 border border-emerald-800/60'
                          : 'bg-amber-950/60 text-amber-300 border border-amber-800/60'
                      }`}
                    >
                      {isVacant ? 'Vacant' : occupant?.name || 'Occupied'}
                    </span>
                  </div>

                  <div className="text-[11px] text-neutral-400 flex items-center justify-between mt-1">
                    <span>Rent: ₹{r.rent.toLocaleString('en-IN')}/mo</span>
                    <span>Floor {r.floor}</span>
                  </div>

                  <div className="text-[10px] text-neutral-500 font-mono mt-1 flex items-center gap-1">
                    <Zap className="w-2.5 h-2.5 text-amber-500" />
                    <span>Meter: {r.meterNumber || 'Sub-metered'}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Warning if reassigning occupied room(s) */}
        {occupiedSelectedRooms.length > 0 && (
          <div className="p-3 bg-amber-950/40 rounded-xl border border-amber-800/40 text-xs text-amber-300 flex items-start gap-2">
            <AlertCircle className="w-4 h-4 text-amber-400 flex-shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold">Notice: Selected unit(s) currently occupied</p>
              <p className="text-[11px] text-amber-400/90 mt-0.5">
                {occupiedSelectedRooms.map((r) => `Unit ${r.number}`).join(', ')} will be transferred to {currentTenant?.name}.
              </p>
            </div>
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex items-center justify-end gap-3 pt-4 border-t border-[#28252a] mt-4">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-xs font-semibold text-neutral-400 hover:text-white hover:bg-[#252227] rounded-xl transition"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={!selectedTenantId || selectedRoomIds.length === 0}
            className="px-5 py-2 text-xs font-semibold text-white bg-[#830000] hover:bg-[#9e0303] disabled:opacity-50 disabled:cursor-not-allowed rounded-xl flex items-center gap-2 shadow-xs transition"
          >
            <ArrowRightLeft className="w-3.5 h-3.5" />
            <span>Confirm Unit Allocation ({selectedRoomIds.length})</span>
          </button>
        </div>
      </form>
    </Modal>
  );
};

