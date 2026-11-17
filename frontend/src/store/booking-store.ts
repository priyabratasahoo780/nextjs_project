'use client';

import { Booking, BookingStatus } from '../types/booking';
import { mockBookings } from '../data/mock-bookings';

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

export const bookingStore = {
  getState(): BookingStoreState {
    return currentState;
  },

  subscribe(listener: (state: BookingStoreState) => void): () => void {
    listeners.add(listener);
    return () => listeners.delete(listener);
  },

  addBooking(newBooking: Booking) {
    currentState = {
      ...currentState,
      bookings: [newBooking, ...currentState.bookings],
    };
    notify();
  },

  updateBookingStatus(id: string, status: BookingStatus) {
    currentState = {
      ...currentState,
      bookings: currentState.bookings.map((b) =>
        b.id === id ? { ...b, status } : b
      ),
    };
    notify();
  },

  cancelBooking(id: string) {
    this.updateBookingStatus(id, 'Cancelled');
  },

  setSelectedBooking(booking: Booking | null) {
    currentState = {
      ...currentState,
      selectedBooking: booking,
    };
    notify();
  },
};

