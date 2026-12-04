'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { UserRole } from '@/types/user';
import { USER_ROLES } from '@/lib/constants';
import { bookingStore, fetchBookingsFromApi } from '@/store/booking-store';
import { Booking } from '@/types/booking';
import BookingStatusBadge from '@/components/bookings/booking-status';
import { SearchIcon } from '@/components/ui/icons';
import { userApiService, ApiUser } from '@/services/user-api-service';

export default function AdminUsersPage() {
  const [mounted, setMounted] = useState(false);
  const [users, setUsers] = useState<ApiUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [bookings, setBookings] = useState<Booking[]>(() => bookingStore.getAll());
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState<UserRole | 'All'>('All');
  const [selectedUserForHistory, setSelectedUserForHistory] = useState<ApiUser | null>(null);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const loadUsers = async () => {
    setLoading(true);
    const data = await userApiService.getUsers({
      search,
      role: roleFilter,
    });
    setUsers(data);
    setLoading(false);
  };

  useEffect(() => {
    setMounted(true);
    fetchBookingsFromApi();
    loadUsers();

    const unsub = bookingStore.subscribe(() => setBookings(bookingStore.getAll()));
    return () => unsub();
  }, [roleFilter]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    loadUsers();
  };

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 3000);
  };

  const toggleUserStatus = async (user: ApiUser) => {
    const nextStatus = user.accountStatus === 'Active' ? 'Suspended' : 'Active';
    const ok = await userApiService.updateUserStatus(user._id, nextStatus);
    if (ok) {
      setUsers((prev) =>
        prev.map((u) => (u._id === user._id ? { ...u, accountStatus: nextStatus } : u))
      );
      showToast(`Account status for ${user.name} changed to ${nextStatus}.`);
    } else {
      showToast('Failed to update account status.');
    }
  };

  const getUserBookings = (userId: string, userEmail: string) => {
    return bookings.filter(
      (b) => b.userId === userId || b.userEmail?.toLowerCase() === userEmail?.toLowerCase()
    );
  };

  const filteredUsers = users.filter((u) => {
    const q = search.toLowerCase().trim();
    if (!q) return true;
    return (
      u.name?.toLowerCase().includes(q) ||
      u.email?.toLowerCase().includes(q) ||
      u.department?.toLowerCase().includes(q) ||
      u.studentOrEmployeeId?.toLowerCase().includes(q)
    );
  });

  if (!mounted) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-14 bg-slate-200/60 rounded-2xl w-1/3" />
        <div className="h-16 bg-slate-200/60 rounded-3xl" />
        <div className="h-64 bg-slate-200/60 rounded-3xl" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Toast Notification */}
      {toastMsg && (
        <div className="fixed top-6 right-6 z-50 bg-slate-900 text-white px-4 py-2.5 rounded-2xl shadow-xl border border-slate-700 text-xs font-bold animate-in fade-in duration-200">
          ✓ {toastMsg}
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            User Directory & Access Clearance
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Manage student borrowing privileges, faculty allocations, account clearance, and active reservation logs.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs font-bold text-slate-500 bg-white border border-slate-200 px-3 py-1.5 rounded-xl shadow-2xs">
            {users.length} Registered Accounts
          </span>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white p-5 rounded-3xl border border-slate-200/90 shadow-2xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="relative flex-1 max-w-md">
          <input
            type="text"
            placeholder="Search by name, campus email, ID, or department..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2 border border-slate-300 rounded-xl text-xs font-semibold text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
          />
          <div className="absolute left-3 top-2.5 text-slate-400 pointer-events-none">
            <SearchIcon size={15} />
          </div>
        </div>

        {/* Role Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto text-xs pb-1 md:pb-0">
          <button
            type="button"
            onClick={() => setRoleFilter('All')}
            className={`px-3 py-1.5 rounded-xl font-bold transition cursor-pointer whitespace-nowrap ${
              roleFilter === 'All'
                ? 'bg-blue-600 text-white shadow-2xs'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            All Roles
          </button>
          {USER_ROLES.map((role) => (
            <button
              key={role}
              type="button"
              onClick={() => setRoleFilter(role)}
              className={`px-3 py-1.5 rounded-xl font-bold transition cursor-pointer whitespace-nowrap ${
                roleFilter === role
                  ? 'bg-blue-600 text-white shadow-2xs'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {role}
            </button>
          ))}
        </div>
      </div>

      {/* Users Table */}
      <div className="bg-white rounded-3xl border border-slate-200/90 shadow-2xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-500 uppercase font-bold text-[11px] border-b border-slate-200 tracking-wider">
              <tr>
                <th className="px-5 py-3.5">User / Member</th>
                <th className="px-5 py-3.5">Identifier & Dept</th>
                <th className="px-5 py-3.5">Role</th>
                <th className="px-5 py-3.5 text-center">Total Bookings</th>
                <th className="px-5 py-3.5">Registered</th>
                <th className="px-5 py-3.5">Status</th>
                <th className="px-5 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700">
              {filteredUsers.length === 0 ? (
                <tr>
                  <td colSpan={7} className="p-16 text-center">
                    <div className="w-14 h-14 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center mx-auto mb-3 shadow-2xs">
                      <svg className="w-7 h-7" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
                      </svg>
                    </div>
                    <p className="text-sm font-extrabold text-slate-900">No Campus Members Found</p>
                    <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
                      There are no registered students, faculty, or staff accounts matching your filters under your university partition.
                    </p>
                  </td>
                </tr>
              ) : (
                filteredUsers.map((user) => {
                  const userBookingsList = getUserBookings(user._id, user.email);
                  const totalBookingsCount = userBookingsList.length;
                  const regDate = user.createdAt ? new Date(user.createdAt).toLocaleDateString() : 'N/A';

                  return (
                    <tr key={user._id} className="hover:bg-slate-50/60 transition-colors">
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full bg-blue-100 text-blue-700 font-bold flex items-center justify-center shrink-0">
                            {user.name ? user.name[0]?.toUpperCase() : 'U'}
                          </div>
                          <div>
                            <p className="font-bold text-slate-900 leading-snug">{user.name}</p>
                            <p className="text-[11px] text-slate-400">{user.email}</p>
                          </div>
                        </div>
                      </td>

                      <td className="px-5 py-4">
                        <p className="font-mono font-semibold text-slate-800">{user.studentOrEmployeeId || 'N/A'}</p>
                        <p className="text-[11px] text-slate-500 truncate max-w-[150px]">{user.department || 'General'}</p>
                      </td>

                      <td className="px-5 py-4">
                        <span
                          className={`text-[11px] font-bold px-2 py-0.5 rounded border ${
                            user.role === 'Admin'
                              ? 'bg-purple-50 text-purple-700 border-purple-200'
                              : user.role === 'Faculty'
                              ? 'bg-blue-50 text-blue-700 border-blue-200'
                              : user.role === 'Lab Assistant'
                              ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                              : 'bg-slate-100 text-slate-700 border-slate-200'
                          }`}
                        >
                          {user.role}
                        </span>
                      </td>

                      <td className="px-5 py-4 text-center">
                        <button
                          type="button"
                          onClick={() => setSelectedUserForHistory(user)}
                          className="font-mono font-extrabold text-blue-600 hover:underline cursor-pointer bg-blue-50 px-2 py-0.5 rounded border border-blue-200"
                        >
                          {totalBookingsCount} Bookings
                        </button>
                      </td>

                      <td className="px-5 py-4 text-slate-500">
                        {regDate}
                      </td>

                      <td className="px-5 py-4">
                        <span
                          className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${
                            user.accountStatus === 'Active'
                              ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                              : 'bg-rose-50 text-rose-700 border-rose-200'
                          }`}
                        >
                          <span
                            className={`w-1.5 h-1.5 rounded-full ${
                              user.accountStatus === 'Active' ? 'bg-emerald-500' : 'bg-rose-500'
                            }`}
                          />
                          {user.accountStatus}
                        </span>
                      </td>

                      <td className="px-5 py-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => setSelectedUserForHistory(user)}
                            className="px-2.5 py-1.5 border border-slate-300 hover:bg-slate-50 text-slate-700 text-xs font-bold rounded-lg transition shadow-2xs cursor-pointer"
                          >
                            History
                          </button>
                          <button
                            type="button"
                            onClick={() => toggleUserStatus(user)}
                            className={`px-2.5 py-1.5 text-xs font-bold rounded-lg transition cursor-pointer border ${
                              user.accountStatus === 'Active'
                                ? 'border-rose-200 text-rose-600 hover:bg-rose-50'
                                : 'border-emerald-200 text-emerald-600 hover:bg-emerald-50'
                            }`}
                          >
                            {user.accountStatus === 'Active' ? 'Suspend' : 'Activate'}
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* User Booking History Modal Drawer */}
      {selectedUserForHistory && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-150">
          <div className="bg-white rounded-3xl max-w-2xl w-full p-6 shadow-2xl border border-slate-200 space-y-4 animate-in zoom-in-95 duration-150 text-xs">
            <div className="flex items-start justify-between pb-3 border-b border-slate-100">
              <div>
                <span className="font-mono font-bold text-blue-600 bg-blue-50 px-2 py-0.5 rounded border border-blue-200">
                  {selectedUserForHistory.studentOrEmployeeId}
                </span>
                <h3 className="text-base font-extrabold text-slate-900 mt-1">
                  Booking History: {selectedUserForHistory.name}
                </h3>
                <p className="text-slate-500">{selectedUserForHistory.email}</p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedUserForHistory(null)}
                className="text-slate-400 hover:text-slate-600 text-lg font-bold p-1 cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div className="space-y-3 max-h-[400px] overflow-y-auto">
              {getUserBookings(selectedUserForHistory._id, selectedUserForHistory.email).length === 0 ? (
                <p className="text-center text-slate-400 py-8">
                  No reservations on file for this account.
                </p>
              ) : (
                getUserBookings(selectedUserForHistory._id, selectedUserForHistory.email).map((b) => (
                  <div
                    key={b.id}
                    className="p-3.5 rounded-2xl border border-slate-100 bg-slate-50/70 hover:bg-slate-100/70 transition flex items-center justify-between gap-3"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono font-bold text-blue-600">{b.bookingReference}</span>
                        <BookingStatusBadge status={b.status} />
                        <span className="text-slate-400">&bull; {b.category}</span>
                      </div>
                      <h4 className="font-bold text-slate-900 mt-0.5">{b.resourceName}</h4>
                      <p className="text-[11px] text-slate-500">
                        {b.date} ({b.startTime} - {b.endTime}) &bull; Qty: {b.quantity}
                      </p>
                    </div>

                    <Link
                      href={`/admin/bookings/${b.id}`}
                      className="px-3 py-1.5 bg-white border border-slate-200 hover:bg-slate-50 rounded-xl font-bold text-slate-700 shadow-2xs text-center shrink-0"
                    >
                      Inspect File &rarr;
                    </Link>
                  </div>
                ))
              )}
            </div>

            <div className="flex items-center justify-end pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setSelectedUserForHistory(null)}
                className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white font-bold rounded-xl cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
