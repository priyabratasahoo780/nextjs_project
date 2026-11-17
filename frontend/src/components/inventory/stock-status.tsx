import React from 'react';

export type StockStatusType = 'In Stock' | 'Low Stock' | 'Depleted' | 'Maintenance';

interface StockStatusProps {
  status: StockStatusType;
}

const statusConfig: Record<StockStatusType, { bg: string; text: string; border: string }> = {
  'In Stock': {
    bg: 'bg-emerald-50',
    text: 'text-emerald-700',
    border: 'border-emerald-200',
  },
  'Low Stock': {
    bg: 'bg-amber-50',
    text: 'text-amber-700',
    border: 'border-amber-200',
  },
  Depleted: {
    bg: 'bg-rose-50',
    text: 'text-rose-700',
    border: 'border-rose-200',
  },
  Maintenance: {
    bg: 'bg-slate-100',
    text: 'text-slate-700',
    border: 'border-slate-200',
  },
};

export default function StockStatus({ status }: StockStatusProps) {
  const config = statusConfig[status] || statusConfig['In Stock'];

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full border text-xs font-medium ${config.bg} ${config.text} ${config.border}`}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-current" />
      {status}
    </span>
  );
}

