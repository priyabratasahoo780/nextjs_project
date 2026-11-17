import { Booking, CreateBookingInput, BookingStatus, TimeSlotAvailability } from '../types/booking';
import { bookingStore } from '../store/booking-store';

export const bookingService = {
  async getBookings(filters?: {
    userId?: string;
    resourceId?: string;
    status?: BookingStatus;
  }): Promise<Booking[]> {
    let results = bookingStore.getAll();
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
    return bookingStore.getById(id) || null;
  },

  async createBooking(input: CreateBookingInput): Promise<Booking> {
    const res = bookingStore.createBooking(input);
    if (!res.success || !res.booking) {
      throw new Error(res.error || 'Failed to create reservation');
    }
    return res.booking;
  },

  async cancelBooking(id: string): Promise<boolean> {
    return bookingStore.cancelBooking(id);
  },

  async getTimeSlotsAvailability(resourceId: string, date: string): Promise<TimeSlotAvailability[]> {
    return bookingStore.getTimeSlotsAvailability(resourceId, date);
  },
};
