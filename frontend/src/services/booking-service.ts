import { Booking, CreateBookingInput, BookingStatus, AvailabilitySlot } from '../types/booking';
import { mockBookings } from '../data/mock-bookings';
import { STANDARD_TIME_SLOTS } from '../lib/constants';

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

export const bookingService = {
  async getBookings(filters?: {
    userId?: string;
    resourceId?: string;
    status?: BookingStatus;
  }): Promise<Booking[]> {
    try {
      const url = new URL(`${API_BASE}/bookings`);
      if (filters?.userId) url.searchParams.set('userId', filters.userId);
      if (filters?.resourceId) url.searchParams.set('resourceId', filters.resourceId);
      if (filters?.status) url.searchParams.set('status', filters.status);

      const res = await fetch(url.toString(), { cache: 'no-store' });
      if (res.ok) {
        const data = await res.json();
        return data.bookings || data;
      }
    } catch {
      // Fallback
    }

    let results = [...mockBookings];
    if (filters?.userId) {
      results = results.filter((b) => b.userId === filters.userId);
    }
    if (filters?.resourceId) {
      results = results.filter((b) => b.resourceId === filters.resourceId);
    }
    if (filters?.status) {
      results = results.filter((b) => b.status === filters.status);
    }
    return results;
  },

  async getBookingById(id: string): Promise<Booking | null> {
    try {
      const res = await fetch(`${API_BASE}/bookings/${id}`);
      if (res.ok) {
        return await res.json();
      }
    } catch {
      // Fallback
    }

    const found = mockBookings.find((b) => b.id === id);
    return found || null;
  },

  async createBooking(input: CreateBookingInput): Promise<Booking> {
    try {
      const res = await fetch(`${API_BASE}/bookings`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(input),
      });
      if (res.ok) {
        return await res.json();
      }
    } catch {
      // Fallback
    }

    const newBooking: Booking = {
      id: `BK-${Math.floor(1000 + Math.random() * 9000)}`,
      resourceId: input.resourceId,
      resourceTitle: 'Campus Resource',
      category: 'Computing',
      userId: 'USR-101',
      userName: 'Alex Morgan',
      userEmail: 'alex.morgan@campus.edu',
      department: 'Computer Science & Engineering',
      date: input.date,
      timeSlot: input.timeSlot,
      purpose: input.purpose,
      status: 'Pending',
      attendeesCount: input.attendeesCount || 1,
      specialRequests: input.specialRequests,
      location: 'Block A, Turing Computer Lab',
      createdAt: new Date().toISOString(),
    };
    mockBookings.unshift(newBooking);
    return newBooking;
  },

  async cancelBooking(id: string): Promise<boolean> {
    try {
      const res = await fetch(`${API_BASE}/bookings/${id}/cancel`, {
        method: 'POST',
      });
      if (res.ok) return true;
    } catch {
      // Fallback
    }

    const booking = mockBookings.find((b) => b.id === id);
    if (booking) {
      booking.status = 'Cancelled';
      return true;
    }
    return false;
  },

  async checkAvailability(resourceId: string, date: string): Promise<AvailabilitySlot[]> {
    try {
      const res = await fetch(`${API_BASE}/availability?resourceId=${resourceId}&date=${date}`);
      if (res.ok) {
        return await res.json();
      }
    } catch {
      // Fallback
    }

    const bookedSlots = mockBookings
      .filter((b) => b.resourceId === resourceId && b.date === date && b.status !== 'Cancelled')
      .map((b) => b.timeSlot);

    return STANDARD_TIME_SLOTS.map((slot) => ({
      timeSlot: slot,
      isAvailable: !bookedSlots.includes(slot),
    }));
  },
};

