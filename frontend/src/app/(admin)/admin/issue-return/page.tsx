'use client';

import React, { useState } from 'react';

export default function IssueReturnPage() {
  const [activeTab, setActiveTab] = useState<'issue' | 'return'>('issue');

  // Issue Form State
  const [issueData, setIssueData] = useState({
    bookingId: '',
    assetTag: '',
    userId: '',
    notes: '',
  });

  // Return Form State
  const [returnData, setReturnData] = useState({
    assetTag: '',
    condition: 'Excellent',
    damageReport: '',
  });

  const [message, setMessage] = useState<{ text: string; type: 'success' | 'error' } | null>(null);

  const handleIssueSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!issueData.assetTag || !issueData.userId) {
      setMessage({ text: 'Please input both Asset Tag and Borrower ID.', type: 'error' });
      return;
    }
    setMessage({ text: `Asset ${issueData.assetTag} successfully checked out to ${issueData.userId}.`, type: 'success' });
    setIssueData({ bookingId: '', assetTag: '', userId: '', notes: '' });
  };

  const handleReturnSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!returnData.assetTag) {
      setMessage({ text: 'Please scan or enter Asset Tag to return.', type: 'error' });
      return;
    }
    setMessage({ text: `Asset ${returnData.assetTag} marked as returned in [${returnData.condition}] condition.`, type: 'success' });
    setReturnData({ assetTag: '', condition: 'Excellent', damageReport: '' });
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Physical Issue & Return Desk</h1>
        <p className="text-sm text-slate-500 mt-1">
          Checkout equipment to verified borrowers and inspect returned assets.
        </p>
      </div>

      {message && (
        <div
          className={`p-4 rounded-xl border text-sm font-medium ${
            message.type === 'success'
              ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
              : 'bg-red-50 text-red-700 border-red-200'
          }`}
        >
          {message.text}
        </div>
      )}

      {/* Tabs */}
      <div className="flex border-b border-slate-200 gap-4">
        <button
          onClick={() => {
            setActiveTab('issue');
            setMessage(null);
          }}
          className={`pb-3 font-semibold text-sm border-b-2 transition cursor-pointer ${
            activeTab === 'issue'
              ? 'border-blue-600 text-blue-600'
              : 'border-transparent text-slate-500 hover:text-slate-700'
          }`}
        >
          📤 Issue / Check-Out Asset
        </button>

        <button
          onClick={() => {
            setActiveTab('return');
            setMessage(null);
          }}
          className={`pb-3 font-semibold text-sm border-b-2 transition cursor-pointer ${
            activeTab === 'return'
              ? 'border-blue-600 text-blue-600'
              : 'border-transparent text-slate-500 hover:text-slate-700'
          }`}
        >
          📥 Process Return & Inspection
        </button>
      </div>

      {/* Card Form */}
      <div className="bg-white p-6 sm:p-8 rounded-2xl border border-slate-200 shadow-sm">
        {activeTab === 'issue' ? (
          <form onSubmit={handleIssueSubmit} className="space-y-4">
            <h2 className="text-lg font-bold text-slate-900 mb-1">Check-Out Equipment</h2>
            <p className="text-xs text-slate-500 mb-4">
              Enter reservation ID or scan asset barcode tag to dispatch item.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Booking Confirmation Code (Optional)
                </label>
                <input
                  type="text"
                  placeholder="e.g. BK-1033 or RH-98214"
                  value={issueData.bookingId}
                  onChange={(e) => setIssueData({ ...issueData, bookingId: e.target.value })}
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
                  value={issueData.assetTag}
                  onChange={(e) => setIssueData({ ...issueData, assetTag: e.target.value })}
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500 font-mono"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Student or Faculty ID *
              </label>
              <input
                type="text"
                required
                placeholder="e.g. STU-2023-4109"
                value={issueData.userId}
                onChange={(e) => setIssueData({ ...issueData, userId: e.target.value })}
                className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500 font-mono"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Checkout Condition / Handover Notes
              </label>
              <textarea
                rows={2}
                placeholder="Note any pre-existing cosmetic scratches, battery charge status, etc..."
                value={issueData.notes}
                onChange={(e) => setIssueData({ ...issueData, notes: e.target.value })}
                className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <button
              type="submit"
              className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-medium transition cursor-pointer mt-2 shadow-sm"
            >
              Confirm Handover & Checkout
            </button>
          </form>
        ) : (
          <form onSubmit={handleReturnSubmit} className="space-y-4">
            <h2 className="text-lg font-bold text-slate-900 mb-1">Process Resource Return</h2>
            <p className="text-xs text-slate-500 mb-4">
              Scan asset barcode upon receipt and verify hardware integrity.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Asset Tag / Serial *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. AST-CAM-03"
                  value={returnData.assetTag}
                  onChange={(e) => setReturnData({ ...returnData, assetTag: e.target.value })}
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500 font-mono"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Return Condition Inspection *
                </label>
                <select
                  value={returnData.condition}
                  onChange={(e) => setReturnData({ ...returnData, condition: e.target.value })}
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg text-slate-900 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="Excellent">Excellent (No defects)</option>
                  <option value="Good">Good (Standard minor wear)</option>
                  <option value="Damaged">Damaged (Requires repair)</option>
                  <option value="Missing Parts">Incomplete / Missing Accessories</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Damage Assessment / Remarks (Optional)
              </label>
              <textarea
                rows={2}
                placeholder="Log any issues, broken parts, missing cables..."
                value={returnData.damageReport}
                onChange={(e) => setReturnData({ ...returnData, damageReport: e.target.value })}
                className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <button
              type="submit"
              className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-sm font-medium transition cursor-pointer mt-2 shadow-sm"
            >
              Verify Return & Restock Asset
            </button>
          </form>
        )}
      </div>
    </div>
  );
}

