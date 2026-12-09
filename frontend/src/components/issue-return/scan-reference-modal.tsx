'use client';

import React, { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { QrCodeIcon, SearchIcon, AlertTriangleIcon } from '@/components/ui/icons';

interface ScanReferenceModalProps {
  isOpen: boolean;
  mode: 'issue' | 'return';
  onClose: () => void;
  onResolveReference: (code: string) => string | null;
  quickReferences?: { ref: string; label: string }[];
}

export default function ScanReferenceModal({
  isOpen,
  mode,
  onClose,
  onResolveReference,
  quickReferences = [],
}: ScanReferenceModalProps) {
  const [inputCode, setInputCode] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [cameraActive, setCameraActive] = useState(false);
  const [cameraMessage, setCameraMessage] = useState<string | null>(null);

  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const rafRef = useRef<number | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const stopCamera = () => {
    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    setCameraActive(false);
  };

  useEffect(() => {
    if (isOpen) {
      setInputCode('');
      setError(null);
      setCameraMessage(null);
      setTimeout(() => inputRef.current?.focus(), 80);
    } else {
      stopCamera();
    }
    return () => stopCamera();
  }, [isOpen]);

  const extractReference = (raw: string): string => {
    const trimmed = raw.trim();
    const match = trimmed.match(/(?:RHB|ISS|BK)-\d{4}-[A-Z0-9]+/i);
    if (match) return match[0].toUpperCase();
    return trimmed;
  };

  const handleSubmitCode = (rawCode: string) => {
    const cleaned = extractReference(rawCode);
    if (!cleaned) {
      setError('Please scan or enter a valid booking/issue reference code.');
      return;
    }
    const err = onResolveReference(cleaned);
    if (err) {
      setError(err);
    } else {
      stopCamera();
      onClose();
    }
  };

  const handleStartCamera = async () => {
    setError(null);
    setCameraMessage(null);

    if (typeof window === 'undefined' || !navigator.mediaDevices?.getUserMedia) {
      setCameraMessage('Camera access is not supported in this browser. Use a USB scanner or enter code manually.');
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment' },
      });
      streamRef.current = stream;
      setCameraActive(true);

      setTimeout(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.play().catch(() => {});
        }
      }, 50);

      // Native BarcodeDetector API check (available in Chrome / Edge)
      const BarcodeDetectorCtor = (window as unknown as {
        BarcodeDetector?: new (opts: { formats: string[] }) => {
          detect: (src: ImageBitmapSource) => Promise<{ rawValue: string }[]>;
        };
      }).BarcodeDetector;

      if (!BarcodeDetectorCtor) {
        setCameraMessage(
          'Live camera preview active, but native QR auto-decoding requires Chrome/Edge. You can paste/type the code below.'
        );
        return;
      }

      const detector = new BarcodeDetectorCtor({ formats: ['qr_code', 'code_128', 'code_39'] });
      const scanLoop = async () => {
        if (!videoRef.current || !streamRef.current) return;
        try {
          if (videoRef.current.readyState >= 2) {
            const barcodes = await detector.detect(videoRef.current);
            if (barcodes.length > 0 && barcodes[0].rawValue) {
              const found = barcodes[0].rawValue;
              setInputCode(found);
              handleSubmitCode(found);
              return;
            }
          }
        } catch {
          // continue scanning
        }
        rafRef.current = requestAnimationFrame(scanLoop);
      };
      rafRef.current = requestAnimationFrame(scanLoop);
    } catch {
      setCameraMessage('Unable to access camera. Check browser camera permissions or enter the reference manually.');
    }
  };

  const handleUploadQrImage = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError(null);
    setCameraMessage(null);

    const BarcodeDetectorCtor = (window as unknown as {
      BarcodeDetector?: new (opts: { formats: string[] }) => {
        detect: (src: ImageBitmapSource) => Promise<{ rawValue: string }[]>;
      };
    }).BarcodeDetector;

    if (!BarcodeDetectorCtor) {
      setError('Browser does not support image QR decoding. Please type or paste the reference code.');
      return;
    }

    try {
      const bitmap = await createImageBitmap(file);
      const detector = new BarcodeDetectorCtor({ formats: ['qr_code', 'code_128', 'code_39'] });
      const barcodes = await detector.detect(bitmap);
      if (barcodes.length > 0 && barcodes[0].rawValue) {
        const val = barcodes[0].rawValue;
        setInputCode(val);
        handleSubmitCode(val);
      } else {
        setError('No readable QR code detected in the uploaded image.');
      }
    } catch {
      setError('Could not decode uploaded QR image.');
    }
  };

  if (!isOpen || typeof document === 'undefined') return null;

  return createPortal(
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-[#0F1226]/60 backdrop-blur-sm p-3 sm:p-5 animate-modal-backdrop">
      <div className="bg-white rounded-3xl max-w-lg w-full max-h-[90vh] flex flex-col shadow-[0_24px_70px_rgba(23,26,53,0.32)] border border-[#DDD6FE]/80 overflow-hidden animate-modal-panel">
        {/* Header */}
        <div className="bg-gradient-to-r from-[#171A35] via-[#2B2058] to-[#5B32E8] text-white p-5 sm:p-6 flex items-start justify-between shrink-0">
          <div>
            <div className="flex items-center gap-2 text-[#A5B4FC] text-xs font-bold uppercase tracking-wider">
              <QrCodeIcon size={16} />
              <span>{mode === 'issue' ? 'Checkout QR Scanner' : 'Check-in QR Scanner'}</span>
            </div>
            <h2 className="text-lg sm:text-xl font-extrabold mt-1">
              {mode === 'issue'
                ? 'Scan Booking Reference to Issue'
                : 'Scan Issue / Booking Ref for Return'}
            </h2>
            <p className="text-xs text-slate-300 mt-0.5">
              Use camera QR scan, upload pass QR, or hardware barcode scanner.
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              stopCamera();
              onClose();
            }}
            className="text-slate-400 hover:text-white rounded-xl p-1.5 transition cursor-pointer"
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>

        <div className="flex-1 overflow-y-auto overscroll-contain p-5 sm:p-6 space-y-5">
          {error && (
            <div className="p-3.5 bg-rose-50 border border-rose-200 rounded-2xl text-rose-700 text-xs font-semibold flex items-center gap-2">
              <AlertTriangleIcon size={16} className="shrink-0 text-rose-600" />
              <span>{error}</span>
            </div>
          )}

          {cameraMessage && (
            <div className="p-3 bg-amber-50 border border-amber-200 rounded-2xl text-amber-800 text-xs font-medium">
              {cameraMessage}
            </div>
          )}

          {/* Camera Preview Box */}
          {cameraActive && (
            <div className="relative rounded-2xl overflow-hidden bg-slate-900 border border-slate-200 aspect-video flex items-center justify-center">
              <video ref={videoRef} className="w-full h-full object-cover" muted playsInline />
              <div className="absolute inset-0 pointer-events-none border-2 border-[#8B5CF6]/70 m-8 rounded-2xl" />
              <button
                type="button"
                onClick={stopCamera}
                className="absolute bottom-3 right-3 px-3 py-1.5 bg-slate-900/80 text-white text-xs font-bold rounded-xl hover:bg-slate-900 cursor-pointer"
              >
                Stop Camera
              </button>
            </div>
          )}

          {/* Scanner Action Buttons */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <button
              type="button"
              onClick={cameraActive ? stopCamera : handleStartCamera}
              className={`px-4 py-2.5 rounded-xl text-xs font-bold border transition flex items-center justify-center gap-2 cursor-pointer ${
                cameraActive
                  ? 'bg-rose-50 border-rose-200 text-rose-700 hover:bg-rose-100'
                  : 'bg-[#EDE9FE]/70 border-[#DDD6FE] text-[#6338E8] hover:bg-[#EDE9FE]'
              }`}
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                <path strokeLinecap="round" strokeLinejoin="round" d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
                <circle cx="12" cy="13" r="3" />
              </svg>
              <span>{cameraActive ? 'Close Live Scanner' : 'Open Camera QR Scan'}</span>
            </button>

            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="px-4 py-2.5 rounded-xl text-xs font-bold border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-700 transition flex items-center justify-center gap-2 cursor-pointer"
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                <path strokeLinecap="round" strokeLinejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
              </svg>
              <span>Upload QR Image</span>
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleUploadQrImage}
              className="hidden"
            />
          </div>

          {/* Direct Scanner / Manual Input */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSubmitCode(inputCode);
            }}
            className="space-y-2"
          >
            <label className="block text-xs font-bold text-[#171B35]">
              Scan Barcode Input or Type Reference Code *
            </label>
            <div className="flex gap-2">
              <div className="relative flex-1">
                <SearchIcon size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  ref={inputRef}
                  type="text"
                  value={inputCode}
                  onChange={(e) => {
                    setInputCode(e.target.value);
                    setError(null);
                  }}
                  placeholder={mode === 'issue' ? 'e.g. RHB-2026-00126' : 'e.g. ISS-2026-10421 or RHB-...'}
                  className="w-full pl-10 pr-3 py-2.5 bg-[#F5F6FC] border border-[#E7E8F1] rounded-xl text-xs font-mono font-bold text-[#171B35] focus:bg-white focus:border-[#6338E8] focus:outline-hidden"
                />
              </div>
              <button
                type="submit"
                className="px-4 py-2.5 bg-[#6338E8] hover:bg-[#5228D3] text-white text-xs font-bold rounded-xl shadow-xs transition cursor-pointer shrink-0"
              >
                Lookup &amp; Open
              </button>
            </div>
          </form>

          {/* Quick Click Active References */}
          {quickReferences.length > 0 && (
            <div className="space-y-2 pt-2 border-t border-slate-100">
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                Active Queue References (Quick Select)
              </p>
              <div className="flex flex-wrap gap-1.5 max-h-28 overflow-y-auto">
                {quickReferences.slice(0, 6).map((item) => (
                  <button
                    key={item.ref}
                    type="button"
                    onClick={() => handleSubmitCode(item.ref)}
                    className="px-2.5 py-1 bg-slate-50 hover:bg-[#EDE9FE] border border-slate-200 hover:border-[#6338E8] rounded-lg text-[11px] font-mono font-bold text-slate-700 hover:text-[#6338E8] transition cursor-pointer"
                    title={item.label}
                  >
                    {item.ref}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>,
    document.body
  );
}
