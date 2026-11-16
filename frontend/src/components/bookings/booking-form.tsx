'use client';

import React, { useState } from 'react';

export interface ResourceOption {
  id: string;
  title: string;
  category: string;
}

export interface BookingFormSubmitData {
  resourceId: string;
  date: string;
  timeSlot: string;
  department: string;
  purpose: string;
}

interface BookingFormProps {
  resources: ResourceOption[];
  initialResourceId?: string;
  onSubmit: (data: BookingFormSubmitData) => void;
  isLoading?: boolean;
}

const defaultTimeSlots = [
  '09:00 AM - 11:00 AM',
  '11:00 AM - 01:00 PM',
  '02:00 PM - 04:00 PM',
  '04:00 PM - 06:00 PM',
];

export default function BookingForm({
  resources,
  initialResourceId,
  onSubmit,
  isLoading = false,
}: BookingFormProps) {
  const [resourceId, setResourceId] = useState(initialResourceId || resources[0]?.id || '');
  const [date, setDate] = useState('');
  const [timeSlot, setTimeSlot] = useState(defaultTimeSlots[0]);
  const [department, setDepartment] = useState('');
  const [purpose, setPurpose] = useState('');
  const [agree, setAgree] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!resourceId || !date || !timeSlot) {
      alert('Please fill in resource, date, and time slot.');
      return;
    }
    if (!agree) {
      alert('Please agree to resource guidelines.');
      return;
    }

    onSubmit({
      resourceId,
      date,
      timeSlot,
      department,
      purpose,
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="block text-xs font-semibold text-slate-700 mb-1">
          Select Resource
        </label>
        <select
          value={resourceId}
          onChange={(e) => setResourceId(e.target.value)}
          className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg text-slate-900 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          {resources.map((res) => (
            <option key={res.id} value={res.id}>
              {res.title} ({res.category})
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className="block text-xs font-semibold text-slate-700 mb-1">
          Reservation Date
        </label>
        <input
          type="date"
          required
          value={date}
          onChange={(e) => setDate(e.target.value)}
          className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
      </div>

      <div>
        <label className="block text-xs font-semibold text-slate-700 mb-1">
          Available Time Slot
        </label>
        <div className="grid grid-cols-2 gap-2">
          {defaultTimeSlots.map((slot) => (
            <button
              key={slot}
              type="button"
              onClick={() => setTimeSlot(slot)}
              className={`p-2.5 rounded-lg border text-xs font-medium text-center transition cursor-pointer ${
                timeSlot === slot
                  ? 'bg-blue-50 border-blue-600 text-blue-700 font-semibold'
                  : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
              }`}
            >
              ⏱ {slot}
            </button>
          ))}
        </div>
      </div>

      <div>
        <label className="block text-xs font-semibold text-slate-700 mb-1">
          Department / Group
        </label>
        <input
          type="text"
          value={department}
          onChange={(e) => setDepartment(e.target.value)}
          placeholder="e.g. Media Lab, Mechanical Engineering"
          className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
      </div>

      <div>
        <label className="block text-xs font-semibold text-slate-700 mb-1">
          Purpose of Booking
        </label>
        <textarea
          rows={2}
          value={purpose}
          onChange={(e) => setPurpose(e.target.value)}
          placeholder="Brief description of research or class requirement..."
          className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
      </div>

      <label className="flex items-start gap-2 text-xs text-slate-600 cursor-pointer pt-1">
        <input
          type="checkbox"
          checked={agree}
          onChange={(e) => setAgree(e.target.checked)}
          className="mt-0.5 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
        />
        <span>I agree to return the resource in safe condition by the end of session.</span>
      </label>

      <button
        type="submit"
        disabled={isLoading}
        className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white font-medium text-sm rounded-lg shadow-sm transition cursor-pointer mt-2"
      >
        {isLoading ? 'Reserving...' : 'Confirm Reservation'}
      </button>
    </form>
  );
}

