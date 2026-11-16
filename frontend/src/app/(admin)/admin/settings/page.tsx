'use client';

import React, { useState } from 'react';

export default function AdminSettingsPage() {
  const [settings, setSettings] = useState({
    institutionName: 'ResourceHub Campus Facilities',
    supportEmail: 'facilities-support@university.edu',
    operatingHoursStart: '08:00',
    operatingHoursEnd: '20:00',
    advanceBookingLimitDays: 14,
    defaultMaxHoursPerSession: 4,
    autoApproveRooms: true,
    autoApproveHardware: false,
    sendSmsAlerts: true,
    overdueFinePerDay: 15,
  });

  const [saved, setSaved] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">System & Governance Settings</h1>
        <p className="text-sm text-slate-500 mt-1">
          Configure campus operating windows, default reservation policies, and approval rules.
        </p>
      </div>

      {saved && (
        <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs rounded-xl font-medium">
          ✓ System configurations saved successfully.
        </div>
      )}

      <form onSubmit={handleSubmit} className="bg-white p-6 sm:p-8 rounded-2xl border border-slate-200 shadow-sm space-y-6">
        <h2 className="text-base font-bold text-slate-900 border-b border-slate-100 pb-3">
          Institutional Identity & Support
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Institution / Hub Name</label>
            <input
              type="text"
              value={settings.institutionName}
              onChange={(e) => setSettings({ ...settings, institutionName: e.target.value })}
              className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Desk Support Email</label>
            <input
              type="email"
              value={settings.supportEmail}
              onChange={(e) => setSettings({ ...settings, supportEmail: e.target.value })}
              className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>

        <h2 className="text-base font-bold text-slate-900 border-b border-slate-100 pt-3 pb-3">
          Daily Operating Schedule
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Open Doors Time</label>
            <input
              type="time"
              value={settings.operatingHoursStart}
              onChange={(e) => setSettings({ ...settings, operatingHoursStart: e.target.value })}
              className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Closing & Lockout Time</label>
            <input
              type="time"
              value={settings.operatingHoursEnd}
              onChange={(e) => setSettings({ ...settings, operatingHoursEnd: e.target.value })}
              className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>

        <h2 className="text-base font-bold text-slate-900 border-b border-slate-100 pt-3 pb-3">
          Booking Thresholds & Policies
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Advance Window (Max Days in Advance)
            </label>
            <input
              type="number"
              min={1}
              max={60}
              value={settings.advanceBookingLimitDays}
              onChange={(e) => setSettings({ ...settings, advanceBookingLimitDays: Number(e.target.value) })}
              className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Max Session Length (Hours)
            </label>
            <input
              type="number"
              min={1}
              max={12}
              value={settings.defaultMaxHoursPerSession}
              onChange={(e) => setSettings({ ...settings, defaultMaxHoursPerSession: Number(e.target.value) })}
              className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>

        <h2 className="text-base font-bold text-slate-900 border-b border-slate-100 pt-3 pb-3">
          Automatic Approvals
        </h2>

        <div className="space-y-3">
          <label className="flex items-center gap-3 text-sm text-slate-700 cursor-pointer">
            <input
              type="checkbox"
              checked={settings.autoApproveRooms}
              onChange={(e) => setSettings({ ...settings, autoApproveRooms: e.target.checked })}
              className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
            />
            <span>Auto-approve Meeting & Seminar room reservations if slot is vacant</span>
          </label>

          <label className="flex items-center gap-3 text-sm text-slate-700 cursor-pointer">
            <input
              type="checkbox"
              checked={settings.autoApproveHardware}
              onChange={(e) => setSettings({ ...settings, autoApproveHardware: e.target.checked })}
              className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
            />
            <span>Auto-approve High-Value equipment (Cameras, Workstations, 3D Printers)</span>
          </label>

          <label className="flex items-center gap-3 text-sm text-slate-700 cursor-pointer">
            <input
              type="checkbox"
              checked={settings.sendSmsAlerts}
              onChange={(e) => setSettings({ ...settings, sendSmsAlerts: e.target.checked })}
              className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
            />
            <span>Dispatch SMS warning alerts when return is overdue by &gt; 1 hour</span>
          </label>
        </div>

        <div className="pt-4 border-t border-slate-100 flex justify-end">
          <button
            type="submit"
            className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-medium shadow-sm transition cursor-pointer"
          >
            Save All Policies
          </button>
        </div>
      </form>
    </div>
  );
}

