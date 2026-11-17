import React from 'react';
import StockStatus, { StockStatusType } from './stock-status';
import { MapPinIcon } from '../ui/icons';

export interface InventoryItemData {
  id: string;
  name: string;
  sku: string;
  category: string;
  totalQty: number;
  availableQty: number;
  threshold: number;
  location: string;
  status: StockStatusType;
}

interface InventoryCardProps {
  item: InventoryItemData;
  onAdjustQty?: (delta: number) => void;
}

export default function InventoryCard({ item, onAdjustQty }: InventoryCardProps) {
  return (
    <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm hover:border-slate-300 transition flex flex-col justify-between">
      <div>
        <div className="flex items-center justify-between gap-2 mb-2">
          <span className="text-[11px] font-mono font-semibold text-slate-400">
            {item.sku}
          </span>
          <StockStatus status={item.status} />
        </div>

        <h4 className="font-semibold text-slate-900 text-sm">{item.name}</h4>
        <p className="text-xs text-blue-600 font-medium mt-0.5">{item.category}</p>
        <div className="flex items-center gap-1 text-xs text-slate-500 mt-2">
          <MapPinIcon size={13} className="text-slate-400" />
          <span>{item.location}</span>
        </div>
      </div>

      <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between">
        <div className="text-xs">
          <span className="font-bold text-slate-900 text-sm">{item.availableQty}</span>
          <span className="text-slate-400"> / {item.totalQty} Units</span>
        </div>

        {onAdjustQty && (
          <div className="flex items-center gap-1">
            <button
              onClick={() => onAdjustQty(-1)}
              className="h-7 w-7 rounded border border-slate-200 hover:bg-slate-100 text-slate-700 font-bold text-xs flex items-center justify-center transition cursor-pointer"
            >
              -
            </button>
            <button
              onClick={() => onAdjustQty(1)}
              className="h-7 w-7 rounded border border-slate-200 hover:bg-slate-100 text-slate-700 font-bold text-xs flex items-center justify-center transition cursor-pointer"
            >
              +
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

