'use client';

import React, { useState } from 'react';

export default function ProfilePage() {
  const [profile, setProfile] = useState({
    name: 'John Doe',
    email: 'john.doe@university.edu',
    studentId: 'STU-2024-8842',
    department: 'School of Computer Science & Engineering',
    phone: '+1 (555) 392-4819',
    notificationsEmail: true,
    notificationsReminders: true,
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
        <h1 className="text-2xl font-bold text-slate-900">User Profile & Account</h1>
        <p className="text-sm text-slate-500 mt-1">
          Manage your personal details, affiliated department, and notification settings.
        </p>
      </div>

      {saved && (
        <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs rounded-lg font-medium">
          ✓ Profile settings updated successfully.
        </div>
      )}

      {/* Quota Card */}
      <div className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-2xl p-6 shadow-sm">
        <h2 className="text-sm font-semibold uppercase tracking-wider text-blue-100">
          Weekly Booking Allowance
        </h2>
        <div className="mt-3 flex items-baseline justify-between">
          <p className="text-3xl font-extrabold">16 / 20 hrs</p>
          <span className="text-xs bg-white/20 px-2.5 py-1 rounded-full text-white font-medium">
            4 hrs remaining
          </span>
        </div>
        <div className="w-full bg-white/20 rounded-full h-2 mt-3 overflow-hidden">
          <div className="bg-white h-2 rounded-full w-4/5" />
        </div>
        <p className="text-xs text-blue-100 mt-2">
          Allowance resets every Monday at 00:00 AM.
        </p>
      </div>

      {/* Details Form */}
      <form onSubmit={handleSubmit} className="bg-white p-6 sm:p-8 rounded-2xl border border-slate-200 shadow-sm space-y-5">
        <h3 className="text-base font-semibold text-slate-900 border-b border-slate-100 pb-3">
          Personal Details
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Full Name</label>
            <input
              type="text"
              value={profile.name}
              onChange={(e) => setProfile({ ...profile, name: e.target.value })}
              className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Institutional ID</label>
            <input
              type="text"
              disabled
              value={profile.studentId}
              className="w-full px-3.5 py-2.5 text-sm border border-slate-200 bg-slate-50 text-slate-500 rounded-lg cursor-not-allowed font-mono"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Email Address</label>
            <input
              type="email"
              value={profile.email}
              onChange={(e) => setProfile({ ...profile, email: e.target.value })}
              className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Phone Number</label>
            <input
              type="text"
              value={profile.phone}
              onChange={(e) => setProfile({ ...profile, phone: e.target.value })}
              className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">Department</label>
          <input
            type="text"
            value={profile.department}
            onChange={(e) => setProfile({ ...profile, department: e.target.value })}
            className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <h3 className="text-base font-semibold text-slate-900 border-b border-slate-100 pt-4 pb-3">
          Notification Preferences
        </h3>

        <div className="space-y-3">
          <label className="flex items-center gap-3 text-sm text-slate-700 cursor-pointer">
            <input
              type="checkbox"
              checked={profile.notificationsEmail}
              onChange={(e) => setProfile({ ...profile, notificationsEmail: e.target.checked })}
              className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
            />
            <span>Receive booking confirmation & status updates via email</span>
          </label>

          <label className="flex items-center gap-3 text-sm text-slate-700 cursor-pointer">
            <input
              type="checkbox"
              checked={profile.notificationsReminders}
              onChange={(e) => setProfile({ ...profile, notificationsReminders: e.target.checked })}
              className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
            />
            <span>Send return deadline reminder 2 hours before expiration</span>
          </label>
        </div>

        <div className="pt-4 border-t border-slate-100 flex justify-end">
          <button
            type="submit"
            className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-medium shadow-sm transition cursor-pointer"
          >
            Save Changes
          </button>
        </div>
      </form>
    </div>
  );
}

