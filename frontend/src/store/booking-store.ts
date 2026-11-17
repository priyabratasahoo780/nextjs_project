'use client';

import { Booking, BookingStatus, CreateBookingInput, TimeSlotAvailability } from '../types/booking';
import { mockBookings } from '../data/mock-bookings';
import { resourceStore } from './resource-store';
import { STANDARD_TIME_OPTIONS } from '../lib/constants';

interface BookingStoreState {
  bookings: Booking[];
  selectedBooking: Booking | null;
  isLoading: boolean;
}

let currentState: BookingStoreState = {
  bookings: [...mockBookings],
  selectedBooking: null,
  isLoading: false,
};

const listeners = new Set<(state: BookingStoreState) => void>();

function notify() {
  listeners.forEach((listener) => listener(currentState));
}

function generateBookingRef(): string {
  const year = new Date().getFullYear();
  const rand = Math.floor(1000 + Math.random() * 9000);
  return `BK-${year}-${rand}`;
}

export const bookingStore = {
  getState(): BookingStoreState {
    return currentState;
  },

  subscribe(listener: (state: BookingStoreState) => void): () => void {
    listeners.add(listener);
    return () => listeners.delete(listener);
  },

  getAll(): Booking[] {
    return currentState.bookings;
  },

  getById(id: string): Booking | undefined {
    return currentState.bookings.find((b) => b.id === id || b.bookingReference === id);
  },

  /**
   * Check if a requested quantity for a resource is available during date & time.
   * Considers all 'Approved' and 'Pending' active reservations on that date.
   */
  checkAvailability(
    resourceId: string,
    date: string,
    startTime: string,
    endTime: string,
    requestedQuantity: number = 1
  ): { isAvailable: boolean; remainingQuantity: number; totalQuantity: number; reason?: string } {
    const resource = resourceStore.getById(resourceId);
    if (!resource) {
      return { isAvailable: false, remainingQuantity: 0, totalQuantity: 0, reason: 'Resource not found' };
    }

    if (resource.status === 'Maintenance') {
      return {
        isAvailable: false,
        remainingQuantity: 0,
        totalQuantity: resource.totalQuantity,
        reason: 'Resource is currently under maintenance',
      };
    }

    // Overlapping active bookings
    const overlappingBookings = currentState.bookings.filter((b) => {
      if (b.resourceId !== resourceId) return false;
      if (b.date !== date) return false;
      if (b.status === 'Cancelled' || b.status === 'Rejected' || b.status === 'Completed') return false;

      // Time overlap check: start < b.endTime && end > b.startTime
      return startTime < b.endTime && endTime > b.startTime;
    });

    const alreadyBookedQty = overlappingBookings.reduce((sum, b) => sum + b.quantity, 0);
    const remainingQuantity = Math.max(0, resource.totalQuantity - alreadyBookedQty);

    const isAvailable = remainingQuantity >= requestedQuantity;
    return {
      isAvailable,
      remainingQuantity,
      totalQuantity: resource.totalQuantity,
      reason: isAvailable
        ? undefined
        : `Only ${remainingQuantity} unit(s) remaining for this time window (requested ${requestedQuantity}).`,
    };
  },

  /**
   * Generates time slot availability list for a given resource and date.
   */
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
        bookedQuantity: resource.totalQuantity - check.remainingQuantity,
        remainingQuantity: check.remainingQuantity,
        isAvailable: check.isAvailable,
      });
    }
    return slots;
  },

  createBooking(input: CreateBookingInput): { success: boolean; booking?: Booking; error?: string } {
    const availability = this.checkAvailability(
      input.resourceId,
      input.date,
      input.startTime,
      input.endTime,
      input.quantity
    );

    if (!availability.isAvailable) {
      return { success: false, error: availability.reason || 'Requested slot is no longer available.' };
    }

    const resource = resourceStore.getById(input.resourceId);
    if (!resource) {
      return { success: false, error: 'Resource could not be found.' };
    }

    const newBooking: Booking = {
      id: `BK-${Date.now().toString().slice(-4)}`,
      bookingReference: generateBookingRef(),
      resourceId: resource.id,
      resourceName: resource.name,
      category: resource.category,
      userId: 'USR-101',
      userName: 'Alex Morgan',
      userEmail: 'alex.morgan@resourcehub.edu',
      department: 'School of Media & Communication',
      date: input.date,
      startTime: input.startTime,
      endTime: input.endTime,
      quantity: input.quantity,
      purpose: input.purpose,
      status: resource.requiresApproval ? 'Pending' : 'Approved',
      location: resource.location,
      createdAt: new Date().toISOString(),
    };

    currentState = {
      ...currentState,
      bookings: [newBooking, ...currentState.bookings],
    };

    // If auto-approved, deduct available quantity temporarily
    if (newBooking.status === 'Approved') {
      resourceStore.adjustAvailableQuantity(resource.id, -input.quantity);
    }

    notify();
    return { success: true, booking: newBooking };
  },

  approveBooking(id: string, notes?: string): boolean {
    const booking = currentState.bookings.find((b) => b.id === id);
    if (!booking) return false;

    // Check if still available
    const check = this.checkAvailability(
      booking.resourceId,
      booking.date,
      booking.startTime,
      booking.endTime,
      booking.quantity
    );

    if (!check.isAvailable && booking.status !== 'Approved') {
      return false;
    }

    currentState = {
      ...currentState,
      bookings: currentState.bookings.map((b) =>
        b.id === id ? { ...b, status: 'Approved', adminNotes: notes || b.adminNotes, updatedAt: new Date().toISOString() } : b
      ),
    };

    resourceStore.adjustAvailableQuantity(booking.resourceId, -booking.quantity);
    notify();
    return true;
  },

  rejectBooking(id: string, notes?: string): boolean {
    const booking = currentState.bookings.find((b) => b.id === id);
    if (!booking) return false;

    // If previously approved, restore quantity
    if (booking.status === 'Approved') {
      resourceStore.adjustAvailableQuantity(booking.resourceId, booking.quantity);
    }

    currentState = {
      ...currentState,
      bookings: currentState.bookings.map((b) =>
        b.id === id ? { ...b, status: 'Rejected', adminNotes: notes || b.adminNotes, updatedAt: new Date().toISOString() } : b
      ),
    };

    notify();
    return true;
  },

  cancelBooking(id: string): boolean {
    const booking = currentState.bookings.find((b) => b.id === id);
    if (!booking) return false;

    if (booking.status === 'Approved') {
      resourceStore.adjustAvailableQuantity(booking.resourceId, booking.quantity);
    }

    currentState = {
      ...currentState,
      bookings: currentState.bookings.map((b) =>
        b.id === id ? { ...b, status: 'Cancelled', updatedAt: new Date().toISOString() } : b
      ),
    };

    notify();
    return true;
  },

  issueResource(bookingId: string, expectedReturnDate: string): boolean {
    const booking = currentState.bookings.find((b) => b.id === bookingId);
    if (!booking || booking.status !== 'Approved') return false;

    currentState = {
      ...currentState,
      bookings: currentState.bookings.map((b) =>
        b.id === bookingId
          ? {
              ...b,
              issuedAt: new Date().toISOString(),
              expectedReturnDate: expectedReturnDate || b.date,
              updatedAt: new Date().toISOString(),
            }
          : b
      ),
    };

    notify();
    return true;
  },

  returnResource(
    bookingId: string,
    condition: 'Excellent' | 'Good' | 'Damaged' | 'Missing',
    remarks?: string
  ): boolean {
    const booking = currentState.bookings.find((b) => b.id === bookingId);
    if (!booking || !booking.issuedAt) return false;

    currentState = {
      ...currentState,
      bookings: currentState.bookings.map((b) =>
        b.id === bookingId
          ? {
              ...b,
              status: 'Completed',
              actualReturnDate: new Date().toISOString(),
              returnedCondition: condition,
              returnRemarks: remarks,
              updatedAt: new Date().toISOString(),
            }
          : b
      ),
    };

    // Return resource back to pool if not missing/damaged
    if (condition !== 'Missing') {
      resourceStore.adjustAvailableQuantity(booking.resourceId, booking.quantity);
    }

    notify();
    return true;
  },
};
