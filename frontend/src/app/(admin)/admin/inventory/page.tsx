'use client';

import React, { useState } from 'react';

interface InventoryItem {
  id: string;
  name: string;
  sku: string;
  category: string;
  totalQty: number;
  availableQty: number;
  threshold: number;
  location: string;
  status: 'In Stock' | 'Low Stock' | 'Depleted';
}

const mockInventory: InventoryItem[] = [
  {
    id: 'INV-01',
    name: 'PLA 3D Printing Filament (1kg Spool)',
    sku: 'FIL-PLA-BLK-01',
    category: 'Consumables',
    totalQty: 24,
    availableQty: 4,
    threshold: 5,
    location: 'Makerspace Storage Shelf A',
    status: 'Low Stock',
  },
  {
    id: 'INV-02',
    name: 'HDMI 2.1 4K Display Cables (3m)',
    sku: 'CAB-HDMI-4K',
    category: 'Accessories',
    totalQty: 50,
    availableQty: 32,
    threshold: 10,
    location: 'IT AV Storage Bin #4',
    status: 'In Stock',
  },
  {
    id: 'INV-03',
    name: 'Arduino Uno Starter Prototyping Kits',
    sku: 'KIT-ARD-UNO-V3',
    category: 'Hardware Kits',
    totalQty: 30,
    availableQty: 18,
    threshold: 8,
    location: 'Robotics Locker 2B',
    status: 'In Stock',
  },
  {
    id: 'INV-04',
    name: 'Camera SDXC 128GB UHS-II Memory Cards',
    sku: 'SD-V90-128',
    category: 'Media Gear',
    totalQty: 15,
    availableQty: 0,
    threshold: 3,
    location: 'Media Desk Safe Box',
    status: 'Depleted',
  },
];

export default function AdminInventoryPage() {
  const [items, setItems] = useState<InventoryItem[]>(mockInventory);
  const [search, setSearch] = useState('');

  const filtered = items.filter(
    (i) =>
      i.name.toLowerCase().includes(search.toLowerCase()) ||
      i.sku.toLowerCase().includes(search.toLowerCase()) ||
      i.location.toLowerCase().includes(search.toLowerCase())
  );

  const handleAdjustQty = (id: string, delta: number) => {
    setItems((prev) =>
      prev.map((item) => {
        if (item.id === id) {
          const newQty = Math.max(0, item.availableQty + delta);
          return {
            ...item,
            availableQty: newQty,
            status: newQty === 0 ? 'Depleted' : newQty <= item.threshold ? 'Low Stock' : 'In Stock',
          };
        }
        return item;
      })
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Inventory & Consumables Control</h1>
          <p className="text-sm text-slate-500 mt-1">
            Monitor real-time warehouse counts, peripheral stock, and replenishment alerts.
          </p>
        </div>
      </div>

      {/* Low stock alert banner */}
      <div className="p-4 bg-amber-50/80 border border-amber-200 rounded-xl flex items-center justify-between text-xs text-amber-800">
        <div className="flex items-center gap-2">
          <span className="text-base">⚠️</span>
          <span>
            <strong>Attention:</strong> 2 inventory line-items have breached minimum safety thresholds and require re-ordering.
          </span>
        </div>
        <button
          onClick={() => alert('Purchase requisition drafted for low stock items.')}
          className="px-3 py-1 bg-amber-600 hover:bg-amber-700 text-white rounded-lg font-medium transition cursor-pointer"
        >
          Draft Reorder PO
        </button>
      </div>

      {/* Search Bar */}
      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex items-center justify-between">
        <input
          type="text"
          placeholder="Search by part name, SKU, or shelf location..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="px-3.5 py-2 border border-slate-300 rounded-lg text-sm placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 max-w-sm w-full"
        />
        <span className="text-xs text-slate-400">{filtered.length} items cataloged</span>
      </div>

      {/* Inventory Table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-slate-500 text-xs uppercase font-semibold border-b border-slate-200">
              <tr>
                <th className="px-6 py-3.5">SKU / ID</th>
                <th className="px-6 py-3.5">Item Name & Category</th>
                <th className="px-6 py-3.5">Storage Location</th>
                <th className="px-6 py-3.5">Available / Total</th>
                <th className="px-6 py-3.5">Stock Health</th>
                <th className="px-6 py-3.5 text-right">Quick Adjust</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((item) => (
                <tr key={item.id} className="hover:bg-slate-50/50 transition">
                  <td className="px-6 py-4 font-mono text-xs font-semibold text-slate-500">
                    <p>{item.id}</p>
                    <p className="text-[11px] text-slate-400 font-normal">{item.sku}</p>
                  </td>
                  <td className="px-6 py-4">
                    <p className="font-semibold text-slate-900">{item.name}</p>
                    <p className="text-xs text-blue-600">{item.category}</p>
                  </td>
                  <td className="px-6 py-4 text-xs text-slate-600">{item.location}</td>
                  <td className="px-6 py-4 text-xs font-medium">
                    <span className="text-slate-900 font-bold">{item.availableQty}</span>
                    <span className="text-slate-400"> / {item.totalQty}</span>
                  </td>
                  <td className="px-6 py-4">
                    <span
                      className={`text-xs px-2.5 py-0.5 rounded-full font-medium border ${
                        item.status === 'In Stock'
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                          : item.status === 'Low Stock'
                          ? 'bg-amber-50 text-amber-700 border-amber-200'
                          : 'bg-red-50 text-red-700 border-red-200'
                      }`}
                    >
                      {item.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right space-x-1">
                    <button
                      onClick={() => handleAdjustQty(item.id, -1)}
                      className="px-2.5 py-1 text-xs border border-slate-300 rounded hover:bg-slate-100 font-bold transition cursor-pointer"
                    >
                      -
                    </button>
                    <button
                      onClick={() => handleAdjustQty(item.id, 1)}
                      className="px-2.5 py-1 text-xs border border-slate-300 rounded hover:bg-slate-100 font-bold transition cursor-pointer"
                    >
                      +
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

