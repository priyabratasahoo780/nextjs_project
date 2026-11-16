'use client';

import React, { useState } from 'react';
import Link from 'next/link';

interface AdminResource {
  id: string;
  title: string;
  category: string;
  location: string;
  totalStock: number;
  availableStock: number;
  status: 'Operational' | 'In Use' | 'Maintenance';
  lastService: string;
}

const initialResources: AdminResource[] = [
  {
    id: 'res-101',
    title: 'High-Performance GPU Workstation (RTX 4090)',
    category: 'Computing Lab',
    location: 'Lab 402, Block C',
    totalStock: 5,
    availableStock: 3,
    status: 'Operational',
    lastService: 'Nov 02, 2026',
  },
  {
    id: 'res-102',
    title: 'Conference Room Alpha',
    category: 'Meeting Rooms',
    location: 'Building 1, 2nd Floor',
    totalStock: 1,
    availableStock: 1,
    status: 'Operational',
    lastService: 'Oct 28, 2026',
  },
  {
    id: 'res-103',
    title: 'Sony Alpha FX3 Cinema Camera Kit',
    category: 'Media & AV',
    location: 'Media Desk, Room 10',
    totalStock: 4,
    availableStock: 1,
    status: 'In Use',
    lastService: 'Nov 10, 2026',
  },
  {
    id: 'res-104',
    title: 'Collaborative Workshop Room B',
    category: 'Meeting Rooms',
    location: 'Innovation Hub, Floor 1',
    totalStock: 1,
    availableStock: 0,
    status: 'In Use',
    lastService: 'Nov 01, 2026',
  },
  {
    id: 'res-105',
    title: '3D Printer Farm - Bambu Lab X1-Carbon',
    category: 'Hardware',
    location: 'Makerspace Lab 1',
    totalStock: 6,
    availableStock: 4,
    status: 'Operational',
    lastService: 'Nov 12, 2026',
  },
  {
    id: 'res-106',
    title: 'Audio Recording & Podcast Booth',
    category: 'Media & AV',
    location: 'Library Annex, Studio 3',
    totalStock: 1,
    availableStock: 0,
    status: 'Maintenance',
    lastService: 'Nov 14, 2026',
  },
];

export default function AdminResourcesPage() {
  const [resources, setResources] = useState<AdminResource[]>(initialResources);
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');

  const filtered = resources.filter((item) => {
    const matchesSearch =
      item.title.toLowerCase().includes(search.toLowerCase()) ||
      item.id.toLowerCase().includes(search.toLowerCase()) ||
      item.location.toLowerCase().includes(search.toLowerCase());
    const matchesCat = categoryFilter === 'All' || item.category === categoryFilter;
    return matchesSearch && matchesCat;
  });

  const handleDelete = (id: string) => {
    if (confirm(`Are you sure you want to remove resource ${id} from the catalog?`)) {
      setResources(resources.filter((r) => r.id !== id));
    }
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Resource Catalog Management</h1>
          <p className="text-sm text-slate-500 mt-1">
            Configure, inspect, add, and adjust availability of institutional assets.
          </p>
        </div>
        <Link
          href="/admin/resources/add"
          className="inline-flex items-center gap-1.5 px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-medium shadow-sm transition"
        >
          <span>+</span> Add Resource
        </Link>
      </div>

      {/* Control Bar */}
      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <input
          type="text"
          placeholder="Search by title, asset ID, or room..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="px-3.5 py-2 border border-slate-300 rounded-lg text-sm placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 max-w-sm w-full"
        />

        <div className="flex items-center gap-2">
          {['All', 'Computing Lab', 'Meeting Rooms', 'Media & AV', 'Hardware'].map((cat) => (
            <button
              key={cat}
              onClick={() => setCategoryFilter(cat)}
              className={`px-3 py-1.5 text-xs font-medium rounded-lg transition cursor-pointer ${
                categoryFilter === cat
                  ? 'bg-blue-600 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-slate-500 text-xs uppercase font-semibold border-b border-slate-200">
              <tr>
                <th className="px-6 py-3.5">Asset ID</th>
                <th className="px-6 py-3.5">Resource Details</th>
                <th className="px-6 py-3.5">Location</th>
                <th className="px-6 py-3.5">Stock / Allocation</th>
                <th className="px-6 py-3.5">Condition / Status</th>
                <th className="px-6 py-3.5">Last Checked</th>
                <th className="px-6 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((r) => (
                <tr key={r.id} className="hover:bg-slate-50/50 transition">
                  <td className="px-6 py-4 font-mono text-xs font-semibold text-slate-500">
                    {r.id}
                  </td>
                  <td className="px-6 py-4">
                    <p className="font-semibold text-slate-900">{r.title}</p>
                    <p className="text-xs text-blue-600 font-medium">{r.category}</p>
                  </td>
                  <td className="px-6 py-4 text-xs text-slate-600">{r.location}</td>
                  <td className="px-6 py-4 text-xs">
                    <span className="font-semibold text-slate-900">{r.availableStock}</span>
                    <span className="text-slate-400"> / {r.totalStock} Available</span>
                  </td>
                  <td className="px-6 py-4">
                    <span
                      className={`text-xs px-2.5 py-0.5 rounded-full font-medium border ${
                        r.status === 'Operational'
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                          : r.status === 'In Use'
                          ? 'bg-blue-50 text-blue-700 border-blue-200'
                          : 'bg-amber-50 text-amber-700 border-amber-200'
                      }`}
                    >
                      {r.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-xs text-slate-400">{r.lastService}</td>
                  <td className="px-6 py-4 text-right space-x-2">
                    <Link
                      href={`/admin/resources/${r.id}`}
                      className="text-xs font-semibold text-blue-600 hover:text-blue-800"
                    >
                      Edit
                    </Link>
                    <button
                      onClick={() => handleDelete(r.id)}
                      className="text-xs font-semibold text-red-600 hover:text-red-800 cursor-pointer"
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

