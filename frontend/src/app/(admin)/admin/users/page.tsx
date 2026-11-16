'use client';

import React, { useState } from 'react';

interface UserRecord {
  id: string;
  name: string;
  email: string;
  role: 'Student' | 'Faculty' | 'Lab Assistant' | 'Admin';
  department: string;
  activeBookings: number;
  allowanceUsed: string;
  status: 'Active' | 'Suspended';
}

const mockUsers: UserRecord[] = [
  {
    id: 'USR-8842',
    name: 'John Doe',
    email: 'john.doe@university.edu',
    role: 'Student',
    department: 'Computer Science',
    activeBookings: 2,
    allowanceUsed: '16 / 20 hrs',
    status: 'Active',
  },
  {
    id: 'USR-7731',
    name: 'Sarah Jenkins',
    email: 'sarah.j@university.edu',
    role: 'Student',
    department: 'Media & Design',
    activeBookings: 1,
    allowanceUsed: '8 / 20 hrs',
    status: 'Active',
  },
  {
    id: 'USR-3109',
    name: 'Prof. David Miller',
    email: 'd.miller@university.edu',
    role: 'Faculty',
    department: 'Civil Engineering',
    activeBookings: 1,
    allowanceUsed: '12 / 40 hrs',
    status: 'Active',
  },
  {
    id: 'USR-2240',
    name: 'Alex Chen',
    email: 'alex.chen@university.edu',
    role: 'Student',
    department: 'Robotics Guild',
    activeBookings: 0,
    allowanceUsed: '20 / 20 hrs',
    status: 'Suspended',
  },
];

export default function AdminUsersPage() {
  const [users, setUsers] = useState<UserRecord[]>(mockUsers);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('All');

  const filtered = users.filter((u) => {
    const matchesSearch =
      u.name.toLowerCase().includes(search.toLowerCase()) ||
      u.email.toLowerCase().includes(search.toLowerCase()) ||
      u.id.toLowerCase().includes(search.toLowerCase());
    const matchesRole = roleFilter === 'All' || u.role === roleFilter;
    return matchesSearch && matchesRole;
  });

  const toggleUserStatus = (id: string) => {
    setUsers((prev) =>
      prev.map((u) =>
        u.id === id ? { ...u, status: u.status === 'Active' ? 'Suspended' : 'Active' } : u
      )
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">User & Permission Accounts</h1>
          <p className="text-sm text-slate-500 mt-1">
            Manage student allowances, faculty privileges, and account standing.
          </p>
        </div>
      </div>

      {/* Filter and Search */}
      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <input
          type="text"
          placeholder="Search by name, institutional email, or ID..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="px-3.5 py-2 border border-slate-300 rounded-lg text-sm placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 max-w-sm w-full"
        />

        <div className="flex items-center gap-2">
          {['All', 'Student', 'Faculty', 'Lab Assistant'].map((role) => (
            <button
              key={role}
              onClick={() => setRoleFilter(role)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition cursor-pointer ${
                roleFilter === role
                  ? 'bg-blue-600 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {role}
            </button>
          ))}
        </div>
      </div>

      {/* Users Table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-slate-500 text-xs uppercase font-semibold border-b border-slate-200">
              <tr>
                <th className="px-6 py-3.5">User ID</th>
                <th className="px-6 py-3.5">User Details</th>
                <th className="px-6 py-3.5">Role & Department</th>
                <th className="px-6 py-3.5">Active Bookings</th>
                <th className="px-6 py-3.5">Quota Usage</th>
                <th className="px-6 py-3.5">Account Status</th>
                <th className="px-6 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((user) => (
                <tr key={user.id} className="hover:bg-slate-50/50 transition">
                  <td className="px-6 py-4 font-mono text-xs font-semibold text-slate-500">
                    {user.id}
                  </td>
                  <td className="px-6 py-4">
                    <p className="font-semibold text-slate-900">{user.name}</p>
                    <p className="text-xs text-slate-400">{user.email}</p>
                  </td>
                  <td className="px-6 py-4 text-xs">
                    <span className="font-semibold text-slate-800">{user.role}</span>
                    <p className="text-slate-400">{user.department}</p>
                  </td>
                  <td className="px-6 py-4 text-xs font-medium text-slate-700">
                    {user.activeBookings} ongoing
                  </td>
                  <td className="px-6 py-4 text-xs font-mono text-slate-600">
                    {user.allowanceUsed}
                  </td>
                  <td className="px-6 py-4">
                    <span
                      className={`text-xs px-2.5 py-0.5 rounded-full font-medium border ${
                        user.status === 'Active'
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                          : 'bg-red-50 text-red-700 border-red-200'
                      }`}
                    >
                      {user.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <button
                      onClick={() => toggleUserStatus(user.id)}
                      className={`text-xs font-semibold cursor-pointer ${
                        user.status === 'Active'
                          ? 'text-red-600 hover:text-red-800'
                          : 'text-emerald-600 hover:text-emerald-800'
                      }`}
                    >
                      {user.status === 'Active' ? 'Suspend' : 'Reactivate'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

