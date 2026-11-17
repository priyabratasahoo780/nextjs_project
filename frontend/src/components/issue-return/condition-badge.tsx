import React from 'react';

export type ConditionType = 'Excellent' | 'Good' | 'Damaged' | 'Missing Parts' | 'Needs Cleaning';

interface ConditionBadgeProps {
  condition: ConditionType;
}

const conditionConfig: Record<ConditionType, { bg: string; text: string; border: string }> = {
  Excellent: {
    bg: 'bg-emerald-50',
    text: 'text-emerald-700',
    border: 'border-emerald-200',
  },
  Good: {
    bg: 'bg-blue-50',
    text: 'text-blue-700',
    border: 'border-blue-200',
  },
  Damaged: {
    bg: 'bg-rose-50',
    text: 'text-rose-700',
    border: 'border-rose-200',
  },
  'Missing Parts': {
    bg: 'bg-amber-50',
    text: 'text-amber-700',
    border: 'border-amber-200',
  },
  'Needs Cleaning': {
    bg: 'bg-slate-100',
    text: 'text-slate-700',
    border: 'border-slate-200',
  },
};

export default function ConditionBadge({ condition }: ConditionBadgeProps) {
  const config = conditionConfig[condition] || conditionConfig.Good;

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full border text-xs font-medium ${config.bg} ${config.text} ${config.border}`}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-current" />
      {condition}
    </span>
  );
}

