'use client';

import React, { useState, use } from 'react';
import Link from 'next/link';

export default function AdminResourceDetailPage({
  params,
}: {
  params: Promise<{ resourceId: string }>;
}) {
  const resolvedParams = use(params);
  const resourceId = resolvedParams.resourceId;

  const [resource, setResource] = useState({
    id: resourceId,
    title: 'High-Performance GPU Workstation (RTX 4090)',
    category: 'Computing Lab',
    location: 'Lab 402, Block C',
    assetTag: 'AST-4090-01',
    totalStock: 5,
    availableStock: 3,
    status: 'Operational',
    description:
      'Dedicated engineering computer configured for CUDA calculations, PyTorch/TensorFlow machine learning tasks, and 3D rendering.',
    lastService: 'Nov 02, 2026',
    supervisor: 'Dr. Robert Sterling',
  });

  const [saving, setSaving] = useState(false);
  const [savedSuccess, setSavedSuccess] = useState(false);

  const usageHistory = [
    { id: 'BK-1015', user: 'David Kim', date: 'Nov 12, 2026', hours: '4 hrs', returnCondition: 'Good' },
    { id: 'BK-0988', user: 'Maria Santos', date: 'Nov 08, 2026', hours: '3 hrs', returnCondition: 'Excellent' },
    { id: 'BK-0962', user: 'Ethan Lee', date: 'Nov 04, 2026', hours: '4 hrs', returnCondition: 'Good' },
  ];

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setTimeout(() => {
      setSaving(false);
      setSavedSuccess(true);
      setTimeout(() => setSavedSuccess(false), 2500);
    }, 600);
  };

  return (
    <div className="space-y-6">
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 text-sm text-slate-500">
        <Link href="/admin/resources" className="hover:text-blue-600 transition">
          &larr; Back to Catalog
        </Link>
        <span>/</span>
        <span className="font-mono text-slate-900 font-medium">{resource.id}</span>
      </div>

      {savedSuccess && (
        <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs rounded-xl font-medium">
          ✓ Resource modifications saved successfully to catalog.
        </div>
      )}

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Edit Form */}
        <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 shadow-sm p-6 sm:p-8">
          <div className="flex items-center justify-between pb-4 border-b border-slate-100">
            <div>
              <h1 className="text-xl font-bold text-slate-900">Edit Asset Details</h1>
              <p className="text-xs text-slate-500 mt-0.5">Asset Tag: {resource.assetTag}</p>
            </div>
            <span
              className={`text-xs px-2.5 py-0.5 rounded-full border font-medium ${
                resource.status === 'Operational'
                  ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                  : 'bg-amber-50 text-amber-700 border-amber-200'
              }`}
            >
              {resource.status}
            </span>
          </div>

          <form onSubmit={handleSave} className="mt-6 space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Resource Title</label>
              <input
                type="text"
                value={resource.title}
                onChange={(e) => setResource({ ...resource, title: e.target.value })}
                className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Category</label>
                <input
                  type="text"
                  value={resource.category}
                  onChange={(e) => setResource({ ...resource, category: e.target.value })}
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Location</label>
                <input
                  type="text"
                  value={resource.location}
                  onChange={(e) => setResource({ ...resource, location: e.target.value })}
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Operational Status</label>
                <select
                  value={resource.status}
                  onChange={(e) => setResource({ ...resource, status: e.target.value })}
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg text-slate-900 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="Operational">Operational</option>
                  <option value="In Use">In Use</option>
                  <option value="Maintenance">Maintenance</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Total Units</label>
                <input
                  type="number"
                  value={resource.totalStock}
                  onChange={(e) => setResource({ ...resource, totalStock: Number(e.target.value) })}
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Available Units</label>
                <input
                  type="number"
                  value={resource.availableStock}
                  onChange={(e) => setResource({ ...resource, availableStock: Number(e.target.value) })}
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Overview Description</label>
              <textarea
                rows={3}
                value={resource.description}
                onChange={(e) => setResource({ ...resource, description: e.target.value })}
                className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
              <button
                type="button"
                onClick={() => alert(`Resource ${resource.id} marked for decommissioning`)}
                className="px-4 py-2 border border-red-200 text-red-600 hover:bg-red-50 text-xs font-medium rounded-lg transition cursor-pointer"
              >
                Decommission Asset
              </button>

              <button
                type="submit"
                disabled={saving}
                className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-medium shadow-sm transition disabled:opacity-60 cursor-pointer"
              >
                {saving ? 'Updating...' : 'Save Changes'}
              </button>
            </div>
          </form>
        </div>

        {/* Sidebar Info & Usage History */}
        <div className="space-y-6">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
            <h3 className="font-bold text-slate-900 text-sm mb-3">Asset Metadata</h3>
            <div className="space-y-2.5 text-xs text-slate-600">
              <p className="flex justify-between">
                <span className="text-slate-400">System ID:</span>
                <span className="font-mono font-semibold text-slate-800">{resource.id}</span>
              </p>
              <p className="flex justify-between">
                <span className="text-slate-400">Lab Supervisor:</span>
                <span className="font-semibold text-slate-800">{resource.supervisor}</span>
              </p>
              <p className="flex justify-between">
                <span className="text-slate-400">Last Calibrated:</span>
                <span className="font-semibold text-slate-800">{resource.lastService}</span>
              </p>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
            <h3 className="font-bold text-slate-900 text-sm mb-3">Recent Checkout Log</h3>
            <div className="divide-y divide-slate-100 text-xs">
              {usageHistory.map((item) => (
                <div key={item.id} className="py-2.5 space-y-0.5">
                  <div className="flex justify-between font-medium">
                    <span className="text-slate-900">{item.user}</span>
                    <span className="text-slate-400">{item.date}</span>
                  </div>
                  <div className="flex justify-between text-slate-500">
                    <span className="font-mono text-[11px]">{item.id} ({item.hours})</span>
                    <span className="text-emerald-700 font-semibold">{item.returnCondition}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

