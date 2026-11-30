import React, { useState } from 'react';
import { useRentFlow } from '../context/RentFlowContext';
import {
  Zap,
  Gauge,
  PlusCircle,
  Settings2,
  Calendar,
  Building2,
  DoorOpen,
  ArrowUpRight,
  TrendingDown,
  Info,
  Edit3,
} from 'lucide-react';
import { Modal } from '../components/common/Modal';

export const FixedElectricityCharges: React.FC = () => {
  const {
    filteredRooms,
    buildings,
    tenants,
    selectedBuildingId,
    recordMeterReading,
    updateBuildingDefaultRate,
    updateRoomTariffRate,
  } = useRentFlow();

  const [filterQuery, setFilterQuery] = useState('');
  const [selectedRoomForReading, setSelectedRoomForReading] = useState<any>(null);
  const [newReading, setNewReading] = useState<number>(0);
  const [readingTariffRate, setReadingTariffRate] = useState<number>(9.5);

  // Global / Building-level Tariff Modal
  const [isTariffModalOpen, setIsTariffModalOpen] = useState(false);
  const [targetBuildingId, setTargetBuildingId] = useState<string>('all');
  const [newTariffRate, setNewTariffRate] = useState<number>(9.5);

  // Individual Room Tariff Modal
  const [selectedRoomForTariff, setSelectedRoomForTariff] = useState<any>(null);
  const [individualTariffRate, setIndividualTariffRate] = useState<number>(9.5);

  const filtered = filteredRooms.filter((r) => {
    const t = tenants.find((tenant) => tenant.id === r.currentTenantId);
    return (
      r.number.toLowerCase().includes(filterQuery.toLowerCase()) ||
      (t && t.name.toLowerCase().includes(filterQuery.toLowerCase()))
    );
  });

  const totalUnits = filteredRooms.reduce((acc, r) => acc + (r.unitsConsumed || 0), 0);
  const totalElecBill = filteredRooms.reduce((acc, r) => acc + (r.elecBill || 0), 0);
  const avgRate =
    filteredRooms.length > 0
      ? (
          filteredRooms.reduce((acc, r) => acc + r.ratePerUnit, 0) /
          filteredRooms.length
        ).toFixed(2)
      : '0.00';

  const handleOpenReadingModal = (room: any) => {
    setSelectedRoomForReading(room);
    setNewReading(room.currReading + 20); // prefill with sensible advance
    setReadingTariffRate(room.ratePerUnit || 9.5);
  };

  const handleSaveReading = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedRoomForReading) return;

    if (newReading < selectedRoomForReading.currReading) {
      alert('New reading cannot be lower than the current meter reading!');
      return;
    }

    recordMeterReading(
      selectedRoomForReading.id,
      selectedRoomForReading.currReading,
      newReading,
      readingTariffRate
    );
    setSelectedRoomForReading(null);
  };

  const handleOpenTariffModal = () => {
    const initialTarget =
      selectedBuildingId && selectedBuildingId !== 'all' ? selectedBuildingId : 'all';
    setTargetBuildingId(initialTarget);

    if (initialTarget === 'all') {
      const defaultRate = buildings.length > 0 ? buildings[0].defaultRatePerUnit : 9.5;
      setNewTariffRate(defaultRate);
    } else {
      const b = buildings.find((x) => x.id === initialTarget);
      setNewTariffRate(b ? b.defaultRatePerUnit : 9.5);
    }
    setIsTariffModalOpen(true);
  };

  const handleBuildingSelectChange = (val: string) => {
    setTargetBuildingId(val);
    if (val === 'all') {
      if (buildings.length > 0) setNewTariffRate(buildings[0].defaultRatePerUnit);
    } else {
      const b = buildings.find((x) => x.id === val);
      if (b) setNewTariffRate(b.defaultRatePerUnit);
    }
  };

  const handleSaveTariff = (e: React.FormEvent) => {
    e.preventDefault();
    if (newTariffRate <= 0) return;
    updateBuildingDefaultRate(targetBuildingId, newTariffRate);
    setIsTariffModalOpen(false);
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-gradient-to-r from-red-950 via-zinc-900 to-black p-6 rounded-2xl border border-red-900/40 text-white shadow-xl">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-red-600/30 text-red-300 border border-red-500/30">
              Meter-Based Billing Engine
            </span>
            <span className="text-zinc-400 text-xs">
              Formula: (New Reading - Old Reading) × Rate/Unit
            </span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight">Electricity Meter Management</h1>
          <p className="text-zinc-300 text-sm max-w-2xl">
            Log monthly sub-meter energy units (kWh). Real-time computation ensures fair, consumption-based billing added to the tenant's monthly rent voucher.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={handleOpenTariffModal}
            className="flex items-center gap-2 px-4 py-2.5 bg-zinc-800 hover:bg-zinc-700 text-zinc-100 rounded-xl text-sm font-medium border border-zinc-700 transition"
          >
            <Settings2 className="w-4 h-4 text-red-400" />
            Configure Tariff
          </button>
        </div>
      </div>

      {/* Summary KPI Strip */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <div className="bg-[#18161a] p-5 rounded-2xl border border-[#28252a] shadow-sm flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-neutral-400">
              Total Units Consumed
            </p>
            <h3 className="text-2xl font-black text-white mt-1">
              {totalUnits.toLocaleString('en-IN')} <span className="text-sm font-semibold text-neutral-400">kWh</span>
            </h3>
            <p className="text-xs text-emerald-400 font-medium mt-1 flex items-center gap-1">
              <ArrowUpRight className="w-3.5 h-3.5" /> Computed across {filteredRooms.length} rooms
            </p>
          </div>
          <div className="w-12 h-12 rounded-xl bg-amber-950/60 border border-amber-800/40 flex items-center justify-center text-amber-400">
            <Gauge className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-[#18161a] p-5 rounded-2xl border border-[#28252a] shadow-sm flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-neutral-400">
              Total Electricity Billed
            </p>
            <h3 className="text-2xl font-black text-red-400 mt-1">
              ₹{totalElecBill.toLocaleString('en-IN')}
            </h3>
            <p className="text-xs text-neutral-400 font-medium mt-1">
              Average tariff: ₹{avgRate} per unit
            </p>
          </div>
          <div className="w-12 h-12 rounded-xl bg-red-950/60 border border-red-800/40 flex items-center justify-center text-red-400">
            <Zap className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-[#18161a] p-5 rounded-2xl border border-[#28252a] shadow-sm flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-neutral-400">
              Billing Model
            </p>
            <h3 className="text-lg font-bold text-white mt-1">Difference × Unit Rate</h3>
            <p className="text-xs text-neutral-400 font-medium mt-1">
              Automatic zero meter drift verification
            </p>
          </div>
          <div className="w-12 h-12 rounded-xl bg-[#201d22] border border-[#2e2a32] flex items-center justify-center text-neutral-300">
            <Calendar className="w-6 h-6" />
          </div>
        </div>
      </div>

      {/* Main Table Card */}
      <div className="bg-[#18161a] rounded-2xl border border-[#28252a] shadow-sm overflow-hidden">
        <div className="p-5 border-b border-[#28252a] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-base font-bold text-white">Room Sub-Meter Directory</h2>
            <p className="text-xs text-neutral-400 mt-0.5">
              Review current and previous readings, difference units and generated charges.
            </p>
          </div>
          <div className="w-full sm:w-72">
            <input
              type="text"
              placeholder="Search room # or tenant name..."
              value={filterQuery}
              onChange={(e) => setFilterQuery(e.target.value)}
              className="w-full px-3.5 py-2 text-sm bg-[#201d22] text-neutral-100 placeholder-neutral-500 border border-[#2e2a32] rounded-xl focus:outline-none focus:border-[#830000] transition"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm border-collapse">
            <thead>
              <tr className="bg-[#1e1b20] border-b border-[#28252a] text-xs font-semibold uppercase tracking-wider text-neutral-400">
                <th className="py-3 px-4">Room & Building</th>
                <th className="py-3 px-4">Occupant</th>
                <th className="py-3 px-4 text-right">Previous (kWh)</th>
                <th className="py-3 px-4 text-right">Current (kWh)</th>
                <th className="py-3 px-4 text-right">Difference (Units)</th>
                <th className="py-3 px-4 text-right">Rate / Unit</th>
                <th className="py-3 px-4 text-right">Electricity Total</th>
                <th className="py-3 px-4 text-center">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#28252a]">
              {filtered.map((room) => {
                const tenant = tenants.find((t) => t.id === room.currentTenantId);
                const building = buildings.find((b) => b.id === room.buildingId);
                const units = room.unitsConsumed;

                return (
                  <tr key={room.id} className="hover:bg-[#201d22] transition group">
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-lg bg-red-950/60 text-red-400 font-bold text-xs flex items-center justify-center border border-red-800/40 font-mono">
                          {room.number}
                        </div>
                        <div>
                          <p className="font-semibold text-white">{room.type}</p>
                          <p className="text-[11px] text-neutral-400 font-mono">
                            {room.meterNumber ? `Meter #${room.meterNumber}` : building?.name}
                          </p>
                        </div>
                      </div>
                    </td>

                    <td className="py-3 px-4">
                      {tenant ? (
                        <div>
                          <p className="font-medium text-white">{tenant.name}</p>
                          <p className="text-xs text-neutral-400">{tenant.id}</p>
                        </div>
                      ) : (
                        <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-[#201d22] border border-[#2e2a32] text-neutral-400">
                          Vacant Room
                        </span>
                      )}
                    </td>

                    <td className="py-3 px-4 text-right font-mono text-neutral-400 font-medium">
                      {room.prevReading}
                    </td>

                    <td className="py-3 px-4 text-right font-mono text-white font-bold">
                      {room.currReading}
                    </td>

                    <td className="py-3 px-4 text-right">
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-950/60 text-amber-300 border border-amber-800/40">
                        {units} kWh
                      </span>
                    </td>

                    <td className="py-3 px-4 text-right">
                      <button
                        onClick={() => {
                          setSelectedRoomForTariff(room);
                          setIndividualTariffRate(room.ratePerUnit);
                        }}
                        className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold text-neutral-200 hover:text-white bg-[#201d22] hover:bg-[#830000] border border-[#2e2a32] transition-all group"
                        title="Click to edit tariff specifically for this unit"
                      >
                        <span>₹{room.ratePerUnit.toFixed(2)}</span>
                        <Edit3 className="w-3 h-3 text-neutral-400 group-hover:text-white" />
                      </button>
                    </td>

                    <td className="py-3 px-4 text-right font-bold text-red-400 font-mono">
                      ₹{room.elecBill.toLocaleString('en-IN')}
                    </td>

                    <td className="py-3 px-4 text-center">
                      <button
                        onClick={() => handleOpenReadingModal(room)}
                        className="px-3 py-1.5 bg-[#830000] hover:bg-[#9e0303] text-white rounded-lg text-xs font-medium transition shadow-sm"
                      >
                        Enter Reading
                      </button>
                    </td>
                  </tr>
                );
              })}

              {filtered.length === 0 && (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-neutral-500 text-sm">
                    No rooms found matching the criteria.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Enter New Reading Modal */}
      {selectedRoomForReading && (
        <Modal
          isOpen={true}
          onClose={() => setSelectedRoomForReading(null)}
          title={`Log Meter Reading - Room ${selectedRoomForReading.number}`}
        >
          <form onSubmit={handleSaveReading} className="space-y-4">
            <div className="bg-[#201d22] p-4 rounded-xl border border-[#2e2a32] space-y-2">
              <div className="flex justify-between text-xs text-neutral-400">
                <span>Room Type & Building:</span>
                <span className="font-semibold text-white">
                  {selectedRoomForReading.type} ({buildings.find((b) => b.id === selectedRoomForReading.buildingId)?.name})
                </span>
              </div>
              <div className="flex justify-between text-xs text-neutral-400">
                <span>Previous Meter Reading:</span>
                <span className="font-mono font-bold text-white">
                  {selectedRoomForReading.currReading} kWh
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-neutral-300 uppercase tracking-wider mb-1.5">
                  New Meter Reading (kWh)
                </label>
                <input
                  type="number"
                  step="1"
                  min={selectedRoomForReading.currReading}
                  value={newReading}
                  onChange={(e) => setNewReading(Number(e.target.value))}
                  className="w-full px-4 py-2.5 bg-[#201d22] border border-[#2e2a32] rounded-xl font-mono text-base font-bold text-white focus:outline-none focus:border-[#830000]"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-neutral-300 uppercase tracking-wider mb-1.5">
                  Tariff Rate (₹/kWh)
                </label>
                <input
                  type="number"
                  step="0.1"
                  min="1"
                  value={readingTariffRate}
                  onChange={(e) => setReadingTariffRate(Number(e.target.value))}
                  className="w-full px-4 py-2.5 bg-[#201d22] border border-[#2e2a32] rounded-xl font-mono text-base font-bold text-white focus:outline-none focus:border-[#830000]"
                  required
                />
              </div>
            </div>
            <p className="text-xs text-neutral-400">
              Must be &ge; {selectedRoomForReading.currReading} kWh. You can also adjust the tariff rate for this cycle.
            </p>

            {/* Live Calculation Preview */}
            {newReading >= selectedRoomForReading.currReading && (
              <div className="p-4 bg-red-950/40 border border-red-800/40 rounded-xl space-y-2">
                <div className="flex justify-between text-xs text-red-300">
                  <span>Units Consumed:</span>
                  <span className="font-bold">
                    {newReading - selectedRoomForReading.currReading} kWh
                  </span>
                </div>
                <div className="flex justify-between text-xs text-red-300">
                  <span>Applied Tariff:</span>
                  <span className="font-semibold">
                    ₹{readingTariffRate.toFixed(2)} / kWh
                  </span>
                </div>
                <div className="flex justify-between text-sm font-bold text-white pt-1 border-t border-red-800/40">
                  <span>Calculated Electricity Due:</span>
                  <span className="font-mono text-emerald-400">
                    ₹{Math.round((newReading - selectedRoomForReading.currReading) * readingTariffRate).toLocaleString('en-IN')}
                  </span>
                </div>
              </div>
            )}

            <div className="flex justify-end gap-3 pt-3 border-t border-[#28252a]">
              <button
                type="button"
                onClick={() => setSelectedRoomForReading(null)}
                className="px-4 py-2 text-sm font-medium text-neutral-400 hover:text-white"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2.5 bg-[#830000] hover:bg-[#9e0303] text-white font-medium text-sm rounded-xl transition shadow-sm"
              >
                Apply & Update Invoice
              </button>
            </div>
          </form>
        </Modal>
      )}

      {/* Configure Property / Global Tariff Modal */}
      {isTariffModalOpen && (
        <Modal
          isOpen={true}
          onClose={() => setIsTariffModalOpen(false)}
          title="Configure Electricity Tariff Rate"
        >
          <form onSubmit={handleSaveTariff} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-neutral-300 uppercase tracking-wider mb-1.5">
                Apply Tariff Rate To
              </label>
              <select
                value={targetBuildingId}
                onChange={(e) => handleBuildingSelectChange(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-[#201d22] border border-[#2e2a32] rounded-xl text-sm font-medium text-white focus:outline-none focus:border-[#830000]"
              >
                <option value="all" className="bg-[#18161a] text-white">⚡ All Properties (Global Portfolio Update)</option>
                {buildings.map((b) => (
                  <option key={b.id} value={b.id} className="bg-[#18161a] text-white">
                    🏢 {b.name} (Current: ₹{b.defaultRatePerUnit}/kWh)
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-neutral-300 uppercase tracking-wider mb-1.5">
                New Rate per Unit (₹/kWh)
              </label>
              <input
                type="number"
                step="0.1"
                min="1"
                value={newTariffRate}
                onChange={(e) => setNewTariffRate(Number(e.target.value))}
                className="w-full px-4 py-2.5 bg-[#201d22] border border-[#2e2a32] rounded-xl text-sm font-bold text-white focus:outline-none focus:border-[#830000]"
                required
              />
              <p className="text-xs text-neutral-400 mt-1.5">
                {targetBuildingId === 'all'
                  ? 'This will immediately update the electricity rate for all buildings, recalculating room consumption & monthly invoices.'
                  : 'This will immediately update the tariff for all units in this building and recalculate their monthly invoices.'}
              </p>
            </div>

            <div className="flex justify-end gap-3 pt-3 border-t border-[#28252a]">
              <button
                type="button"
                onClick={() => setIsTariffModalOpen(false)}
                className="px-4 py-2 text-sm font-medium text-neutral-400 hover:text-white"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2.5 bg-[#830000] hover:bg-[#9e0303] text-white font-medium text-sm rounded-xl transition shadow-sm"
              >
                Update Tariff
              </button>
            </div>
          </form>
        </Modal>
      )}

      {/* Individual Room Tariff Modal */}
      {selectedRoomForTariff && (
        <Modal
          isOpen={true}
          onClose={() => setSelectedRoomForTariff(null)}
          title={`Set Unit Tariff - Room ${selectedRoomForTariff.number}`}
        >
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (individualTariffRate <= 0) return;
              updateRoomTariffRate(selectedRoomForTariff.id, individualTariffRate);
              setSelectedRoomForTariff(null);
            }}
            className="space-y-4"
          >
            <div>
              <p className="text-xs text-neutral-300 mb-3 bg-[#201d22] p-3 rounded-xl border border-[#2e2a32]">
                Update electricity tariff specifically for <strong>Unit {selectedRoomForTariff.number}</strong>. This recalculates the unit's electricity bill and synchronizes with its current invoice.
              </p>
              <label className="block text-xs font-semibold text-neutral-300 uppercase tracking-wider mb-1.5">
                New Rate per Unit (₹/kWh)
              </label>
              <input
                type="number"
                step="0.1"
                min="1"
                value={individualTariffRate}
                onChange={(e) => setIndividualTariffRate(Number(e.target.value))}
                className="w-full px-4 py-2.5 bg-[#201d22] border border-[#2e2a32] rounded-xl text-base font-bold text-white focus:outline-none focus:border-[#830000]"
                required
              />
            </div>

            <div className="flex justify-end gap-3 pt-3 border-t border-[#28252a]">
              <button
                type="button"
                onClick={() => setSelectedRoomForTariff(null)}
                className="px-4 py-2 text-sm font-medium text-neutral-400 hover:text-white"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2.5 bg-[#830000] hover:bg-[#9e0303] text-white font-medium text-sm rounded-xl transition shadow-sm"
              >
                Apply Tariff
              </button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
};
