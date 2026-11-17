'use client';

import { useState, useEffect, useCallback } from 'react';
import { TimeSlotAvailability } from '../types/booking';
import { bookingService } from '../services/booking-service';

export function useAvailability(resourceId: string, date: string) {
  const [slots, setSlots] = useState<TimeSlotAvailability[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const checkAvailability = useCallback(async () => {
    if (!resourceId || !date) {
      setSlots([]);
      return;
    }
    try {
      setIsLoading(true);
      setError(null);
      const data = await bookingService.getTimeSlotsAvailability(resourceId, date);
      setSlots(data);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to check slot availability');
    } finally {
      setIsLoading(false);
    }
  }, [resourceId, date]);

  useEffect(() => {
    checkAvailability();
  }, [checkAvailability]);

  return {
    slots,
    isLoading,
    error,
    refreshAvailability: checkAvailability,
  };
}
