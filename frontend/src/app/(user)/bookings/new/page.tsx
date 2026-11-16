'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

export default function NewBookingPage() {
  const router = useRouter();

  const [formData, setFormData] = useState({
    resource: 'res-101',
    date: '',
    timeSlot: '09:00 AM - 11:00 AM',
    department: 'Computer Science & Engineering',
    purpose: '',
    agreedToTerms: false,
  });

  const [submitting, setSubmitting] = useState(false);

  const availableResources = [
    { id: 'res-101', title: 'High-Performance GPU Workstation (RTX 4090)', category: 'Computing Lab' },
    { id: 'res-102', title: 'Conference Room Alpha (12 Pax)', category: 'Meeting Rooms' },
    { id: 'res-103', title: 'Sony Alpha FX3 Cinema Camera Kit', category: 'Media & AV' },
    { id: 'res-104', title: 'Collaborative Workshop Room B', category: 'Meeting Rooms' },
    { id: 'res-105', title: '3D Printer Farm - Bambu Lab X1-Carbon', category: 'Hardware' },
  ];

  const timeSlots = [
    '09:00 AM - 11:00 AM',
    '11:00 AM - 01:00 PM',
    '02:00 PM - 04:00 PM',
    '04:00 PM - 06:00 PM',
  ];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.date) {
      alert('Please select a reservation date.');
      return;
    }
    if (!formData.agreedToTerms) {
      alert('Please agree to resource usage policies.');
      return;
    }

    setSubmitting(true);
    setTimeout(() => {
      setSubmitting(false);
      router.push('/bookings');
    }, 700);
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="flex items-center gap-2 text-sm text-slate-500">
        <Link href="/bookings" className="hover:text-blue-600 transition">
          &larr; Back to My Bookings
        </Link>
      </div>

      <div className="bg-white p-6 sm:p-8 rounded-2xl border border-slate-200 shadow-sm">
        <h1 className="text-2xl font-bold text-slate-900">Create New Reservation</h1>
        <p className="text-sm text-slate-500 mt-1">
          Select a resource, choose your timing, and submit your reservation request.
        </p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-5">
          {/* Resource Picker */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">
              Select Resource
            </label>
            <select
              value={formData.resource}
              onChange={(e) => setFormData({ ...formData, resource: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm text-slate-900 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              {availableResources.map((res) => (
                <option key={res.id} value={res.id}>
                  {res.title} — ({res.category})
                </option>
              ))}
            </select>
          </div>

          {/* Date Picker */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">
              Reservation Date
            </label>
            <input
              type="date"
              required
              value={formData.date}
              onChange={(e) => setFormData({ ...formData, date: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          {/* Time Slot Picker */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">
              Select Time Slot
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {timeSlots.map((slot) => (
                <button
                  key={slot}
                  type="button"
                  onClick={() => setFormData({ ...formData, timeSlot: slot })}
                  className={`px-3.5 py-2.5 rounded-lg border text-xs font-medium text-left transition cursor-pointer ${
                    formData.timeSlot === slot
                      ? 'bg-blue-50 border-blue-600 text-blue-700 font-semibold'
                      : 'border-slate-200 text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  ⏱ {slot}
                </button>
              ))}
            </div>
          </div>

          {/* Department */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">
              Affiliated Department / Group
            </label>
            <input
              type="text"
              value={formData.department}
              onChange={(e) => setFormData({ ...formData, department: e.target.value })}
              placeholder="e.g. Mechanical Lab, Design Club..."
              className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          {/* Purpose */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">
              Booking Purpose & Details
            </label>
            <textarea
              rows={3}
              value={formData.purpose}
              onChange={(e) => setFormData({ ...formData, purpose: e.target.value })}
              placeholder="Explain the project or purpose for this reservation..."
              className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          {/* Agreement Checkbox */}
          <div className="pt-2">
            <label className="flex items-start gap-2 text-xs text-slate-600 cursor-pointer">
              <input
                type="checkbox"
                checked={formData.agreedToTerms}
                onChange={(e) => setFormData({ ...formData, agreedToTerms: e.target.checked })}
                className="mt-0.5 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
              />
              <span>
                I agree to return the resource on time and adhere to institutional safety and usage
                guidelines.
              </span>
            </label>
          </div>

          <div className="pt-4 flex items-center justify-end gap-3">
            <Link
              href="/bookings"
              className="px-4 py-2.5 border border-slate-300 rounded-lg text-sm font-medium text-slate-700 hover:bg-slate-50 transition"
            >
              Cancel
            </Link>
            <button
              type="submit"
              disabled={submitting}
              className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-medium shadow-sm transition disabled:opacity-60 cursor-pointer"
            >
              {submitting ? 'Submitting...' : 'Submit Reservation'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

