'use client';

import { useState, useEffect, useCallback } from 'react';
import { Booking, BookingStatus, CreateBookingInput } from '../types/booking';
import { bookingStore } from '../store/booking-store';

export function useBookings(filters?: {
  userId?: string;
  resourceId?: string;
  status?: BookingStatus;
}) {
  const [bookings, setBookings] = useState<Booking[]>(() => bookingStore.getAll());
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const unsubscribe = bookingStore.subscribe((state) => {
      let filtered = state.bookings;
      if (filters?.userId) {
        filtered = filtered.filter((b) => b.userId === filters.userId);
      }
      if (filters?.resourceId) {
        filtered = filtered.filter((b) => b.resourceId === filters.resourceId);
      }
      if (filters?.status) {
        filtered = filtered.filter((b) => b.status === filters.status);
      }
      setBookings(filtered);
    });

    return () => unsubscribe();
  }, [filters?.userId, filters?.resourceId, filters?.status]);

  const createBooking = async (input: CreateBookingInput): Promise<Booking> => {
    const res = bookingStore.createBooking(input);
    if (!res.success || !res.booking) {
      throw new Error(res.error || 'Failed to create booking.');
    }
    return res.booking;
  };

  const cancelBooking = async (id: string): Promise<boolean> => {
    return bookingStore.cancelBooking(id);
  };

  return {
    bookings,
    isLoading,
    error,
    createBooking,
    cancelBooking,
  };
}
