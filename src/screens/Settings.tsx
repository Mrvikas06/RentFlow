import React, { useState, useEffect } from 'react';
import { useRentFlow } from '../context/RentFlowContext';
import {
  Settings as SettingsIcon,
  User,
  Shield,
  RotateCcw,
  Download,
  Database,
  Building,
  Bell,
  CheckCircle,
  ShieldCheck,
} from 'lucide-react';

export const Settings: React.FC = () => {
  const {
    resetToDemoData,
    wipeAllData,
    restoreOfficial2026Ledger,
    showToast,
    buildings,
    rooms,
    tenants,
    payments,
    invoices,
    owners,
    userSettings,
    updateUserSettings,
  } = useRentFlow();

  const [adminName, setAdminName] = useState(userSettings.adminName);
  const [adminEmail, setAdminEmail] = useState(userSettings.adminEmail);
  const [adminPhone, setAdminPhone] = useState(userSettings.adminPhone);
  const [orgName, setOrgName] = useState(userSettings.orgName);
  const [currency, setCurrency] = useState(userSettings.currency);
  const [billingCycleDay, setBillingCycleDay] = useState(userSettings.billingCycleDay);
  const [dueGraceDays, setDueGraceDays] = useState(userSettings.dueGraceDays);

  // Sync internal inputs when userSettings updates
  useEffect(() => {
    setAdminName(userSettings.adminName);
    setAdminEmail(userSettings.adminEmail);
    setAdminPhone(userSettings.adminPhone);
    setOrgName(userSettings.orgName);
    setCurrency(userSettings.currency);
    setBillingCycleDay(userSettings.billingCycleDay);
    setDueGraceDays(userSettings.dueGraceDays);
  }, [userSettings]);

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    updateUserSettings({
      adminName,
      adminEmail,
      adminPhone,
      orgName,
      currency,
      billingCycleDay: Number(billingCycleDay),
      dueGraceDays: Number(dueGraceDays),
    });
  };

  const handleDownloadBackup = () => {
    const backupData = {
      timestamp: new Date().toISOString(),
      version: '1.0.0',
      owners,
      buildings,
      rooms,
      tenants,
      invoices,
      payments,
    };

    const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(backupData, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', dataStr);
    downloadAnchor.setAttribute('download', `rentflow_full_backup_${Date.now()}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    document.body.removeChild(downloadAnchor);

    showToast('Complete JSON database backup generated & downloaded', 'success');
  };

  return (
    <div className="space-y-6 max-w-4xl">
      {/* Header */}
      <div>
        <h2 className="text-xl font-bold text-white tracking-tight">
          System & Account Settings
        </h2>
        <p className="text-xs text-neutral-400 mt-0.5">
          Configure organization profile, financial parameters, and manage local database storage
        </p>
      </div>

      {/* Admin Profile Card */}
      <div className="bg-[#18161a] rounded-2xl border border-[#28252a] shadow-xs p-6">
        <div className="flex items-center gap-2.5 pb-4 border-b border-[#28252a] mb-5">
          <User className="w-5 h-5 text-red-400" />
          <div>
            <h3 className="text-sm font-bold text-white">Administrator Profile</h3>
            <p className="text-xs text-neutral-400">Master account credentials and organization branding</p>
          </div>
        </div>

        <form onSubmit={handleSaveProfile} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-neutral-300 uppercase mb-1">
                Full Legal Name
              </label>
              <input
                type="text"
                value={adminName}
                onChange={(e) => setAdminName(e.target.value)}
                className="w-full px-3 py-2 text-sm bg-[#201d22] border border-[#2e2a32] text-white rounded-xl focus:border-[#830000] outline-none"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-neutral-300 uppercase mb-1">
                Primary Email
              </label>
              <input
                type="email"
                value={adminEmail}
                onChange={(e) => setAdminEmail(e.target.value)}
                className="w-full px-3 py-2 text-sm bg-[#201d22] border border-[#2e2a32] text-white rounded-xl focus:border-[#830000] outline-none"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-neutral-300 uppercase mb-1">
                Phone Number
              </label>
              <input
                type="text"
                value={adminPhone}
                onChange={(e) => setAdminPhone(e.target.value)}
                className="w-full px-3 py-2 text-sm bg-[#201d22] border border-[#2e2a32] text-white rounded-xl focus:border-[#830000] outline-none"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-neutral-300 uppercase mb-1">
                Organization / Entity Name
              </label>
              <input
                type="text"
                value={orgName}
                onChange={(e) => setOrgName(e.target.value)}
                className="w-full px-3 py-2 text-sm bg-[#201d22] border border-[#2e2a32] text-white rounded-xl focus:border-[#830000] outline-none"
                required
              />
            </div>
          </div>

          <div className="flex justify-end pt-2">
            <button
              type="submit"
              className="px-5 py-2 text-sm font-semibold text-white bg-[#830000] hover:bg-[#9e0303] rounded-xl shadow-xs transition-colors"
            >
              Save Profile Changes
            </button>
          </div>
        </form>
      </div>

      {/* Financial Parameters */}
      <div className="bg-[#18161a] rounded-2xl border border-[#28252a] shadow-xs p-6">
        <div className="flex items-center gap-2.5 pb-4 border-b border-[#28252a] mb-5">
          <Building className="w-5 h-5 text-neutral-400" />
          <div>
            <h3 className="text-sm font-bold text-white">Billing Cycle Parameters</h3>
            <p className="text-xs text-neutral-400">Default schedule for monthly invoice generation</p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
          <div className="p-4 bg-[#201d22] rounded-xl border border-[#2e2a32]">
            <span className="font-semibold text-neutral-400 uppercase block mb-1">
              Billing Invoice Day
            </span>
            <div className="text-base font-bold text-white">{billingCycleDay}st of Every Month</div>
            <p className="text-[11px] text-neutral-500 mt-1">Automatic cycle generation</p>
          </div>

          <div className="p-4 bg-[#201d22] rounded-xl border border-[#2e2a32]">
            <span className="font-semibold text-neutral-400 uppercase block mb-1">
              Grace Due Period
            </span>
            <div className="text-base font-bold text-white">{dueGraceDays} Days (Due on {dueGraceDays}th)</div>
            <p className="text-[11px] text-neutral-500 mt-1">Before marked overdue</p>
          </div>

          <div className="p-4 bg-[#201d22] rounded-xl border border-[#2e2a32]">
            <span className="font-semibold text-neutral-400 uppercase block mb-1">
              Operational Currency
            </span>
            <div className="text-base font-bold text-white">{currency}</div>
            <p className="text-[11px] text-neutral-500 mt-1">Lakhs / Thousands formatting</p>
          </div>
        </div>
      </div>

      {/* Data Management & Prototype Reset */}
      <div className="bg-[#18161a] rounded-2xl border border-[#28252a] shadow-xs p-6">
        <div className="flex items-center gap-2.5 pb-4 border-b border-[#28252a] mb-4">
          <Database className="w-5 h-5 text-emerald-400" />
          <div>
            <h3 className="text-sm font-bold text-white">Local PC Database Security</h3>
            <p className="text-xs text-neutral-400">100% On-Device Offline Storage • Zero Cloud Transmission</p>
          </div>
        </div>

        <div className="bg-emerald-950/40 border border-emerald-800/40 rounded-xl p-4 mb-5 text-xs text-emerald-300 space-y-1">
          <div className="font-bold flex items-center gap-1.5 text-emerald-400">
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            <span>Secure On-Device Storage Active</span>
          </div>
          <p className="text-neutral-300">
            Your data is saved directly on your local computer's physical drive inside <code className="bg-[#201d22] border border-emerald-800/40 px-1 py-0.5 rounded text-emerald-300 font-mono text-[11px]">%APPDATA%\RentFlow\rentflow_enterprise_db.json</code>. No data is ever uploaded to any third-party server or cloud provider.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            onClick={() => {
              if (window.confirm('⚠️ ARE YOU SURE YOU WANT TO WIPE ALL LOCAL DATA?\n\nThis will completely clear all rooms, tenants, electricity meter logs, and invoices from your PC disk. Your settings will be retained, but all tenant and financial records will be wiped to 0.')) {
                wipeAllData();
              }
            }}
            className="flex items-center gap-2 bg-rose-950/40 hover:bg-rose-950/70 text-rose-300 border border-rose-800/50 px-4 py-2.5 rounded-xl text-xs font-semibold transition-colors"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Wipe / Clear Local Database (0 Data)</span>
          </button>

          <button
            onClick={handleDownloadBackup}
            className="flex items-center gap-2 bg-[#252228] hover:bg-[#2d2930] text-white border border-[#38343c] px-4 py-2.5 rounded-xl text-xs font-semibold shadow-xs transition-colors"
          >
            <Download className="w-4 h-4 text-red-400" />
            <span>Export Database Backup (.JSON)</span>
          </button>
        </div>
      </div>
    </div>
  );
};

