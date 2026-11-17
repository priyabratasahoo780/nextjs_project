'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  DashboardIcon,
  ResourcesIcon,
  BookingsIcon,
  InventoryIcon,
  IssueReturnIcon,
  CalendarIcon,
  UsersIcon,
  AnalyticsIcon,
  SettingsIcon,
} from '@/components/ui/icons';

export interface NavItem {
  label: string;
  href: string;
  icon: React.ComponentType<{ size?: number; className?: string }>;
  badge?: string | number;
}

interface SidebarProps {
  navItems?: NavItem[];
  title?: string;
  subtitle?: string;
}

const defaultAdminNav: NavItem[] = [
  { label: 'Dashboard', href: '/admin/dashboard', icon: DashboardIcon },
  { label: 'Resources', href: '/admin/resources', icon: ResourcesIcon },
  { label: 'Bookings', href: '/admin/bookings', icon: BookingsIcon },
  { label: 'Inventory', href: '/admin/inventory', icon: InventoryIcon },
  { label: 'Issue & Return', href: '/admin/issue-return', icon: IssueReturnIcon },
  { label: 'Calendar', href: '/admin/calendar', icon: CalendarIcon },
  { label: 'Users', href: '/admin/users', icon: UsersIcon },
  { label: 'Analytics', href: '/admin/analytics', icon: AnalyticsIcon },
  { label: 'Settings', href: '/admin/settings', icon: SettingsIcon },
];

export default function Sidebar({
  navItems = defaultAdminNav,
  title = 'ResourceHub',
  subtitle = 'ADMIN PORTAL',
}: SidebarProps) {
  const pathname = usePathname();

  return (
    <aside className="w-64 bg-[#0a1128] text-slate-300 flex flex-col shrink-0 min-h-screen border-r border-slate-800/60 select-none">
      {/* Brand Header */}
      <div className="h-20 flex items-center px-6 gap-3">
        <div className="h-10 w-10 rounded-xl bg-blue-600 text-white flex items-center justify-center font-bold text-lg shadow-md shadow-blue-500/20">
          R
        </div>
        <div>
          <span className="font-bold text-white text-lg block leading-tight">{title}</span>
          {subtitle && (
            <span className="text-[11px] text-blue-500 font-bold uppercase tracking-wider">
              {subtitle}
            </span>
          )}
        </div>
      </div>

      {/* Navigation List */}
      <nav className="flex-1 px-3 py-2 space-y-1 text-sm overflow-y-auto">
        {navItems.map((item) => {
          const isActive =
            pathname === item.href ||
            (item.href !== '/admin/dashboard' && pathname?.startsWith(item.href));
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center justify-between px-3.5 py-2.5 rounded-lg transition-colors font-medium text-sm ${
                isActive
                  ? 'bg-blue-600 text-white shadow-sm font-semibold'
                  : 'text-slate-300 hover:text-white hover:bg-slate-800/60'
              }`}
            >
              <div className="flex items-center gap-3.5">
                <Icon size={18} className={isActive ? 'text-white' : 'text-slate-400'} />
                <span>{item.label}</span>
              </div>
              {item.badge !== undefined && (
                <span className="text-[11px] px-2 py-0.5 rounded-full bg-slate-800 text-slate-300 border border-slate-700">
                  {item.badge}
                </span>
              )}
            </Link>
          );
        })}
      </nav>

      {/* Footer Switch & Admin Card */}
      <div className="p-4 border-t border-slate-800/60 space-y-3">
        <Link
          href="/dashboard"
          className="w-full py-2.5 px-3 rounded-lg bg-slate-800/70 hover:bg-slate-800 text-slate-200 text-xs font-medium text-center flex items-center justify-center gap-2 border border-slate-700/40 transition-colors shadow-sm"
        >
          <span>&larr; Switch to User View</span>
        </Link>

        <div className="flex items-center gap-3 pt-2">
          <div className="relative shrink-0">
            <div className="w-10 h-10 rounded-full bg-slate-900 border-2 border-blue-500 flex items-center justify-center text-white font-bold text-sm shadow">
              N
            </div>
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold text-white truncate leading-tight">Administrator</p>
            <p className="text-xs text-slate-400 truncate">admin@resourcehub.edu</p>
          </div>
        </div>
      </div>
    </aside>
  );
}

