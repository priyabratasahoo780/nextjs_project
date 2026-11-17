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
  ArrowLeftIcon,
  LogOutIcon,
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
  subtitle = 'Admin Portal',
}: SidebarProps) {
  const pathname = usePathname();

  return (
    <aside className="w-64 bg-slate-900 text-slate-300 flex flex-col shrink-0 min-h-screen">
      <div className="h-16 flex items-center px-6 border-b border-slate-800 gap-3">
        <span className="h-8 w-8 rounded-lg bg-blue-600 text-white flex items-center justify-center font-bold text-sm">
          R
        </span>
        <div>
          <span className="font-bold text-white text-base block leading-tight">{title}</span>
          {subtitle && (
            <span className="text-[10px] text-blue-400 font-semibold uppercase tracking-wider">
              {subtitle}
            </span>
          )}
        </div>
      </div>

      <nav className="flex-1 px-3 py-4 space-y-1 text-sm overflow-y-auto">
        {navItems.map((item) => {
          const isActive = pathname === item.href || (item.href !== '/admin/dashboard' && pathname?.startsWith(item.href));
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center justify-between px-3 py-2.5 rounded-lg transition font-medium ${
                isActive
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'text-slate-300 hover:text-white hover:bg-slate-800'
              }`}
            >
              <div className="flex items-center gap-3">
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

      <div className="p-4 border-t border-slate-800 space-y-2">
        <Link
          href="/dashboard"
          className="flex items-center gap-2 text-xs text-slate-400 hover:text-slate-200 transition py-1"
        >
          <ArrowLeftIcon size={14} />
          <span>Back to User App</span>
        </Link>
        <Link
          href="/login"
          className="flex items-center gap-2 text-xs text-rose-400 hover:text-rose-300 transition py-1"
        >
          <LogOutIcon size={14} />
          <span>Sign Out</span>
        </Link>
      </div>
    </aside>
  );
}

