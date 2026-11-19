'use client';

import React, { useState } from 'react';
import { QrCodeIcon } from '@/components/ui/icons';

interface QRCodeBadgeProps {
  reference: string;
  size?: number;
  showText?: boolean;
}

export default function QRCodeBadge({ reference, size = 120, showText = true }: QRCodeBadgeProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard?.writeText(reference);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="flex flex-col items-center bg-white p-3 rounded-2xl border border-slate-200 shadow-2xs text-center select-none">
      <div
        style={{ width: size, height: size }}
        className="bg-slate-900 rounded-xl p-2.5 flex flex-col justify-between items-center text-white relative group cursor-pointer"
        onClick={handleCopy}
        title="Click to copy issue token"
      >
        {/* Generative QR Matrix representation */}
        <div className="w-full h-full grid grid-cols-5 grid-rows-5 gap-1 p-0.5">
          <div className="bg-white rounded-xs" />
          <div className="bg-white rounded-xs" />
          <div className="bg-white rounded-xs" />
          <div className="bg-slate-900" />
          <div className="bg-white rounded-xs" />

          <div className="bg-white rounded-xs" />
          <div className="bg-slate-900" />
          <div className="bg-white rounded-xs" />
          <div className="bg-white rounded-xs" />
          <div className="bg-white rounded-xs" />

          <div className="bg-white rounded-xs" />
          <div className="bg-white rounded-xs" />
          <div className="bg-slate-900" />
          <div className="bg-white rounded-xs" />
          <div className="bg-slate-900" />

          <div className="bg-slate-900" />
          <div className="bg-white rounded-xs" />
          <div className="bg-white rounded-xs" />
          <div className="bg-white rounded-xs" />
          <div className="bg-white rounded-xs" />

          <div className="bg-white rounded-xs" />
          <div className="bg-white rounded-xs" />
          <div className="bg-white rounded-xs" />
          <div className="bg-slate-900" />
          <div className="bg-white rounded-xs" />
        </div>

        <div className="absolute inset-0 bg-blue-600/90 rounded-xl opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-xs font-bold text-white">
          {copied ? 'Copied!' : 'Copy Code'}
        </div>
      </div>

      {showText && (
        <div className="mt-2 text-center">
          <div className="flex items-center justify-center gap-1.5 text-xs font-mono font-bold text-slate-800">
            <QrCodeIcon size={13} className="text-blue-600" />
            <span>{reference}</span>
          </div>
          <p className="text-[10px] text-slate-400 mt-0.5">Asset Checkout Token</p>
        </div>
      )}
    </div>
  );
}
