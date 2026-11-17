'use client';

import React, { useState } from 'react';
import { ConditionType } from './condition-badge';

export interface ReturnFormData {
  assetTag: string;
  condition: ConditionType;
  damageReport?: string;
}

interface ReturnFormProps {
  onSubmit: (data: ReturnFormData) => void;
  isLoading?: boolean;
}

export default function ReturnForm({ onSubmit, isLoading = false }: ReturnFormProps) {
  const [formData, setFormData] = useState<ReturnFormData>({
    assetTag: '',
    condition: 'Excellent',
    damageReport: '',
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.assetTag) {
      alert('Please scan or enter Asset Tag.');
      return;
    }
    onSubmit(formData);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">
            Asset Tag / Serial *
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

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">
            Return Inspection Condition *
          </label>
          <select
            value={formData.condition}
            onChange={(e) => setFormData({ ...formData, condition: e.target.value as ConditionType })}
            className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg text-slate-900 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="Excellent">Excellent (No defects)</option>
            <option value="Good">Good (Minor normal wear)</option>
            <option value="Damaged">Damaged (Requires repair)</option>
            <option value="Missing Parts">Missing Parts / Incomplete</option>
            <option value="Needs Cleaning">Needs Cleaning / Sanitation</option>
          </select>
        </div>
      </div>

      <div>
        <label className="block text-xs font-semibold text-slate-700 mb-1">
          Inspection Notes / Damage Log (Optional)
        </label>
        <textarea
          rows={2}
          placeholder="Log discrepancies, missing cables, scratches, or calibration warnings..."
          value={formData.damageReport}
          onChange={(e) => setFormData({ ...formData, damageReport: e.target.value })}
          className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
      </div>

      <button
        type="submit"
        disabled={isLoading}
        className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 text-white font-medium text-sm rounded-lg shadow-sm transition cursor-pointer mt-2"
      >
        {isLoading ? 'Processing Return...' : 'Verify Return & Restock Asset'}
      </button>
    </form>
  );
}

