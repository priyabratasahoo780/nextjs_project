'use client';

import React, { useState, useEffect } from 'react';
import QRCode from 'qrcode';
import { QrCodeIcon } from '@/components/ui/icons';

interface QRCodeBadgeProps {
  reference: string;
  size?: number;
  showText?: boolean;
  label?: string;
  allowDownload?: boolean;
}

export default function QRCodeBadge({
  reference,
  size = 120,
  showText = true,
  label = 'Verification Pass',
  allowDownload = true,
}: QRCodeBadgeProps) {
  const [qrDataUrl, setQrDataUrl] = useState<string>('');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    let active = true;
    if (!reference) return;

    QRCode.toDataURL(reference, {
      width: Math.max(size * 2, 240),
      margin: 2,
      errorCorrectionLevel: 'M',
      color: {
        dark: '#0F172A',
        light: '#FFFFFF',
      },
    })
      .then((url) => {
        if (active) setQrDataUrl(url);
      })
      .catch(() => {
        if (active) setQrDataUrl('');
      });

    return () => {
      active = false;
    };
  }, [reference, size]);

  const handleCopy = () => {
    navigator.clipboard?.writeText(reference);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!qrDataUrl) return;
    const a = document.createElement('a');
    a.href = qrDataUrl;
    a.download = `${reference}-qr.png`;
    a.click();
  };

  return (
    <div className="flex flex-col items-center bg-white p-3 rounded-2xl border border-slate-200 shadow-2xs text-center select-none">
      <div
        style={{ width: size, height: size }}
        className="bg-white rounded-xl border border-slate-200 p-1.5 flex items-center justify-center relative group cursor-pointer overflow-hidden"
        onClick={handleCopy}
        title="Click to copy reference code"
      >
        {qrDataUrl ? (
          <img
            src={qrDataUrl}
            alt={`QR Code for ${reference}`}
            className="w-full h-full object-contain rounded-lg"
          />
        ) : (
          <div className="w-full h-full bg-slate-100 rounded-lg animate-pulse flex items-center justify-center text-slate-400">
            <QrCodeIcon size={24} />
          </div>
        )}

        <div className="absolute inset-0 bg-[#6338E8]/90 rounded-xl opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-xs font-bold text-white">
          {copied ? 'Copied!' : 'Copy Code'}
        </div>
      </div>

      {showText && (
        <div className="mt-2 text-center space-y-1">
          <div className="flex items-center justify-center gap-1.5 text-xs font-mono font-bold text-slate-800">
            <QrCodeIcon size={13} className="text-[#6338E8]" />
            <span>{reference}</span>
          </div>
          <p className="text-[10px] text-slate-400">{label}</p>
          {allowDownload && qrDataUrl && (
            <button
              type="button"
              onClick={handleDownload}
              className="text-[10px] font-bold text-[#6338E8] hover:underline cursor-pointer inline-flex items-center gap-1"
            >
              <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                <path strokeLinecap="round" strokeLinejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
              </svg>
              <span>Download QR</span>
            </button>
          )}
        </div>
      )}
    </div>
  );
}
