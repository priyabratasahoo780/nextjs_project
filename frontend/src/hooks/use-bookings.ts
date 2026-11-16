'use client';

import { useState, useEffect, useCallback } from 'react';
import { Booking, BookingStatus, CreateBookingInput } from '../types/booking';
import { bookingService } from '../services/booking-service';
import { bookingStore } from '../store/booking-store';

export function useBookings(filters?: {
  userId?: string;
  resourceId?: string;
  status?: BookingStatus;
}) {
  const [bookings, setBookings] = useState<Booking[]>(() => bookingStore.getState().bookings);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  // Subscribe to central booking store updates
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

  const fetchBookings = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);
      const data = await bookingService.getBookings(filters);
      setBookings(data);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to fetch bookings');
    } finally {
      setIsLoading(false);
    }
  }, [filters]);

  const createBooking = async (input: CreateBookingInput): Promise<Booking> => {
    const newBooking = await bookingService.createBooking(input);
    bookingStore.addBooking(newBooking);
    return newBooking;
  };

  const cancelBooking = async (id: string): Promise<boolean> => {
    const success = await bookingService.cancelBooking(id);
    if (success) {
      bookingStore.cancelBooking(id);
    }
    return success;
  };

  return {
    bookings,
    isLoading,
    error,
    refetch: fetchBookings,
    createBooking,
    cancelBooking,
  };
}

