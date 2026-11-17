import React from 'react';
import StockStatus from './stock-status';
import { InventoryItemData } from './inventory-card';

interface InventoryTableProps {
  items: InventoryItemData[];
  onAdjustQty?: (id: string, delta: number) => void;
  onEdit?: (id: string) => void;
}

export default function InventoryTable({
  items,
  onAdjustQty,
  onEdit,
}: InventoryTableProps) {
  if (items.length === 0) {
    return (
      <div className="bg-white p-12 text-center rounded-xl border border-slate-200">
        <p className="text-slate-500 text-sm">No inventory records found.</p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50 text-slate-500 text-xs uppercase font-semibold border-b border-slate-200">
            <tr>
              <th className="px-6 py-3.5">SKU / ID</th>
              <th className="px-6 py-3.5">Item Name & Category</th>
              <th className="px-6 py-3.5">Storage Location</th>
              <th className="px-6 py-3.5">Available / Total</th>
              <th className="px-6 py-3.5">Status</th>
              <th className="px-6 py-3.5 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {items.map((item) => (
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
                  <StockStatus status={item.status} />
                </td>
                <td className="px-6 py-4 text-right space-x-2">
                  {onAdjustQty && (
                    <>
                      <button
                        onClick={() => onAdjustQty(item.id, -1)}
                        className="px-2 py-0.5 text-xs border border-slate-300 rounded hover:bg-slate-100 font-bold transition cursor-pointer"
                      >
                        -
                      </button>
                      <button
                        onClick={() => onAdjustQty(item.id, 1)}
                        className="px-2 py-0.5 text-xs border border-slate-300 rounded hover:bg-slate-100 font-bold transition cursor-pointer"
                      >
                        +
                      </button>
                    </>
                  )}
                  {onEdit && (
                    <button
                      onClick={() => onEdit(item.id)}
                      className="text-xs font-semibold text-blue-600 hover:text-blue-800 cursor-pointer ml-1"
                    >
                      Edit
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

