'use client';

import React from 'react';
import Link from 'next/link';
import { Booking } from '../../types/booking';
import BookingStatusBadge from './booking-status';
import { SearchIcon } from '../ui/icons';

interface BookingTableProps {
  bookings: Booking[];
  isAdmin?: boolean;
  onCancel?: (id: string) => void;
  onApprove?: (id: string) => void;
  onReject?: (id: string) => void;
}

export default function BookingTable({
  bookings,
  isAdmin = false,
  onCancel,
  onApprove,
  onReject,
}: BookingTableProps) {
  if (bookings.length === 0) {
    return (
      <div className="bg-white p-12 text-center rounded-2xl border border-slate-200/90 shadow-2xs">
        <div className="inline-flex p-3 rounded-full bg-blue-50 text-blue-600 mb-3">
          <SearchIcon size={24} />
        </div>
        <h4 className="font-bold text-slate-800 text-sm">No reservations found</h4>
        <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
          No bookings match your current search, status, or date filter parameters.
        </p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-2xl border border-slate-200/90 shadow-2xs overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="bg-slate-50 text-slate-500 uppercase font-bold text-[11px] border-b border-slate-200 tracking-wider">
            <tr>
              <th className="px-5 py-3.5">Reference</th>
              <th className="px-5 py-3.5">Equipment / Resource</th>
              {isAdmin && <th className="px-5 py-3.5">Requester</th>}
              <th className="px-5 py-3.5">Scheduled Slot</th>
              <th className="px-5 py-3.5">Units</th>
              <th className="px-5 py-3.5">Status</th>
              <th className="px-5 py-3.5 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-slate-700">
            {bookings.map((item) => {
              const canCancel =
                (item.status === 'Pending' || item.status === 'Approved') && !item.issuedAt;

              return (
                <tr key={item.id} className="hover:bg-slate-50/60 transition-colors">
                  <td className="px-5 py-3.5">
                    <span className="font-mono font-bold text-blue-600 bg-blue-50 px-2 py-0.5 rounded border border-blue-200">
                      {item.bookingReference}
                    </span>
                    <span className="block text-[10px] text-slate-400 mt-0.5">
                      {new Date(item.createdAt).toLocaleDateString()}
                    </span>
                  </td>

                  <td className="px-5 py-3.5">
                    <div className="flex items-center gap-3">
                      {item.resourceImageUrl && (
                        <img
                          src={item.resourceImageUrl}
                          alt={item.resourceName}
                          className="w-10 h-10 rounded-lg object-cover border border-slate-200 shrink-0 shadow-2xs hidden md:block"
                        />
                      )}
                      <div>
                        <p className="font-bold text-slate-900 leading-snug">{item.resourceName}</p>
                        <p className="text-[11px] text-slate-400">
                          {item.category} &bull; {item.location}
                        </p>
                      </div>
                    </div>
                  </td>

                  {isAdmin && (
                    <td className="px-5 py-3.5">
                      <p className="font-bold text-slate-900">{item.userName}</p>
                      <p className="text-[11px] text-slate-400 truncate max-w-[140px]">{item.userEmail}</p>
                    </td>
                  )}

                  <td className="px-5 py-3.5">
                    <p className="font-bold text-slate-800">{item.date}</p>
                    <p className="text-[11px] text-slate-500 font-medium">
                      {item.startTime} - {item.endTime}
                    </p>
                  </td>

                  <td className="px-5 py-3.5 font-bold text-slate-800">
                    {item.quantity} Unit(s)
                  </td>

                  <td className="px-5 py-3.5">
                    <BookingStatusBadge status={item.status} />
                  </td>

                  <td className="px-5 py-3.5 text-right">
                    <div className="flex items-center justify-end gap-1.5">
                      <Link
                        href={isAdmin ? `/admin/bookings/${item.id}` : `/bookings/${item.id}`}
                        className="px-2.5 py-1.5 border border-slate-300 hover:bg-slate-50 text-slate-700 text-xs font-semibold rounded-lg transition shadow-2xs"
                      >
                        Inspect
                      </Link>

                      {canCancel && onCancel && (
                        <button
                          type="button"
                          onClick={() => onCancel(item.id)}
                          className="px-2.5 py-1.5 border border-rose-200 text-rose-600 hover:bg-rose-50 text-xs font-semibold rounded-lg transition cursor-pointer"
                        >
                          Cancel
                        </button>
                      )}

                      {isAdmin && item.status === 'Pending' && onApprove && (
                        <button
                          type="button"
                          onClick={() => onApprove(item.id)}
                          className="px-2.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold rounded-lg shadow-2xs cursor-pointer"
                        >
                          Approve
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
