'use client';

import React, { useState } from 'react';

export interface IssueFormData {
  bookingId?: string;
  assetTag: string;
  userId: string;
  notes?: string;
}

interface IssueFormProps {
  onSubmit: (data: IssueFormData) => void;
  isLoading?: boolean;
}

export default function IssueForm({ onSubmit, isLoading = false }: IssueFormProps) {
  const [formData, setFormData] = useState<IssueFormData>({
    bookingId: '',
    assetTag: '',
    userId: '',
    notes: '',
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.assetTag || !formData.userId) {
      alert('Please fill in both Asset Tag and Borrower ID.');
      return;
    }
    onSubmit(formData);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">
            Booking / Passcode (Optional)
          </label>
          <input
            type="text"
            placeholder="e.g. BK-1033"
            value={formData.bookingId}
            onChange={(e) => setFormData({ ...formData, bookingId: e.target.value })}
            className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500 font-mono"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">
            Asset Tag / Barcode *
          </label>
          <input
            type="text"
            required
            placeholder="e.g. AST-CAM-03"
            value={formData.assetTag}
            onChange={(e) => setFormData({ ...formData, assetTag: e.target.value })}
            className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500 font-mono"
          />
        </div>
      </div>

      <div>
        <label className="block text-xs font-semibold text-slate-700 mb-1">
          Borrower ID (Student or Faculty) *
        </label>
        <input
          type="text"
          required
          placeholder="e.g. STU-2023-4109"
          value={formData.userId}
          onChange={(e) => setFormData({ ...formData, userId: e.target.value })}
          className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500 font-mono"
        />
      </div>

      <div>
        <label className="block text-xs font-semibold text-slate-700 mb-1">
          Handover Inspection Notes
        </label>
        <textarea
          rows={2}
          placeholder="Verified equipment condition, battery level, accessories included..."
          value={formData.notes}
          onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
          className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
      </div>

      <button
        type="submit"
        disabled={isLoading}
        className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white font-medium text-sm rounded-lg shadow-sm transition cursor-pointer mt-2"
      >
        {isLoading ? 'Checking out...' : 'Confirm Handover & Checkout'}
      </button>
    </form>
  );
}

