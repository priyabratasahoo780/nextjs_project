'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Resource } from '../../types/resource';
import { HeartIcon } from '../ui/icons';

interface ResourceCardProps {
  resource: Resource;
  isAdmin?: boolean;
  onEdit?: (resource: Resource) => void;
  onDelete?: (resource: Resource) => void;
  onQuickBook?: (resource: Resource) => void;
}

export function renderCategoryIcon(category: string) {
  const cat = (category || '').toLowerCase();
  if (cat.includes('camera')) {
    return (
      <svg className="w-3.5 h-3.5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
        <path strokeLinecap="round" strokeLinejoin="round" d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
        <path strokeLinecap="round" strokeLinejoin="round" d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
      </svg>
    );
  }
  if (cat.includes('laptop')) {
    return (
      <svg className="w-3.5 h-3.5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
        <path strokeLinecap="round" strokeLinejoin="round" d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
      </svg>
    );
  }
  if (cat.includes('projector')) {
    return (
      <svg className="w-3.5 h-3.5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
        <rect x="2" y="6" width="14" height="12" rx="2" strokeLinecap="round" strokeLinejoin="round" />
        <path strokeLinecap="round" strokeLinejoin="round" d="M22 8l-6 4 6 4V8z" />
        <circle cx="8" cy="12" r="2" />
      </svg>
    );
  }
  if (cat.includes('meeting') || cat.includes('room')) {
    return (
      <svg className="w-3.5 h-3.5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
        <path strokeLinecap="round" strokeLinejoin="round" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
      </svg>
    );
  }
  if (cat.includes('lab') || cat.includes('science')) {
    return (
      <svg className="w-3.5 h-3.5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
        <path strokeLinecap="round" strokeLinejoin="round" d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" />
      </svg>
    );
  }
  return (
    <svg className="w-3.5 h-3.5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
      <path strokeLinecap="round" strokeLinejoin="round" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
    </svg>
  );
}

export function getCategoryBadgeLabel(category: string): string {
  const cat = (category || '').toLowerCase();
  if (cat.includes('camera')) return 'Camera';
  if (cat.includes('laptop')) return 'Laptop';
  if (cat.includes('projector')) return 'Projector';
  if (cat.includes('meeting') || cat.includes('room')) return 'Meeting Room';
  if (cat.includes('lab') || cat.includes('science')) return 'Laboratory';
  if (cat.includes('sport')) return 'Sports Equipment';
  return category || 'Resource';
}

export default function ResourceCard({
  resource,
  isAdmin = false,
  onEdit,
  onDelete,
  onQuickBook,
}: ResourceCardProps) {
  const [isFavorite, setIsFavorite] = useState(false);
  const catLabel = getCategoryBadgeLabel(resource.category);

  const toggleFavorite = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsFavorite(!isFavorite);
  };

  return (
    <div className="bg-white rounded-2xl border border-[#E7E8F1] p-4 flex flex-col justify-between shadow-xs hover:shadow-md hover:border-[#6338E8]/40 transition-all duration-200 group">
      <div>
        {/* Resource Image with studio background & Heart Icon */}
        <div className="relative h-44 w-full rounded-xl overflow-hidden bg-[#F8F9FD] flex items-center justify-center p-3">
          {resource.imageUrl ? (
            <img
              src={resource.imageUrl}
              alt={resource.name}
              className="max-h-full max-w-full object-contain group-hover:scale-105 transition-transform duration-300"
            />
          ) : (
            <div className="w-12 h-12 text-slate-300 flex items-center justify-center">
              <svg className="w-10 h-10" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.5">
                <path strokeLinecap="round" strokeLinejoin="round" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
              </svg>
            </div>
          )}

          {/* Top-Right Favorite Heart Icon */}
          <button
            type="button"
            onClick={toggleFavorite}
            title={isFavorite ? 'Remove from favorites' : 'Add to favorites'}
            className="absolute top-2.5 right-2.5 w-7 h-7 rounded-full bg-white/90 hover:bg-white flex items-center justify-center shadow-xs border border-[#E7E8F1] transition cursor-pointer"
          >
            <HeartIcon
              size={14}
              fill={isFavorite ? '#EF4444' : 'none'}
              className={`transition-colors ${
                isFavorite ? 'text-[#EF4444]' : 'text-slate-600 hover:text-slate-900'
              }`}
            />
          </button>
        </div>

        {/* Resource Info */}
        <div className="mt-3.5 space-y-2">
          {/* Resource Name */}
          <h3 className="font-extrabold text-[#171B35] text-base leading-snug line-clamp-1 group-hover:text-[#6338E8] transition-colors">
            {resource.name}
          </h3>

          {/* Category Badge with Vector SVG Icon (NO EMOJI) */}
          <div>
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-lg bg-[#EDE9FE] text-[#6338E8] text-[11px] font-bold">
              {renderCategoryIcon(resource.category)}
              <span>{catLabel}</span>
            </span>
          </div>

          {/* Location with SVG Pin (NO EMOJI) */}
          <div className="flex items-center gap-1.5 text-xs text-[#737995] font-medium pt-0.5">
            <svg className="w-3.5 h-3.5 text-[#737995] shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
              <path strokeLinecap="round" strokeLinejoin="round" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
              <path strokeLinecap="round" strokeLinejoin="round" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
            <span className="truncate">{resource.location}</span>
          </div>

          {/* Availability Status with Green Dot (NO EMOJI) */}
          <div className="flex items-center gap-1.5 text-xs font-bold text-[#171B35] pt-0.5">
            <span className={`w-2 h-2 rounded-full shrink-0 ${
              resource.availableQuantity > 0 ? 'bg-emerald-500' : 'bg-rose-500'
            }`} />
            <span>
              Available: {resource.availableQuantity} / {resource.totalQuantity}
            </span>
          </div>
        </div>
      </div>

      {/* Action Area */}
      <div className="mt-4 pt-2">
        {isAdmin ? (
          <div className="flex items-center gap-2">
            <Link
              href={`/admin/resources/${resource.id}`}
              className="flex-1 py-2 text-center rounded-xl border border-[#6338E8] text-[#6338E8] hover:bg-[#6338E8] hover:text-white font-bold text-xs transition"
            >
              Details
            </Link>
            {onEdit && (
              <button
                type="button"
                onClick={() => onEdit(resource)}
                className="px-3 py-2 bg-slate-100 hover:bg-slate-200 text-[#171B35] text-xs font-bold rounded-xl transition cursor-pointer"
              >
                Edit
              </button>
            )}
            {onDelete && (
              <button
                type="button"
                onClick={() => onDelete(resource)}
                className="px-3 py-2 border border-rose-200 text-rose-600 hover:bg-rose-50 text-xs font-bold rounded-xl transition cursor-pointer"
              >
                Delete
              </button>
            )}
          </div>
        ) : (
          <div>
            {onQuickBook ? (
              <button
                type="button"
                onClick={() => onQuickBook(resource)}
                className="w-full py-2 px-4 rounded-xl border border-[#6338E8] text-[#6338E8] hover:bg-[#6338E8] hover:text-white font-bold text-xs transition-colors duration-200 text-center block shadow-2xs cursor-pointer"
              >
                Book Now
              </button>
            ) : (
              <Link
                href={`/bookings/new?resourceId=${resource.id}`}
                className="w-full py-2 px-4 rounded-xl border border-[#6338E8] text-[#6338E8] hover:bg-[#6338E8] hover:text-white font-bold text-xs transition-colors duration-200 text-center block shadow-2xs cursor-pointer"
              >
                Book Now
              </Link>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
