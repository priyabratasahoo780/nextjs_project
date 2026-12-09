'use client';

import {
  Booking,
  BookingStatus,
  CreateBookingInput,
  TimeSlotAvailability,
  AvailabilityResult,
  AlternativeSlotSuggestion,
  SchedulingConflictInfo,
} from '../types/booking';
import { mockBookings } from '../data/mock-bookings';
import { resourceStore, fetchResourcesFromApi } from './resource-store';
import { authStore } from './auth-store';
import { STANDARD_TIME_OPTIONS, API_BASE_URL } from '../lib/constants';
import {
  parseTimeToMinutes,
  to24HourTime,
  to12HourTime,
  isDemoAccount,
  getCategoryFallbackImage,
  getTodayIsoDate,
} from '../lib/utils';

const API_URL = API_BASE_URL;

interface BookingStoreState {
  bookings: Booking[];
  selectedBooking: Booking | null;
  isLoading: boolean;
}

const STORAGE_KEY = 'resourcehub_bookings_v3';

function getAuthToken(): string | null {
  if (typeof window === 'undefined') return null;
  const activeToken = authStore.getState().token;
  if (activeToken) return activeToken;
  try {
    const stored = localStorage.getItem('resourcehub_auth');
    if (stored) {
      const parsed = JSON.parse(stored);
      if (parsed?.token) return parsed.token;
    }
    const direct = localStorage.getItem('token');
    if (direct) return direct;
  } catch {
    // ignore
  }
  return null;
}

function mapApiBookingToFrontend(b: any): Booking {
  return {
    id: b._id || b.id,
    bookingReference: b.bookingReference,
    resourceId: typeof b.resourceId === 'object' ? b.resourceId?._id : b.resourceId,
    resourceName: b.resourceName,
    category: b.category,
    resourceImageUrl:
      b.resourceImageUrl ||
      (typeof b.resourceId === 'object' && b.resourceId?.images?.[0]) ||
      getCategoryFallbackImage(b.category, b.resourceName),
    userId: typeof b.userId === 'object' ? b.userId?._id : b.userId,
    userName: b.userName,
    userEmail: b.userEmail,
    department: b.department || '',
    date: b.bookingDate ? new Date(b.bookingDate).toISOString().split('T')[0] : b.date,
    startTime: to12HourTime(b.startTime),
    endTime: to12HourTime(b.endTime),
    quantity: b.requestedQuantity || b.quantity,
    purpose: b.purpose,
    notes: b.notes,
    status: (b.status
      ? b.status.charAt(0).toUpperCase() + b.status.slice(1).toLowerCase()
      : 'Pending') as BookingStatus,
    adminNotes: b.adminNotes || b.rejectionReason,
    location: b.location || 'Campus Facilities',
    universityCode: b.universityCode,
    universityName: b.universityName,
    createdAt: b.createdAt || new Date().toISOString(),
    updatedAt: b.updatedAt || new Date().toISOString(),
    issuedAt: b.issuedAt,
    expectedReturnDate: b.expectedReturnDate,
    actualReturnDate: b.actualReturnDate,
    returnedCondition: b.returnedCondition,
    returnRemarks: b.returnRemarks,
    issueReference: b.issueReference,
    issueStatus: b.issueStatus,
    issuedQuantity: b.issuedQuantity,
    returnedQuantity: b.returnedQuantity,
    outstandingQuantity: b.outstandingQuantity,
  };
}

let inFlightBookingSync: Promise<void> | null = null;

async function fetchWithSingleRetry(url: string, headers: Record<string, string>): Promise<Response> {
  try {
    return await fetch(url, { headers });
  } catch {
    await new Promise((resolve) => setTimeout(resolve, 600));
    return await fetch(url, { headers });
  }
}

export async function fetchBookingsFromApi(force: boolean = false): Promise<void> {
  if (typeof window === 'undefined') return;
  if (inFlightBookingSync && !force) return inFlightBookingSync;

  inFlightBookingSync = (async () => {
    try {
      const token = getAuthToken();
      if (!token) return;

      const userRole = authStore.getState().user?.role;
      const primaryEndpoint =
        userRole === 'Admin'
          ? `${API_URL}/bookings?limit=100`
          : `${API_URL}/bookings/my-bookings?limit=100`;

      let res = await fetchWithSingleRetry(primaryEndpoint, {
        Authorization: `Bearer ${token}`,
      });

      if (res.status === 403 && userRole === 'Admin') {
        res = await fetchWithSingleRetry(`${API_URL}/bookings/my-bookings?limit=100`, {
          Authorization: `Bearer ${token}`,
        });
      }

      if (!res.ok) return;

      const json = await res.json();
      const remoteBookings = json?.data?.bookings;
      if (Array.isArray(remoteBookings)) {
        const mappedBookings: Booking[] = remoteBookings.map(mapApiBookingToFrontend);

        currentState = {
          ...currentState,
          bookings: mappedBookings,
        };
        saveToStorage();
        notify();
      }
    } catch {
      console.info('[ResourceHub] Booking sync deferred: backend API currently unavailable.');
    } finally {
      inFlightBookingSync = null;
    }
  })();

  return inFlightBookingSync;
}

export async function fetchBookingByIdFromApi(bookingId: string): Promise<Booking | null> {
  if (typeof window === 'undefined' || !bookingId) return null;
  const token = getAuthToken();
  if (!token || bookingId.startsWith('BK-')) return null;

  try {
    const res = await fetchWithSingleRetry(`${API_URL}/bookings/${encodeURIComponent(bookingId)}`, {
      Authorization: `Bearer ${token}`,
    });
    if (!res.ok) return null;
    const json = await res.json();
    if (json?.data?._id) {
      const mapped = mapApiBookingToFrontend(json.data);
      const exists = currentState.bookings.some(
        (b) => b.id === mapped.id || b.bookingReference === mapped.bookingReference
      );
      currentState = {
        ...currentState,
        bookings: exists
          ? currentState.bookings.map((b) =>
              b.id === mapped.id || b.bookingReference === mapped.bookingReference ? mapped : b
            )
          : [mapped, ...currentState.bookings],
      };
      saveToStorage();
      notify();
      return mapped;
    }
  } catch {
    // ignore transient offline fetch
  }
  return null;
}

if (typeof window !== 'undefined') {
  setTimeout(() => {
    fetchBookingsFromApi();
  }, 100);
}

function getCurrentUserEmail(): string | null {
  if (typeof window === 'undefined') return null;
  try {
    const stored = localStorage.getItem('resourcehub_auth');
    if (stored) {
      return JSON.parse(stored)?.user?.email || null;
    }
  } catch {
    // ignore
  }
  return null;
}

function loadInitialBookings(): Booking[] {
  if (typeof window !== 'undefined') {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed) && parsed.length > 0) {
          // Remove old mock/fake items with mock references like RHB-2026-0142 unless demo user
          const realOnly = parsed.filter(
            (b) => !b.id?.startsWith('BK-014') && !b.bookingReference?.startsWith('RHB-2026-014')
          );
          return realOnly;
        }
      }
    } catch (e) {
      console.warn('Could not read bookings from localStorage', e);
    }
  }
  return [];
}

let currentState: BookingStoreState = {
  bookings: loadInitialBookings(),
  selectedBooking: null,
  isLoading: false,
};

const listeners = new Set<(state: BookingStoreState) => void>();

function notify() {
  listeners.forEach((listener) => listener(currentState));
}

function saveToStorage() {
  if (typeof window !== 'undefined') {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(currentState.bookings));
    } catch (e) {
      console.warn('Could not save bookings to localStorage', e);
    }
  }
}

let refSequence = 125;
function generateBookingRef(): string {
  const year = new Date().getFullYear();
  refSequence += 1;
  const seqStr = String(refSequence).padStart(5, '0');
  return `RHB-${year}-${seqStr}`;
}

export const bookingStore = {
  getState(): BookingStoreState {
    return currentState;
  },

  subscribe(listener: (state: BookingStoreState) => void): () => void {
    listeners.add(listener);
    return () => listeners.delete(listener);
  },

  resetForSession() {
    currentState = {
      bookings: [],
      selectedBooking: null,
      isLoading: false,
    };
    notify();
  },

  getAll(): Booking[] {
    return currentState.bookings;
  },

  getById(id: string): Booking | undefined {
    return currentState.bookings.find((b) => b.id === id || b.bookingReference === id);
  },

  
  checkAvailability(
    resourceId: string,
    date: string,
    startTime: string,
    endTime: string,
    requestedQuantity: number = 1,
    excludeBookingId?: string
  ): AvailabilityResult {
    const resource = resourceStore.getById(resourceId);
    if (!resource) {
      return {
        isAvailable: false,
        remainingQuantity: 0,
        totalQuantity: 0,
        maxConcurrentBooked: 0,
        reason: 'Resource could not be found.',
      };
    }

    if (resource.status === 'Maintenance' || resource.status === 'Unavailable') {
      return {
        isAvailable: false,
        remainingQuantity: 0,
        totalQuantity: resource.totalQuantity,
        maxConcurrentBooked: resource.totalQuantity,
        reason: `Resource is currently flagged as ${resource.status}.`,
      };
    }

    const reqStartMin = parseTimeToMinutes(startTime);
    const reqEndMin = parseTimeToMinutes(endTime);

    if (reqStartMin >= reqEndMin) {
      return {
        isAvailable: false,
        remainingQuantity: 0,
        totalQuantity: resource.totalQuantity,
        maxConcurrentBooked: 0,
        reason: 'End time must be after start time.',
      };
    }

    const usableCap = Math.min(resource.totalQuantity, Math.max(0, resource.availableQuantity));

    const activeBookings = currentState.bookings.filter((b) => {
      if (excludeBookingId && b.id === excludeBookingId) return false;
      if (b.resourceId !== resourceId) return false;
      if (b.date !== date) return false;
      if (b.status === 'Cancelled' || b.status === 'Rejected' || b.status === 'Completed') return false;

      const bStart = parseTimeToMinutes(b.startTime);
      const bEnd = parseTimeToMinutes(b.endTime);
      return bStart < reqEndMin && bEnd > reqStartMin;
    });

    if (activeBookings.length === 0) {
      const remainingQuantity = usableCap > 0 ? resource.totalQuantity : 0;
      return {
        isAvailable: remainingQuantity >= requestedQuantity,
        remainingQuantity,
        totalQuantity: resource.totalQuantity,
        maxConcurrentBooked: 0,
        reason:
          remainingQuantity >= requestedQuantity
            ? undefined
            : `Requested ${requestedQuantity} unit(s), but fleet capacity is ${remainingQuantity}.`,
      };
    }

    const boundaryPoints = new Set<number>();
    boundaryPoints.add(reqStartMin);
    boundaryPoints.add(reqEndMin);

    for (const b of activeBookings) {
      const bStart = parseTimeToMinutes(b.startTime);
      const bEnd = parseTimeToMinutes(b.endTime);
      if (bStart > reqStartMin && bStart < reqEndMin) {
        boundaryPoints.add(bStart);
      }
      if (bEnd > reqStartMin && bEnd < reqEndMin) {
        boundaryPoints.add(bEnd);
      }
    }

    const sortedPoints = Array.from(boundaryPoints).sort((a, b) => a - b);

    let maxConcurrentBooked = 0;
    for (let i = 0; i < sortedPoints.length - 1; i++) {
      const subStart = sortedPoints[i];
      const subEnd = sortedPoints[i + 1];

      const concurrentQty = activeBookings
        .filter((b) => {
          const bStart = parseTimeToMinutes(b.startTime);
          const bEnd = parseTimeToMinutes(b.endTime);
          return bStart <= subStart && bEnd >= subEnd;
        })
        .reduce((sum, b) => sum + b.quantity, 0);

      if (concurrentQty > maxConcurrentBooked) {
        maxConcurrentBooked = concurrentQty;
      }
    }

    const remainingQuantity = Math.max(0, resource.totalQuantity - maxConcurrentBooked);
    const isAvailable = remainingQuantity >= requestedQuantity;

    return {
      isAvailable,
      remainingQuantity,
      totalQuantity: resource.totalQuantity,
      maxConcurrentBooked,
      reason: isAvailable
        ? undefined
        : `Only ${remainingQuantity} unit(s) available during ${to12HourTime(startTime)} - ${to12HourTime(endTime)} (peak booked is ${maxConcurrentBooked} of ${resource.totalQuantity}).`,
    };
  },

  getAlternativeSlots(
    resourceId: string,
    date: string,
    requestedQuantity: number = 1,
    preferredStartTime: string = '09:00 AM',
    preferredEndTime: string = '12:00 PM'
  ): AlternativeSlotSuggestion[] {
    const resource = resourceStore.getById(resourceId);
    if (!resource || resource.status === 'Maintenance' || resource.status === 'Unavailable') {
      return [];
    }

    const prefStartMin = parseTimeToMinutes(preferredStartTime);
    const prefEndMin = parseTimeToMinutes(preferredEndTime);
    const rawHours = Math.round((prefEndMin - prefStartMin) / 60);
    const spanSteps = rawHours >= 1 && rawHours <= 8 ? rawHours : 2;

    const suggestions: AlternativeSlotSuggestion[] = [];
    const seen = new Set<string>();

    const scanDay = (targetDate: string, isSameDate: boolean) => {
      for (let i = 0; i <= STANDARD_TIME_OPTIONS.length - 1 - spanSteps; i++) {
        const sTime = STANDARD_TIME_OPTIONS[i];
        const eTime = STANDARD_TIME_OPTIONS[i + spanSteps];
        if (isSameDate && sTime === preferredStartTime && eTime === preferredEndTime) continue;

        const check = this.checkAvailability(resourceId, targetDate, sTime, eTime, requestedQuantity);
        if (check.isAvailable && check.remainingQuantity >= requestedQuantity) {
          const key = `${targetDate}_${sTime}_${eTime}`;
          if (!seen.has(key)) {
            seen.add(key);
            suggestions.push({
              date: targetDate,
              startTime: sTime,
              endTime: eTime,
              remainingQuantity: check.remainingQuantity,
              isSameDate,
            });
          }
        }
        if (suggestions.length >= 6) return;
      }
    };

    // 1. Same day matching duration
    scanDay(date, true);

    // 2. Fallback: shorter 1-hour slots on same day if full-duration slots unavailable
    if (suggestions.length < 3 && spanSteps > 1) {
      for (let i = 0; i < STANDARD_TIME_OPTIONS.length - 1; i++) {
        const sTime = STANDARD_TIME_OPTIONS[i];
        const eTime = STANDARD_TIME_OPTIONS[i + 1];
        const check = this.checkAvailability(resourceId, date, sTime, eTime, requestedQuantity);
        if (check.isAvailable && check.remainingQuantity >= requestedQuantity) {
          const key = `${date}_${sTime}_${eTime}`;
          if (!seen.has(key)) {
            seen.add(key);
            suggestions.push({
              date,
              startTime: sTime,
              endTime: eTime,
              remainingQuantity: check.remainingQuantity,
              isSameDate: true,
            });
          }
        }
        if (suggestions.length >= 5) break;
      }
    }

    // 3. Upcoming 3 days if still fewer than 4 options
    if (suggestions.length < 4 && date) {
      const base = new Date(`${date}T00:00:00`);
      if (!isNaN(base.getTime())) {
        for (let offset = 1; offset <= 3; offset++) {
          const nextD = new Date(base);
          nextD.setDate(base.getDate() + offset);
          const nextDateStr = nextD.toISOString().split('T')[0];
          scanDay(nextDateStr, false);
          if (suggestions.length >= 6) break;
        }
      }
    }

    return suggestions.slice(0, 6);
  },

  getSchedulingConflicts(bookingOrId: string | Booking): SchedulingConflictInfo {
    const target = typeof bookingOrId === 'string' ? this.getById(bookingOrId) : bookingOrId;
    if (!target) {
      return {
        hasOverlap: false,
        exceedsCapacity: false,
        peakConcurrentDemand: 0,
        totalCapacity: 0,
        conflictingBookings: [],
      };
    }

    const resource = resourceStore.getById(target.resourceId);
    const totalCapacity = resource?.totalQuantity ?? 1;
    const tStart = parseTimeToMinutes(target.startTime);
    const tEnd = parseTimeToMinutes(target.endTime);

    const overlapping = currentState.bookings.filter((b) => {
      if (b.id === target.id) return false;
      if (b.resourceId !== target.resourceId) return false;
      if (b.date !== target.date) return false;
      if (b.status !== 'Pending' && b.status !== 'Approved') return false;
      const bStart = parseTimeToMinutes(b.startTime);
      const bEnd = parseTimeToMinutes(b.endTime);
      return bStart < tEnd && bEnd > tStart;
    });

    const checkWithOthers = this.checkAvailability(
      target.resourceId,
      target.date,
      target.startTime,
      target.endTime,
      target.quantity,
      target.id
    );

    const peakWithSelf = checkWithOthers.maxConcurrentBooked + target.quantity;

    return {
      hasOverlap: overlapping.length > 0,
      exceedsCapacity: !checkWithOthers.isAvailable || peakWithSelf > totalCapacity,
      peakConcurrentDemand: peakWithSelf,
      totalCapacity,
      conflictingBookings: overlapping,
    };
  },


  getTimeSlotsAvailability(resourceId: string, date: string): TimeSlotAvailability[] {
    const resource = resourceStore.getById(resourceId);
    if (!resource) return [];

    const slots: TimeSlotAvailability[] = [];
    for (let i = 0; i < STANDARD_TIME_OPTIONS.length - 1; i++) {
      const startTime = STANDARD_TIME_OPTIONS[i];
      const endTime = STANDARD_TIME_OPTIONS[i + 1];
      const slotLabel = `${startTime} - ${endTime}`;

      const check = this.checkAvailability(resourceId, date, startTime, endTime, 1);
      slots.push({
        slot: slotLabel,
        startTime,
        endTime,
        bookedQuantity: check.maxConcurrentBooked,
        remainingQuantity: check.remainingQuantity,
        isAvailable: check.isAvailable,
      });
    }
    return slots;
  },

  createBooking(input: CreateBookingInput): { success: boolean; booking?: Booking; error?: string } {

    if (!input.resourceId) {
      return { success: false, error: 'Please choose a resource to book.' };
    }
    if (!input.date) {
      return { success: false, error: 'Please choose a booking date.' };
    }
    if (!input.startTime || !input.endTime) {
      return { success: false, error: 'Please select both start and end times.' };
    }
    if (parseTimeToMinutes(input.startTime) >= parseTimeToMinutes(input.endTime)) {
      return { success: false, error: 'End time must be after start time.' };
    }
    if (!input.quantity || input.quantity <= 0) {
      return { success: false, error: 'Quantity must be at least 1 unit.' };
    }
    if (!input.purpose || !input.purpose.trim()) {
      return { success: false, error: 'Please specify the booking purpose.' };
    }

    const todayStr = getTodayIsoDate();
    if (input.date < todayStr) {
      return { success: false, error: 'Cannot book slots on past dates.' };
    }

    // Read Institutional Policy Settings
    let maxLoans = 3;
    let maxAdvanceDays = 30;
    let autoApproveTier1 = true;
    let requireApprovalLaptops = true;

    if (typeof window !== 'undefined') {
      try {
        const rawSettings = localStorage.getItem('resourcehub_campus_settings');
        if (rawSettings) {
          const s = JSON.parse(rawSettings);
          if (s.maxConcurrentActiveBookings) maxLoans = Number(s.maxConcurrentActiveBookings);
          if (s.maxAdvanceBookingDays) maxAdvanceDays = Number(s.maxAdvanceBookingDays);
          if (typeof s.autoApproveStudentTier1 === 'boolean') autoApproveTier1 = s.autoApproveStudentTier1;
          if (typeof s.requireApprovalForLaptops === 'boolean') requireApprovalLaptops = s.requireApprovalForLaptops;
        }
      } catch (e) {
        console.warn('Could not read campus settings', e);
      }
    }

    // Check Advance Horizon Guardrail
    const maxFutureDate = new Date();
    maxFutureDate.setDate(maxFutureDate.getDate() + maxAdvanceDays);
    const maxFutureDateStr = `${maxFutureDate.getFullYear()}-${String(maxFutureDate.getMonth() + 1).padStart(2, '0')}-${String(maxFutureDate.getDate()).padStart(2, '0')}`;
    if (input.date > maxFutureDateStr) {
      return {
        success: false,
        error: `Reservation exceeds the campus advance booking horizon of ${maxAdvanceDays} days.`,
      };
    }

    const currentUser = authStore.getState().user;
    const borrowerId = input.userId || currentUser?.id;

    // Check Borrower Quota Guardrail
    if (borrowerId) {
      const activeUserLoans = currentState.bookings.filter(
        (b) =>
          (b.userId === borrowerId || b.userEmail?.toLowerCase() === currentUser?.email?.toLowerCase()) &&
          (b.status === 'Approved' || b.status === 'Pending')
      ).length;

      if (activeUserLoans >= maxLoans) {
        return {
          success: false,
          error: `Borrower quota exceeded. You currently have ${activeUserLoans} active/pending reservations (Campus policy limit: max ${maxLoans} concurrent loans).`,
        };
      }
    }

    const availability = this.checkAvailability(
      input.resourceId,
      input.date,
      input.startTime,
      input.endTime,
      input.quantity
    );

    if (!availability.isAvailable) {
      return { success: false, error: availability.reason || 'Insufficient inventory available for requested slot.' };
    }

    const resource = resourceStore.getById(input.resourceId);
    if (!resource) {
      return { success: false, error: 'Resource could not be found.' };
    }

    // Determine initial booking status based on automation rules
    let initialStatus: Booking['status'] = 'Pending';
    const isTier1LowContention = ['Projectors', 'Sports Equipment', 'General Inventory'].includes(resource.category);
    const isHighValue = ['Cameras', 'Laptops', 'Laboratory Equipment'].includes(resource.category);

    if (autoApproveTier1 && isTier1LowContention) {
      initialStatus = 'Approved';
    } else if (requireApprovalLaptops && isHighValue) {
      initialStatus = 'Pending';
    }

    const ref = generateBookingRef();
    const newBooking: Booking = {
      id: `BK-${Date.now().toString().slice(-5)}`,
      bookingReference: ref,
      resourceId: resource.id,
      resourceName: resource.name,
      category: resource.category,
      resourceImageUrl: input.resourceImageUrl || resource.imageUrl,
      userId: input.userId || currentUser?.id || 'USR-STUDENT',
      userName: input.userName || currentUser?.name || 'Student Borrower',
      userEmail: input.userEmail || currentUser?.email || 'student@campus.edu',
      department: input.department || currentUser?.department || 'General Academic',
      date: input.date,
      startTime: input.startTime,
      endTime: input.endTime,
      quantity: input.quantity,
      purpose: input.purpose.trim(),
      notes: input.notes?.trim() || undefined,
      status: initialStatus, 
      location: resource.location,
      createdAt: new Date().toISOString(),
    };

    currentState = {
      ...currentState,
      bookings: [newBooking, ...currentState.bookings],
    };

    saveToStorage();
    notify();

    if (typeof window !== 'undefined') {
      const token = getAuthToken();
      if (token && !newBooking.resourceId.startsWith('RES-')) {
        fetch(`${API_URL}/bookings`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            resourceId: newBooking.resourceId,
            bookingDate: newBooking.date,
            startTime: to24HourTime(newBooking.startTime),
            endTime: to24HourTime(newBooking.endTime),
            requestedQuantity: newBooking.quantity,
            purpose: newBooking.purpose,
            notes: newBooking.notes,
          }),
        })
          .then(async (res) => {
            if (!res.ok) return;
            const json = await res.json();
            if (json?.data?._id) {
              const mapped = mapApiBookingToFrontend(json.data);
              currentState = {
                ...currentState,
                bookings: currentState.bookings.map((b) => (b.id === newBooking.id ? mapped : b)),
              };
              saveToStorage();
              notify();
            }
          })
          .catch(() => console.info('[ResourceHub] Background booking sync deferred.'));
      }
    }

    return { success: true, booking: newBooking };
  },

  async createBookingAsync(
    input: CreateBookingInput
  ): Promise<{ success: boolean; booking?: Booking; error?: string }> {
    if (!input.resourceId) {
      return { success: false, error: 'Please choose a resource to book.' };
    }
    if (!input.date) {
      return { success: false, error: 'Please choose a booking date.' };
    }
    if (!input.startTime || !input.endTime) {
      return { success: false, error: 'Please select both start and end times.' };
    }
    if (parseTimeToMinutes(input.startTime) >= parseTimeToMinutes(input.endTime)) {
      return { success: false, error: 'End time must be after start time.' };
    }
    if (!input.quantity || input.quantity <= 0) {
      return { success: false, error: 'Quantity must be at least 1 unit.' };
    }
    if (!input.purpose || input.purpose.trim().length < 3) {
      return { success: false, error: 'Please specify a booking purpose (at least 3 characters).' };
    }

    const todayStr = getTodayIsoDate();
    if (input.date < todayStr) {
      return { success: false, error: 'Cannot book slots on past dates.' };
    }

    const activeUni = authStore.getState().user?.universityCode?.trim().toUpperCase();
    if (input.resourceId !== 'CUSTOM') {
      const targetResource = resourceStore.getById(input.resourceId);
      if (targetResource?.universityCode && activeUni && targetResource.universityCode.trim().toUpperCase() !== activeUni) {
        return {
          success: false,
          error: 'You can only book resources belonging to your registered university.',
        };
      }
    }

    const token = getAuthToken();
    const isRemoteResource = Boolean(token && input.resourceId && (!input.resourceId.startsWith('RES-') || input.resourceId === 'CUSTOM'));

    if (typeof window !== 'undefined' && isRemoteResource) {
      try {
        const res = await fetch(`${API_URL}/bookings`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            resourceId: input.resourceId,
            bookingDate: input.date,
            startTime: to24HourTime(input.startTime),
            endTime: to24HourTime(input.endTime),
            requestedQuantity: input.quantity,
            purpose: input.purpose.trim(),
            notes: input.notes?.trim() || undefined,
            ...(input.resourceId === 'CUSTOM' && input.customResource
              ? { customResource: input.customResource }
              : {}),
          }),
        });

        const text = await res.text();
        let json: any = null;
        try {
          json = text ? JSON.parse(text) : null;
        } catch {
          json = null;
        }

        if (!res.ok) {
          const msg =
            Array.isArray(json?.errors) && json.errors.length > 0
              ? json.errors.join(' | ')
              : json?.message || `Unable to submit booking (HTTP ${res.status}).`;
          return { success: false, error: msg };
        }

        if (json?.data) {
          const created = mapApiBookingToFrontend(json.data);
          currentState = {
            ...currentState,
            bookings: [created, ...currentState.bookings.filter((b) => b.id !== created.id)],
          };
          saveToStorage();
          notify();
          if (input.resourceId === 'CUSTOM') {
            fetchResourcesFromApi();
          }
          return { success: true, booking: created };
        }
      } catch {
        // Fall through only for demo sessions when offline
        if (!isDemoAccount(authStore.getState().user?.email)) {
          return {
            success: false,
            error: 'Unable to reach booking server. Please verify your connection and try again.',
          };
        }
      }
    }

    return this.createBooking(input);
  },

  cancelBooking(id: string): boolean {
    const booking = this.getById(id);
    if (!booking) return false;

    if (booking.status === 'Completed') {
      return false;
    }
    if (booking.status !== 'Pending' && booking.status !== 'Approved') {
      return false;
    }

    currentState = {
      ...currentState,
      bookings: currentState.bookings.map((b) =>
        b.id === booking.id ? { ...b, status: 'Cancelled' as BookingStatus, updatedAt: new Date().toISOString() } : b
      ),
    };

    saveToStorage();
    notify();

    if (typeof window !== 'undefined') {
      const token = getAuthToken();
      if (token && !booking.id.startsWith('BK-')) {
        fetch(`${API_URL}/bookings/${booking.id}/cancel`, {
          method: 'PATCH',
          headers: { Authorization: `Bearer ${token}` },
        }).catch(() => console.info('[ResourceHub] Booking cancellation sync deferred.'));
      }
    }

    return true;
  },

  approveBooking(id: string, notes?: string): boolean {
    const booking = this.getById(id);
    if (!booking || booking.status !== 'Pending') return false;

    // Re-check availability before approving (exclude self)
    const availability = this.checkAvailability(
      booking.resourceId,
      booking.date,
      booking.startTime,
      booking.endTime,
      booking.quantity,
      booking.id
    );

    if (!availability.isAvailable) {
      return false;
    }

    currentState = {
      ...currentState,
      bookings: currentState.bookings.map((b) =>
        b.id === id
          ? {
              ...b,
              status: 'Approved' as BookingStatus,
              adminNotes: notes || b.adminNotes,
              updatedAt: new Date().toISOString(),
            }
          : b
      ),
    };

    saveToStorage();
    notify();

    if (typeof window !== 'undefined') {
      const token = getAuthToken();
      if (token && !booking.id.startsWith('BK-')) {
        fetch(`${API_URL}/bookings/${booking.id}/approve`, {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ adminNotes: notes }),
        }).catch((e) => console.warn('Could not sync booking approval to backend', e));
      }
    }

    return true;
  },

  rejectBooking(id: string, reason?: string): boolean {
    const booking = this.getById(id);
    if (!booking) return false;

    currentState = {
      ...currentState,
      bookings: currentState.bookings.map((b) =>
        b.id === id
          ? {
              ...b,
              status: 'Rejected' as BookingStatus,
              adminNotes: reason || 'Booking request could not be accommodated.',
              updatedAt: new Date().toISOString(),
            }
          : b
      ),
    };

    saveToStorage();
    notify();

    if (typeof window !== 'undefined') {
      const token = getAuthToken();
      if (token && !booking.id.startsWith('BK-')) {
        fetch(`${API_URL}/bookings/${booking.id}/reject`, {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ rejectionReason: reason || 'Booking request could not be accommodated.' }),
        }).catch((e) => console.warn('Could not sync booking rejection to backend', e));
      }
    }

    return true;
  },

  issueResource(id: string, expectedReturnDate: string): boolean {
    const booking = this.getById(id);
    if (!booking || booking.status !== 'Approved') return false;

    currentState = {
      ...currentState,
      bookings: currentState.bookings.map((b) =>
        b.id === id
          ? {
              ...b,
              issuedAt: new Date().toISOString(),
              expectedReturnDate,
              issueStatus: 'ISSUED',
              issuedQuantity: b.quantity,
              returnedQuantity: 0,
              outstandingQuantity: b.quantity,
              updatedAt: new Date().toISOString(),
            }
          : b
      ),
    };

    saveToStorage();
    notify();
    return true;
  },

  returnResource(
    id: string,
    returnedCondition: 'Excellent' | 'Good' | 'Damaged' | 'Missing',
    returnRemarks?: string
  ): boolean {
    const booking = this.getById(id);
    if (!booking) return false;

    currentState = {
      ...currentState,
      bookings: currentState.bookings.map((b) =>
        b.id === id
          ? {
              ...b,
              status: 'Completed' as BookingStatus,
              actualReturnDate: new Date().toISOString().split('T')[0],
              returnedCondition,
              returnRemarks,
              issueStatus:
                returnedCondition === 'Damaged'
                  ? 'DAMAGED'
                  : returnedCondition === 'Missing'
                  ? 'MISSING'
                  : 'RETURNED',
              returnedQuantity: b.issuedQuantity || b.quantity,
              outstandingQuantity: 0,
              updatedAt: new Date().toISOString(),
            }
          : b
      ),
    };

    saveToStorage();
    notify();
    return true;
  },
};
