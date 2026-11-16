import React from 'react';
import Link from 'next/link';
import BookingStatus, { BookingStatusType } from './booking-status';

export interface BookingRow {
  id: string;
  userName?: string;
  department?: string;
  resourceTitle: string;
  category: string;
  location: string;
  date: string;
  timeSlot: string;
  status: BookingStatusType;
}

interface BookingTableProps {
  bookings: BookingRow[];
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
      <div className="bg-white p-12 text-center rounded-xl border border-slate-200">
        <p className="text-slate-500 text-sm">No reservations found.</p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50 text-slate-500 text-xs uppercase font-semibold border-b border-slate-200">
            <tr>
              <th className="px-6 py-3.5">ID</th>
              {isAdmin && <th className="px-6 py-3.5">User</th>}
              <th className="px-6 py-3.5">Resource</th>
              <th className="px-6 py-3.5">Date & Time</th>
              <th className="px-6 py-3.5">Status</th>
              <th className="px-6 py-3.5 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {bookings.map((item) => (
              <tr key={item.id} className="hover:bg-slate-50/50 transition">
                <td className="px-6 py-4 font-mono text-xs font-semibold text-slate-500">
                  {item.id}
                </td>

                {isAdmin && (
                  <td className="px-6 py-4">
                    <p className="font-semibold text-slate-900">{item.userName || 'Anonymous'}</p>
                    <p className="text-xs text-slate-400">{item.department}</p>
                  </td>
                )}

                <td className="px-6 py-4">
                  <p className="font-semibold text-slate-900">{item.resourceTitle}</p>
                  <p className="text-xs text-slate-400">{item.location} • {item.category}</p>
                </td>

                <td className="px-6 py-4 text-xs text-slate-600">
                  <p className="font-medium text-slate-800">{item.date}</p>
                  <p className="text-slate-500">{item.timeSlot}</p>
                </td>

                <td className="px-6 py-4">
                  <BookingStatus status={item.status} />
                </td>

                <td className="px-6 py-4 text-right space-x-2">
                  <Link
                    href={isAdmin ? `/admin/bookings/${item.id}` : `/bookings/${item.id}`}
                    className="text-xs font-semibold text-blue-600 hover:text-blue-800"
                  >
                    View
                  </Link>

                  {isAdmin && item.status === 'Pending' && onApprove && (
                    <button
                      onClick={() => onApprove(item.id)}
                      className="text-xs font-semibold text-emerald-600 hover:text-emerald-800 cursor-pointer"
                    >
                      Approve
                    </button>
                  )}

                  {isAdmin && item.status === 'Pending' && onReject && (
                    <button
                      onClick={() => onReject(item.id)}
                      className="text-xs font-semibold text-rose-600 hover:text-rose-800 cursor-pointer"
                    >
                      Reject
                    </button>
                  )}

                  {!isAdmin && (item.status === 'Confirmed' || item.status === 'Pending') && onCancel && (
                    <button
                      onClick={() => onCancel(item.id)}
                      className="text-xs font-semibold text-red-600 hover:text-red-800 cursor-pointer"
                    >
                      Cancel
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

