'use client';

import React, { useState, useMemo, useEffect } from 'react';
import Link from 'next/link';
import { authStore } from '@/store/auth-store';
import { bookingStore, fetchBookingsFromApi } from '@/store/booking-store';
import { getTodayIsoDate, isDemoAccount } from '@/lib/utils';

interface NotificationItem {
  id: string;
  type: 'approval' | 'reminder' | 'announcement' | 'status';
  title: string;
  message: string;
  reference?: string;
  resourceName?: string;
  timestamp: string;
  read: boolean;
  priority: 'high' | 'normal' | 'low';
  actionUrl?: string;
  actionLabel?: string;
}

const INITIAL_NOTIFICATIONS: NotificationItem[] = [
  {
    id: 'notif-1',
    type: 'approval',
    title: 'Reservation Approved & Ready for Collection',
    message: 'Your booking for Apple MacBook Pro 16" has been approved by Prof. Jenkins. The unit is ready for collection at IT Lab, Block A.',
    reference: 'RHB-2026-0144',
    resourceName: 'Apple MacBook Pro 16"',
    timestamp: '10 minutes ago',
    read: false,
    priority: 'high',
    actionUrl: '/bookings',
    actionLabel: 'View Booking Details',
  },
  {
    id: 'notif-2',
    type: 'reminder',
    title: 'Return Deadline Reminder (Due in 2 Hours)',
    message: 'Sony Cinema FX3 Kit (Loan Ref: RHB-2026-0142) is scheduled for return today before 05:00 PM at Media Lab, Block B.',
    reference: 'RHB-2026-0142',
    resourceName: 'Sony Cinema FX3 Kit',
    timestamp: '1 hour ago',
    read: false,
    priority: 'high',
    actionUrl: '/bookings',
    actionLabel: 'View Circulation Pass',
  },
  {
    id: 'notif-3',
    type: 'status',
    title: 'Reservation Request Submitted',
    message: 'Your request for DSLR Camera (Canon 24-105mm) was registered and queued for department supervisor authorization.',
    reference: 'RHB-2026-0143',
    resourceName: 'DSLR Camera',
    timestamp: '3 hours ago',
    read: false,
    priority: 'normal',
    actionUrl: '/bookings',
    actionLabel: 'Track Status',
  },
  {
    id: 'notif-4',
    type: 'announcement',
    title: 'Scheduled Facilities Maintenance Notice',
    message: 'IT Lab Block A and Seminar Hall A/V projectors will undergo routine firmware calibration on Saturday from 08:00 AM to 01:00 PM.',
    timestamp: 'Yesterday at 04:30 PM',
    read: true,
    priority: 'normal',
    actionUrl: '/availability',
    actionLabel: 'Check Adjusted Hours',
  },
  {
    id: 'notif-5',
    type: 'approval',
    title: 'Meeting Room A Access Granted',
    message: 'Your reservation for Meeting Room A on 22 Nov, 2026 (02:00 PM - 04:00 PM) has been confirmed for capstone rehearsal.',
    reference: 'RHB-2026-0138',
    resourceName: 'Meeting Room A',
    timestamp: '2 days ago',
    read: true,
    priority: 'normal',
    actionUrl: '/bookings',
    actionLabel: 'View Schedule',
  },
  {
    id: 'notif-6',
    type: 'reminder',
    title: 'Equipment Loan Checked-In Successfully',
    message: 'Microscope 400x HD was inspected and checked back into the science inventory pool with condition status: Excellent.',
    reference: 'RHB-2026-0135',
    resourceName: 'Microscope 400x HD',
    timestamp: '3 days ago',
    read: true,
    priority: 'low',
    actionUrl: '/bookings',
    actionLabel: 'View Audit Receipt',
  },
  {
    id: 'notif-7',
    type: 'announcement',
    title: 'New High-End Cinema Gear Added to Fleet',
    message: '2 additional Sony Cinema FX3 Kits and wireless lavalier microphones have been catalogued and are now open for faculty loan.',
    timestamp: '4 days ago',
    read: true,
    priority: 'low',
    actionUrl: '/resources',
    actionLabel: 'Browse Catalogue',
  },
  {
    id: 'notif-8',
    type: 'status',
    title: 'Security Clearance Authenticated',
    message: 'Your student credential session was authorized with Swaminarayan University Central Directory single sign-on.',
    timestamp: '5 days ago',
    read: true,
    priority: 'low',
  },
];

interface NotificationPrefs {
  emailAlerts: boolean;
  dueReminders: boolean;
  systemAnnouncements: boolean;
}

interface StoredNotifState {
  readIds: string[];
  dismissedIds: string[];
  prefs: NotificationPrefs;
}

const DEFAULT_PREFS: NotificationPrefs = {
  emailAlerts: true,
  dueReminders: true,
  systemAnnouncements: true,
};

function loadNotifState(userKey: string): StoredNotifState {
  if (typeof window === 'undefined') {
    return { readIds: [], dismissedIds: [], prefs: DEFAULT_PREFS };
  }
  try {
    const raw = localStorage.getItem(`resourcehub_notif_state_${userKey}`);
    if (raw) {
      const parsed = JSON.parse(raw);
      return {
        readIds: Array.isArray(parsed.readIds) ? parsed.readIds : [],
        dismissedIds: Array.isArray(parsed.dismissedIds) ? parsed.dismissedIds : [],
        prefs: { ...DEFAULT_PREFS, ...(parsed.prefs || {}) },
      };
    }
  } catch {
    // ignore storage errors
  }
  return { readIds: [], dismissedIds: [], prefs: DEFAULT_PREFS };
}

function saveNotifState(userKey: string, state: StoredNotifState) {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(`resourcehub_notif_state_${userKey}`, JSON.stringify(state));
  } catch {
    // ignore storage errors
  }
}

export default function NotificationsPage() {
  const [mounted, setMounted] = useState(false);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [readIds, setReadIds] = useState<string[]>([]);
  const [dismissedIds, setDismissedIds] = useState<string[]>([]);
  const [emailAlerts, setEmailAlerts] = useState(true);
  const [dueReminders, setDueReminders] = useState(true);
  const [systemAnnouncements, setSystemAnnouncements] = useState(true);
  const [prefsSavedBanner, setPrefsSavedBanner] = useState(false);

  const [filterTab, setFilterTab] = useState<'all' | 'unread' | 'reservations' | 'reminders' | 'announcements'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState('all');
  const [sortBy, setSortBy] = useState<'newest' | 'priority'>('newest');
  const [showSettingsModal, setShowSettingsModal] = useState(false);

  const getUserStorageKey = () => {
    const user = authStore.getState().user;
    return user?.id || user?.email || 'guest';
  };

  useEffect(() => {
    setMounted(true);
    const key = getUserStorageKey();
    const saved = loadNotifState(key);
    setReadIds(saved.readIds);
    setDismissedIds(saved.dismissedIds);
    setEmailAlerts(saved.prefs.emailAlerts);
    setDueReminders(saved.prefs.dueReminders);
    setSystemAnnouncements(saved.prefs.systemAnnouncements);

    fetchBookingsFromApi();
  }, []);

  useEffect(() => {
    if (!mounted) return;

    const syncRealNotifications = () => {
      const user = authStore.getState().user;
      const key = user?.id || user?.email || 'guest';
      const saved = loadNotifState(key);
      const readSet = new Set(saved.readIds);
      const dismissedSet = new Set(saved.dismissedIds);

      if (isDemoAccount(user?.email)) {
        const list = INITIAL_NOTIFICATIONS.filter((n) => !dismissedSet.has(n.id)).map((n) => ({
          ...n,
          read: n.read || readSet.has(n.id),
        }));
        setNotifications(list);
        return;
      }

      const todayIso = getTodayIsoDate();
      const myBookings = bookingStore.getAll().filter(
        (b) => !user || b.userId === user.id || b.userEmail?.toLowerCase() === user.email?.toLowerCase()
      );

      const derived: NotificationItem[] = [];

      myBookings.forEach((b) => {
        const baseId = `notif-bk-${b.id}-${b.status}`;
        if (!dismissedSet.has(baseId)) {
          derived.push({
            id: baseId,
            type: b.status === 'Approved' ? 'approval' : 'status',
            title:
              b.status === 'Approved'
                ? `Reservation Approved: ${b.resourceName}`
                : b.status === 'Rejected'
                ? `Reservation Declined: ${b.resourceName}`
                : b.status === 'Completed'
                ? `Equipment Returned: ${b.resourceName}`
                : b.status === 'Cancelled'
                ? `Reservation Cancelled: ${b.resourceName}`
                : `Reservation Submitted: ${b.resourceName}`,
            message: `${b.resourceName} (${b.bookingReference}) scheduled for ${b.date} (${b.startTime} - ${b.endTime}).${
              b.adminNotes ? ` Note: ${b.adminNotes}` : ''
            }`,
            reference: b.bookingReference,
            resourceName: b.resourceName,
            timestamp: b.updatedAt ? b.updatedAt.split('T')[0] : b.date,
            read: readSet.has(baseId),
            priority: b.status === 'Approved' || b.status === 'Rejected' ? 'high' : 'normal',
            actionUrl: `/bookings/${b.id}`,
            actionLabel: 'View Booking Details',
          });
        }

        if (saved.prefs.dueReminders && b.status === 'Approved' && b.date >= todayIso) {
          const remId = `notif-rem-${b.id}`;
          if (!dismissedSet.has(remId)) {
            derived.push({
              id: remId,
              type: 'reminder',
              title:
                b.date === todayIso
                  ? `Scheduled Pickup / Return Today: ${b.resourceName}`
                  : `Upcoming Approved Slot: ${b.resourceName}`,
              message: `Bring your university ID to collect ${b.resourceName} (${b.bookingReference}) on ${b.date} from ${b.startTime} to ${b.endTime}.`,
              reference: b.bookingReference,
              resourceName: b.resourceName,
              timestamp: b.date,
              read: readSet.has(remId),
              priority: b.date === todayIso ? 'high' : 'normal',
              actionUrl: `/bookings/${b.id}`,
              actionLabel: 'Open Pass',
            });
          }
        }
      });

      setNotifications(derived);
    };

    syncRealNotifications();
    const unsubA = authStore.subscribe(syncRealNotifications);
    const unsubB = bookingStore.subscribe(syncRealNotifications);
    return () => {
      unsubA();
      unsubB();
    };
  }, [mounted, dueReminders, readIds, dismissedIds]);

  // Counts
  const unreadCount = useMemo(() => notifications.filter((n) => !n.read).length, [notifications]);
  const totalCount = notifications.length;
  const approvalsCount = useMemo(() => notifications.filter((n) => n.type === 'approval').length, [notifications]);
  const broadcastsCount = useMemo(() => notifications.filter((n) => n.type === 'announcement').length, [notifications]);

  // Mark all as read
  const handleMarkAllRead = () => {
    const key = getUserStorageKey();
    const allIds = Array.from(new Set([...readIds, ...notifications.map((n) => n.id)]));
    setReadIds(allIds);
    saveNotifState(key, {
      readIds: allIds,
      dismissedIds,
      prefs: { emailAlerts, dueReminders, systemAnnouncements },
    });
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  };

  // Toggle single notification read
  const handleToggleRead = (id: string) => {
    const key = getUserStorageKey();
    const target = notifications.find((n) => n.id === id);
    const nextRead = !(target?.read ?? false);
    const nextReadIds = nextRead
      ? Array.from(new Set([...readIds, id]))
      : readIds.filter((item) => item !== id);
    setReadIds(nextReadIds);
    saveNotifState(key, {
      readIds: nextReadIds,
      dismissedIds,
      prefs: { emailAlerts, dueReminders, systemAnnouncements },
    });
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: nextRead } : n)));
  };

  // Dismiss single notification
  const handleDismiss = (id: string) => {
    const key = getUserStorageKey();
    const nextDismissed = Array.from(new Set([...dismissedIds, id]));
    setDismissedIds(nextDismissed);
    saveNotifState(key, {
      readIds,
      dismissedIds: nextDismissed,
      prefs: { emailAlerts, dueReminders, systemAnnouncements },
    });
    setNotifications((prev) => prev.filter((n) => n.id !== id));
  };

  const handleSavePreferences = () => {
    const key = getUserStorageKey();
    saveNotifState(key, {
      readIds,
      dismissedIds,
      prefs: { emailAlerts, dueReminders, systemAnnouncements },
    });
    setShowSettingsModal(false);
    setPrefsSavedBanner(true);
    setTimeout(() => setPrefsSavedBanner(false), 3000);
  };

  // Filtered & Sorted notifications list
  const filteredNotifications = useMemo(() => {
    let list = [...notifications];

    // Filter Tab
    if (filterTab === 'unread') {
      list = list.filter((n) => !n.read);
    } else if (filterTab === 'reservations') {
      list = list.filter((n) => n.type === 'approval' || n.type === 'status');
    } else if (filterTab === 'reminders') {
      list = list.filter((n) => n.type === 'reminder');
    } else if (filterTab === 'announcements') {
      list = list.filter((n) => n.type === 'announcement');
    }

    // Type Filter
    if (typeFilter !== 'all') {
      list = list.filter((n) => n.type === typeFilter);
    }

    // Search Query
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      list = list.filter(
        (n) =>
          n.title.toLowerCase().includes(q) ||
          n.message.toLowerCase().includes(q) ||
          (n.reference && n.reference.toLowerCase().includes(q)) ||
          (n.resourceName && n.resourceName.toLowerCase().includes(q))
      );
    }

    // Sorting
    if (sortBy === 'priority') {
      const priorityOrder = { high: 1, normal: 2, low: 3 };
      list.sort((a, b) => priorityOrder[a.priority] - priorityOrder[b.priority]);
    }

    return list;
  }, [notifications, filterTab, typeFilter, searchQuery, sortBy]);

  const renderTypeIcon = (type: NotificationItem['type']) => {
    switch (type) {
      case 'approval':
        return (
          <div className="w-10 h-10 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
              <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
            </svg>
          </div>
        );
      case 'reminder':
        return (
          <div className="w-10 h-10 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
        );
      case 'announcement':
        return (
          <div className="w-10 h-10 rounded-2xl bg-[#EDE9FE] text-[#6338E8] flex items-center justify-center shrink-0">
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
              <path strokeLinecap="round" strokeLinejoin="round" d="M11 5.882V19.24a1.76 1.76 0 01-3.417.592l-2.147-6.15M18 13a3 3 0 100-6M5.436 13.683A4.001 4.001 0 017 6h1.832c4.1 0 7.625-1.234 9.168-3v14c-1.543-1.766-5.067-3-9.168-3H7a3.988 3.988 0 01-1.564-.317z" />
            </svg>
          </div>
        );
      case 'status':
      default:
        return (
          <div className="w-10 h-10 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
          </div>
        );
    }
  };

  const getBadgeForType = (type: NotificationItem['type']) => {
    switch (type) {
      case 'approval':
        return (
          <span className="px-2.5 py-0.5 rounded-lg bg-emerald-50 text-emerald-700 border border-emerald-200 text-[10px] font-bold">
            Approval
          </span>
        );
      case 'reminder':
        return (
          <span className="px-2.5 py-0.5 rounded-lg bg-amber-50 text-amber-700 border border-amber-200 text-[10px] font-bold">
            Due Reminder
          </span>
        );
      case 'announcement':
        return (
          <span className="px-2.5 py-0.5 rounded-lg bg-[#EDE9FE] text-[#6338E8] border border-[#DDD6FE] text-[10px] font-bold">
            Broadcast
          </span>
        );
      case 'status':
        return (
          <span className="px-2.5 py-0.5 rounded-lg bg-blue-50 text-blue-700 border border-blue-200 text-[10px] font-bold">
            Request Log
          </span>
        );
    }
  };

  if (!mounted) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-14 bg-white rounded-2xl w-1/3 border border-[#E7E8F1]" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="h-24 bg-white rounded-2xl border border-[#E7E8F1]" />
          ))}
        </div>
      </div>
    );
  }

  const hasFilters = filterTab !== 'all' || typeFilter !== 'all' || Boolean(searchQuery.trim());

  return (
    <div className="space-y-6 font-sans">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="inline-block px-3 py-1 rounded-full bg-[#EDE9FE] text-[#6338E8] text-[11px] font-bold uppercase tracking-wider mb-2">
            Activity &amp; Alerts
          </span>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#171B35] tracking-tight">
            Notifications Center
          </h1>
          <p className="text-xs sm:text-sm text-[#737995] font-normal mt-1">
            Manage real-time loan reminders, supervisor approvals, and facility announcements.
          </p>
        </div>

        {/* Top Actions */}
        <div className="flex items-center gap-2.5 self-start sm:self-center">
          <button
            type="button"
            onClick={handleMarkAllRead}
            disabled={unreadCount === 0}
            className="px-3.5 py-2 border border-[#E7E8F1] hover:border-[#6338E8] disabled:opacity-45 disabled:cursor-not-allowed text-xs font-bold text-[#171B35] hover:text-[#6338E8] rounded-xl bg-white shadow-2xs transition flex items-center gap-1.5 cursor-pointer"
          >
            <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
              <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
            </svg>
            <span>Mark All as Read</span>
          </button>

          <button
            type="button"
            onClick={() => setShowSettingsModal(true)}
            className="px-4 py-2 bg-[#6338E8] hover:bg-[#5228D3] text-white text-xs font-bold rounded-xl shadow-sm shadow-[#6338E8]/20 transition flex items-center gap-1.5 cursor-pointer"
          >
            <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
              <path strokeLinecap="round" strokeLinejoin="round" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
              <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
            <span>Preferences</span>
          </button>
        </div>
      </div>

      {prefsSavedBanner && (
        <div className="p-3.5 bg-emerald-50 border border-emerald-200 rounded-2xl text-emerald-800 text-xs font-bold flex items-center gap-2.5 shadow-2xs animate-in fade-in">
          <svg className="w-4 h-4 text-emerald-600 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
            <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
          </svg>
          <span>Notification preferences updated cleanly.</span>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Card 1: Total Alerts */}
        <button
          type="button"
          onClick={() => setFilterTab('all')}
          className={`text-left bg-white p-5 rounded-2xl border shadow-2xs hover:shadow-md transition-all flex items-center justify-between cursor-pointer ${
            filterTab === 'all' ? 'border-[#6338E8]/40 ring-1 ring-[#6338E8]/15' : 'border-[#E7E8F1]'
          }`}
        >
          <div className="flex items-center gap-3.5">
            <div className="w-11 h-11 rounded-2xl bg-[#EDE9FE] text-[#6338E8] flex items-center justify-center shrink-0">
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                <path strokeLinecap="round" strokeLinejoin="round" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
              </svg>
            </div>
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wider text-[#737995]">Total Alerts</p>
              <p className="text-2xl sm:text-3xl font-bold text-[#171B35] tracking-tight tabular-nums mt-0.5">{totalCount}</p>
              <p className="text-[11px] text-[#737995] font-medium mt-0.5">All activity records</p>
            </div>
          </div>
        </button>

        {/* Card 2: Unread (Action Required) */}
        <button
          type="button"
          onClick={() => setFilterTab('unread')}
          className={`text-left bg-white p-5 rounded-2xl border shadow-2xs hover:shadow-md transition-all flex items-center justify-between cursor-pointer ${
            filterTab === 'unread' ? 'border-amber-400 ring-1 ring-amber-400/20' : 'border-[#E7E8F1]'
          }`}
        >
          <div className="flex items-center gap-3.5">
            <div className="w-11 h-11 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                <circle cx="12" cy="12" r="10" />
                <line x1="12" y1="8" x2="12" y2="12" />
                <line x1="12" y1="16" x2="12.01" y2="16" />
              </svg>
            </div>
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wider text-[#737995]">Unread</p>
              <p className="text-2xl sm:text-3xl font-bold text-amber-600 tracking-tight tabular-nums mt-0.5">{unreadCount}</p>
              <p className="text-[11px] font-medium text-[#737995] mt-0.5">Requires attention</p>
            </div>
          </div>
        </button>

        {/* Card 3: Approvals & Ready */}
        <button
          type="button"
          onClick={() => setFilterTab('reservations')}
          className={`text-left bg-white p-5 rounded-2xl border shadow-2xs hover:shadow-md transition-all flex items-center justify-between cursor-pointer ${
            filterTab === 'reservations' ? 'border-emerald-400 ring-1 ring-emerald-400/20' : 'border-[#E7E8F1]'
          }`}
        >
          <div className="flex items-center gap-3.5">
            <div className="w-11 h-11 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
                <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
              </svg>
            </div>
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wider text-[#737995]">Ready to Collect</p>
              <p className="text-2xl sm:text-3xl font-bold text-emerald-600 tracking-tight tabular-nums mt-0.5">{approvalsCount}</p>
              <p className="text-[11px] text-[#737995] font-medium mt-0.5">Cleared for checkout</p>
            </div>
          </div>
        </button>

        {/* Card 4: System Announcements */}
        <button
          type="button"
          onClick={() => setFilterTab('announcements')}
          className={`text-left bg-white p-5 rounded-2xl border shadow-2xs hover:shadow-md transition-all flex items-center justify-between cursor-pointer ${
            filterTab === 'announcements' ? 'border-blue-400 ring-1 ring-blue-400/20' : 'border-[#E7E8F1]'
          }`}
        >
          <div className="flex items-center gap-3.5">
            <div className="w-11 h-11 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                <path strokeLinecap="round" strokeLinejoin="round" d="M11 5.882V19.24a1.76 1.76 0 01-3.417.592l-2.147-6.15M18 13a3 3 0 100-6M5.436 13.683A4.001 4.001 0 017 6h1.832c4.1 0 7.625-1.234 9.168-3v14c-1.543-1.766-5.067-3-9.168-3H7a3.988 3.988 0 01-1.564-.317z" />
              </svg>
            </div>
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wider text-[#737995]">Announcements</p>
              <p className="text-2xl sm:text-3xl font-bold text-blue-600 tracking-tight tabular-nums mt-0.5">{broadcastsCount}</p>
              <p className="text-[11px] text-[#737995] font-medium mt-0.5">Facilities updates</p>
            </div>
          </div>
        </button>
      </div>

      {/* 3. Filter Toolbar & Search Card */}
      <div className="bg-white p-5 rounded-2xl sm:rounded-3xl border border-[#E7E8F1] shadow-2xs space-y-4">
        {/* Row 1: Filter Tabs */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
          <button
            type="button"
            onClick={() => setFilterTab('all')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition cursor-pointer shrink-0 flex items-center gap-2 ${
              filterTab === 'all'
                ? 'bg-[#6338E8] text-white shadow-sm shadow-[#6338E8]/30'
                : 'bg-white hover:bg-slate-50 text-[#171B35] border border-[#E7E8F1]'
            }`}
          >
            <span>All Alerts</span>
            <span className={`text-[11px] px-1.5 py-0.2 rounded-full font-bold ${filterTab === 'all' ? 'bg-white/25 text-white' : 'bg-slate-100 text-[#737995]'}`}>
              {totalCount}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setFilterTab('unread')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition cursor-pointer shrink-0 flex items-center gap-2 ${
              filterTab === 'unread'
                ? 'bg-[#6338E8] text-white shadow-sm shadow-[#6338E8]/30'
                : 'bg-white hover:bg-slate-50 text-[#171B35] border border-[#E7E8F1]'
            }`}
          >
            <span>Unread</span>
            <span className={`text-[11px] px-1.5 py-0.2 rounded-full font-bold ${filterTab === 'unread' ? 'bg-white/25 text-white' : 'bg-amber-100 text-amber-800'}`}>
              {unreadCount}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setFilterTab('reservations')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition cursor-pointer shrink-0 flex items-center gap-2 ${
              filterTab === 'reservations'
                ? 'bg-[#6338E8] text-white shadow-sm shadow-[#6338E8]/30'
                : 'bg-white hover:bg-slate-50 text-[#171B35] border border-[#E7E8F1]'
            }`}
          >
            <span>Reservations</span>
            <span className={`text-[11px] px-1.5 py-0.2 rounded-full font-bold ${filterTab === 'reservations' ? 'bg-white/25 text-white' : 'bg-slate-100 text-[#737995]'}`}>
              {notifications.filter((n) => n.type === 'approval' || n.type === 'status').length}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setFilterTab('reminders')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition cursor-pointer shrink-0 flex items-center gap-2 ${
              filterTab === 'reminders'
                ? 'bg-[#6338E8] text-white shadow-sm shadow-[#6338E8]/30'
                : 'bg-white hover:bg-slate-50 text-[#171B35] border border-[#E7E8F1]'
            }`}
          >
            <span>Due Reminders</span>
            <span className={`text-[11px] px-1.5 py-0.2 rounded-full font-bold ${filterTab === 'reminders' ? 'bg-white/25 text-white' : 'bg-slate-100 text-[#737995]'}`}>
              {notifications.filter((n) => n.type === 'reminder').length}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setFilterTab('announcements')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition cursor-pointer shrink-0 flex items-center gap-2 ${
              filterTab === 'announcements'
                ? 'bg-[#6338E8] text-white shadow-sm shadow-[#6338E8]/30'
                : 'bg-white hover:bg-slate-50 text-[#171B35] border border-[#E7E8F1]'
            }`}
          >
            <span>Announcements</span>
            <span className={`text-[11px] px-1.5 py-0.2 rounded-full font-bold ${filterTab === 'announcements' ? 'bg-white/25 text-white' : 'bg-slate-100 text-[#737995]'}`}>
              {broadcastsCount}
            </span>
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
          {/* Search */}
          <div className="sm:col-span-6 relative">
            <div className="absolute left-3.5 top-2.5 text-[#737995] pointer-events-none">
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </div>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search notifications by keyword, asset, or reference..."
              className="w-full pl-9 pr-4 py-2 border border-[#E7E8F1] rounded-xl text-xs sm:text-sm text-[#171B35] placeholder-[#737995] bg-[#F5F6FC] focus:outline-none focus:ring-2 focus:ring-[#6338E8]/20 focus:border-[#6338E8] transition"
            />
          </div>

          {/* Type Dropdown */}
          <div className="sm:col-span-3 relative">
            <div className="absolute left-3.5 top-2.5 text-[#737995] pointer-events-none">
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                <polygon points="12 2 2 7 12 12 22 7 12 2" />
                <polyline points="2 17 12 22 22 17" />
                <polyline points="2 12 12 17 22 12" />
              </svg>
            </div>
            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              className="w-full pl-9 pr-8 py-2 border border-[#E7E8F1] rounded-xl text-xs sm:text-sm text-[#171B35] bg-[#F5F6FC] focus:outline-none focus:ring-2 focus:ring-[#6338E8]/20 focus:border-[#6338E8] transition appearance-none cursor-pointer"
            >
              <option value="all">All Alert Types</option>
              <option value="approval">Approvals</option>
              <option value="reminder">Due Reminders</option>
              <option value="status">Request Updates</option>
              <option value="announcement">Campus Broadcasts</option>
            </select>
            <div className="absolute right-3.5 top-3 text-[#737995] pointer-events-none">
              <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M19 9l-7 7-7-7" />
              </svg>
            </div>
          </div>

          {/* Sort Dropdown */}
          <div className="sm:col-span-3 relative">
            <div className="absolute left-3.5 top-2.5 text-[#737995] pointer-events-none">
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                <path strokeLinecap="round" strokeLinejoin="round" d="M7 16V4m0 0L3 8m4-4l4 4m6 0v12m0 0l4-4m-4 4l-4-4" />
              </svg>
            </div>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              className="w-full pl-9 pr-8 py-2 border border-[#E7E8F1] rounded-xl text-xs sm:text-sm text-[#171B35] bg-[#F5F6FC] focus:outline-none focus:ring-2 focus:ring-[#6338E8]/20 focus:border-[#6338E8] transition appearance-none cursor-pointer"
            >
              <option value="newest">Sort: Newest First</option>
              <option value="priority">Sort: High Priority First</option>
            </select>
            <div className="absolute right-3.5 top-3 text-[#737995] pointer-events-none">
              <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M19 9l-7 7-7-7" />
              </svg>
            </div>
          </div>
        </div>
      </div>

      <div className="space-y-3">
        {filteredNotifications.length === 0 ? (
          <div className="bg-white rounded-3xl border border-[#E7E8F1] p-12 text-center shadow-2xs">
            <div className="w-14 h-14 rounded-2xl bg-[#EDE9FE] text-[#6338E8] flex items-center justify-center mx-auto mb-3.5">
              <svg className="w-7 h-7" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                <path strokeLinecap="round" strokeLinejoin="round" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
              </svg>
            </div>
            <h3 className="text-base font-bold text-[#171B35]">
              {hasFilters ? 'No Matching Notifications' : 'You Are All Caught Up'}
            </h3>
            <p className="text-xs text-[#737995] mt-1.5 max-w-sm mx-auto leading-relaxed">
              {hasFilters
                ? 'No notifications match your active filters or search query. Reset filters to view all alerts.'
                : 'Booking approvals, due-time reminders, and campus broadcast updates will appear here automatically once you reserve equipment.'}
            </p>
            <div className="flex items-center justify-center gap-3 mt-5">
              {hasFilters ? (
                <button
                  type="button"
                  onClick={() => {
                    setFilterTab('all');
                    setTypeFilter('all');
                    setSearchQuery('');
                  }}
                  className="px-4 py-2 bg-[#6338E8] hover:bg-[#5228D3] text-white rounded-xl text-xs font-bold transition cursor-pointer"
                >
                  Reset Alert Filters
                </button>
              ) : (
                <>
                  <Link
                    href="/resources"
                    className="px-4 py-2 bg-[#6338E8] hover:bg-[#5228D3] text-white rounded-xl text-xs font-bold shadow-xs transition"
                  >
                    Browse Equipment
                  </Link>
                  <Link
                    href="/availability"
                    className="px-4 py-2 border border-[#E7E8F1] hover:bg-[#F5F6FC] text-[#171B35] rounded-xl text-xs font-bold transition"
                  >
                    Check Availability
                  </Link>
                </>
              )}
            </div>
          </div>
        ) : (
          filteredNotifications.map((n) => (
            <div
              key={n.id}
              className={`rounded-3xl border transition-all duration-150 p-5 shadow-2xs hover:shadow-md flex flex-col md:flex-row md:items-start justify-between gap-4 ${
                !n.read
                  ? 'bg-white border-[#6338E8]/30 ring-1 ring-[#6338E8]/10'
                  : 'bg-white border-[#E7E8F1]'
              }`}
            >
              {/* Left Content Area */}
              <div className="flex items-start gap-4 min-w-0 flex-1">
                {/* Type Icon */}
                <div className="relative shrink-0">
                  {renderTypeIcon(n.type)}
                  {!n.read && (
                    <span className="absolute -top-1 -right-1 w-3 h-3 rounded-full bg-[#6338E8] border-2 border-white ring-1 ring-[#6338E8]/30" />
                  )}
                </div>

                {/* Details */}
                <div className="space-y-1.5 min-w-0 flex-1">
                  {/* Metadata Row */}
                  <div className="flex items-center gap-2 flex-wrap">
                    {getBadgeForType(n.type)}
                    {n.reference && (
                      <span className="text-[11px] font-mono font-bold text-[#6338E8] bg-[#EDE9FE] px-2 py-0.5 rounded-lg">
                        {n.reference}
                      </span>
                    )}
                    <span className="text-xs text-[#737995]">&bull;</span>
                    <span className="text-xs text-[#737995] font-medium">{n.timestamp}</span>
                  </div>

                  <h3 className="text-sm sm:text-base font-bold text-[#171B35] leading-snug">
                    {n.title}
                  </h3>
                  <p className="text-xs text-[#737995] leading-relaxed">
                    {n.message}
                  </p>
                </div>
              </div>

              <div className="flex items-center md:flex-col lg:flex-row gap-2 shrink-0 self-end md:self-center border-t md:border-t-0 border-slate-100 pt-2 md:pt-0 w-full md:w-auto justify-end">
                {n.actionUrl && (
                  <Link
                    href={n.actionUrl}
                    className="px-3.5 py-1.5 bg-[#6338E8] hover:bg-[#5228D3] text-white text-xs font-bold rounded-xl shadow-sm shadow-[#6338E8]/20 transition flex items-center gap-1.5 cursor-pointer"
                  >
                    <span>{n.actionLabel || 'View Details'}</span>
                    <span>&rarr;</span>
                  </Link>
                )}

                <button
                  type="button"
                  onClick={() => handleToggleRead(n.id)}
                  title={n.read ? 'Mark as Unread' : 'Mark as Read'}
                  className="px-3 py-1.5 border border-[#E7E8F1] hover:bg-slate-50 text-xs font-bold text-[#737995] hover:text-[#171B35] rounded-xl transition cursor-pointer"
                >
                  {n.read ? 'Mark Unread' : 'Mark Read'}
                </button>

                <button
                  type="button"
                  onClick={() => handleDismiss(n.id)}
                  title="Dismiss notification"
                  className="w-8 h-8 rounded-xl border border-[#E7E8F1] hover:bg-rose-50 text-[#737995] hover:text-rose-600 flex items-center justify-center transition cursor-pointer"
                >
                  <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {showSettingsModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4 animate-in fade-in duration-150">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-[#E7E8F1] relative animate-in zoom-in-95 duration-150 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-[#E7E8F1]">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-[#EDE9FE] text-[#6338E8] flex items-center justify-center shrink-0">
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
                  </svg>
                </div>
                <h3 className="text-base font-bold text-[#171B35]">Alert Preferences</h3>
              </div>
              <button
                type="button"
                onClick={() => setShowSettingsModal(false)}
                aria-label="Close preferences"
                className="w-8 h-8 rounded-xl border border-[#E7E8F1] text-[#737995] hover:text-[#171B35] hover:bg-slate-50 flex items-center justify-center transition cursor-pointer"
              >
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            <div className="space-y-3.5 text-xs">
              <label className="flex items-center justify-between p-3 rounded-2xl bg-[#F5F6FC] border border-[#E7E8F1] cursor-pointer">
                <div>
                  <p className="font-bold text-[#171B35]">Email Notifications</p>
                  <p className="text-[#737995] text-[11px] mt-0.5">Receive loan approval emails and return receipts.</p>
                </div>
                <input
                  type="checkbox"
                  checked={emailAlerts}
                  onChange={(e) => setEmailAlerts(e.target.checked)}
                  className="w-4 h-4 rounded text-[#6338E8] focus:ring-[#6338E8] cursor-pointer"
                />
              </label>

              <label className="flex items-center justify-between p-3 rounded-2xl bg-[#F5F6FC] border border-[#E7E8F1] cursor-pointer">
                <div>
                  <p className="font-bold text-[#171B35]">Due Return Reminders</p>
                  <p className="text-[#737995] text-[11px] mt-0.5">Get alerted 2 hours and 30 minutes before gear is due.</p>
                </div>
                <input
                  type="checkbox"
                  checked={dueReminders}
                  onChange={(e) => setDueReminders(e.target.checked)}
                  className="w-4 h-4 rounded text-[#6338E8] focus:ring-[#6338E8] cursor-pointer"
                />
              </label>

              <label className="flex items-center justify-between p-3 rounded-2xl bg-[#F5F6FC] border border-[#E7E8F1] cursor-pointer">
                <div>
                  <p className="font-bold text-[#171B35]">Campus Broadcasts</p>
                  <p className="text-[#737995] text-[11px] mt-0.5">Facilities closures, scheduled maintenance, and announcements.</p>
                </div>
                <input
                  type="checkbox"
                  checked={systemAnnouncements}
                  onChange={(e) => setSystemAnnouncements(e.target.checked)}
                  className="w-4 h-4 rounded text-[#6338E8] focus:ring-[#6338E8] cursor-pointer"
                />
              </label>
            </div>

            <div className="flex justify-end gap-2.5 pt-2 border-t border-[#E7E8F1]">
              <button
                type="button"
                onClick={() => setShowSettingsModal(false)}
                className="px-4 py-2 border border-[#E7E8F1] text-[#737995] hover:text-[#171B35] text-xs font-bold rounded-xl cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleSavePreferences}
                className="px-5 py-2 bg-[#6338E8] hover:bg-[#5228D3] text-white text-xs font-bold rounded-xl shadow-sm cursor-pointer"
              >
                Save Preferences
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
