'use client';

import React, { useState, use } from 'react';
import Link from 'next/link';

interface ResourceDetail {
  id: string;
  title: string;
  category: string;
  location: string;
  capacity: string;
  status: 'Available' | 'Booked' | 'Maintenance';
  description: string;
  features: string[];
  rules: string[];
}

const mockDetail: Record<string, ResourceDetail> = {
  'res-101': {
    id: 'res-101',
    title: 'High-Performance GPU Workstation (RTX 4090)',
    category: 'Computing Lab',
    location: 'Lab 402, Block C, West Campus',
    capacity: '1 Active User',
    status: 'Available',
    description:
      'Dedicated engineering computer configured for CUDA calculations, PyTorch/TensorFlow machine learning tasks, 3D blender animation rendering, and high-load computational simulations.',
    features: [
      'Intel Core i9 14900K + NVIDIA GeForce RTX 4090 (24GB VRAM)',
      '64GB DDR5 6000MHz High-Speed RAM',
      'Dual 27-inch 4K Color-Accurate Dell UltraSharp Monitors',
      'Pre-installed: Docker, Anaconda, VS Code, Blender, CUDA 12.4',
      'High-speed 10Gbps dedicated local network connection',
    ],
    rules: [
      'Maximum booking duration: 4 continuous hours per day.',
      'Always save project files to external storage or cloud (workstation resets weekly).',
      'Do not turn off the machine after finishing; simply sign out of your user account.',
    ],
  },
};

export default function ResourceDetailPage({
  params,
}: {
  params: Promise<{ resourceId: string }>;
}) {
  const resolvedParams = use(params);
  const resourceId = resolvedParams.resourceId;

  // Fallback if specific ID not found in demo map
  const resource = mockDetail[resourceId] || {
    id: resourceId,
    title: `Resource ${resourceId.toUpperCase()}`,
    category: 'General Equipment',
    location: 'Central Campus Facilities',
    capacity: 'Standard Allocation',
    status: 'Available' as const,
    description:
      'Standard university resource available for student, faculty, and research department reservations.',
    features: [
      'Verified equipment condition and calibration',
      'Technical support available via lab technician',
      'Reserved time-slot with access pass card',
    ],
    rules: [
      'Must return resource in the exact condition received.',
      'Report any damage or hardware discrepancies immediately upon checkout.',
    ],
  };

  const [bookingDate, setBookingDate] = useState('');
  const [selectedSlot, setSelectedSlot] = useState('');
  const [purpose, setPurpose] = useState('');
  const [bookedSuccess, setBookedSuccess] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const timeSlots = [
    '09:00 AM - 11:00 AM',
    '11:00 AM - 01:00 PM',
    '02:00 PM - 04:00 PM',
    '04:00 PM - 06:00 PM',
  ];

  const handleBooking = (e: React.FormEvent) => {
    e.preventDefault();
    if (!bookingDate || !selectedSlot) {
      alert('Please select both a date and a time slot.');
      return;
    }

    setSubmitting(true);
    setTimeout(() => {
      setSubmitting(false);
      setBookedSuccess(true);
    }, 600);
  };

  return (
    <div className="space-y-6">
      {/* Breadcrumb & Navigation */}
      <div className="flex items-center gap-2 text-sm text-slate-500">
        <Link href="/resources" className="hover:text-blue-600 transition">
          &larr; Back to Resources
        </Link>
        <span>/</span>
        <span className="text-slate-900 font-medium">{resource.title}</span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Resource Information Left Col */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white rounded-2xl p-6 sm:p-8 border border-slate-200/90 shadow-sm">
            <div className="flex flex-wrap items-center gap-2.5 mb-3">
              <span className="text-xs font-semibold uppercase tracking-wider text-blue-600 bg-blue-50 px-3 py-1 rounded-full">
                {resource.category}
              </span>
              <span
                className={`text-xs px-3 py-1 rounded-full font-medium ${
                  resource.status === 'Available'
                    ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                    : 'bg-amber-50 text-amber-700 border border-amber-200'
                }`}
              >
                {resource.status}
              </span>
            </div>

            <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">
              {resource.title}
            </h1>

            <div className="mt-4 flex flex-wrap gap-4 text-xs sm:text-sm text-slate-600">
              <p>📍 Location: <strong className="text-slate-900">{resource.location}</strong></p>
              <p>👥 Allocation: <strong className="text-slate-900">{resource.capacity}</strong></p>
            </div>

            <div className="mt-6 pt-6 border-t border-slate-100">
              <h2 className="text-base font-semibold text-slate-900">Description</h2>
              <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                {resource.description}
              </p>
            </div>

            {/* Specifications & Features */}
            <div className="mt-6 pt-6 border-t border-slate-100">
              <h2 className="text-base font-semibold text-slate-900">Features & Specifications</h2>
              <ul className="mt-3 space-y-2 text-sm text-slate-600">
                {resource.features.map((feat, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <span className="text-blue-500 font-bold">✓</span>
                    <span>{feat}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Usage Guidelines */}
            <div className="mt-6 pt-6 border-t border-slate-100">
              <h2 className="text-base font-semibold text-slate-900">Usage Guidelines & Rules</h2>
              <ul className="mt-3 space-y-2 text-xs sm:text-sm text-slate-500 list-disc list-inside">
                {resource.rules.map((rule, idx) => (
                  <li key={idx}>{rule}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        {/* Booking Card Right Col */}
        <div className="lg:col-span-1">
          <div className="bg-white rounded-2xl p-6 border border-slate-200/90 shadow-sm sticky top-24">
            <h3 className="text-lg font-bold text-slate-900 mb-1">Reserve This Resource</h3>
            <p className="text-xs text-slate-500 mb-5">
              Select date and preferred time slot for reservation
            </p>

            {bookedSuccess ? (
              <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-xl text-center space-y-2">
                <span className="inline-block p-2 bg-emerald-100 text-emerald-700 rounded-full text-lg">
                  ✓
                </span>
                <h4 className="font-semibold text-emerald-900 text-sm">Booking Request Submitted!</h4>
                <p className="text-xs text-emerald-700">
                  Your reservation for <strong>{bookingDate}</strong> ({selectedSlot}) is confirmed.
                </p>
                <div className="pt-2">
                  <Link
                    href="/dashboard"
                    className="inline-block text-xs font-semibold text-emerald-800 underline"
                  >
                    Go to My Dashboard &rarr;
                  </Link>
                </div>
              </div>
            ) : (
              <form onSubmit={handleBooking} className="space-y-4">
                {/* Date Picker */}
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Select Date
                  </label>
                  <input
                    type="date"
                    required
                    value={bookingDate}
                    onChange={(e) => setBookingDate(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
                  />
                </div>

                {/* Time Slots */}
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Available Time Slots
                  </label>
                  <div className="grid grid-cols-1 gap-2">
                    {timeSlots.map((slot) => (
                      <button
                        key={slot}
                        type="button"
                        onClick={() => setSelectedSlot(slot)}
                        className={`px-3 py-2 text-xs font-medium rounded-lg border text-left transition cursor-pointer ${
                          selectedSlot === slot
                            ? 'bg-blue-50 border-blue-600 text-blue-700 font-semibold'
                            : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                        }`}
                      >
                        ⏱ {slot}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Purpose / Project Notes */}
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Project / Purpose (Optional)
                  </label>
                  <textarea
                    rows={2}
                    value={purpose}
                    onChange={(e) => setPurpose(e.target.value)}
                    placeholder="e.g. Capstone project rendering..."
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none placeholder:text-slate-400"
                  />
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white font-medium text-sm rounded-lg shadow-sm transition cursor-pointer"
                >
                  {submitting ? 'Confirming...' : 'Confirm Reservation'}
                </button>

                <p className="text-[11px] text-center text-slate-400">
                  Instant confirmation upon availability
                </p>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

