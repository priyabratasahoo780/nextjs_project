export type BookingStatus =
  | 'Confirmed'
  | 'Pending'
  | 'Active'
  | 'Completed'
  | 'Cancelled'
  | 'Rejected';

export interface TimeSlot {
  start: string;
  end: string;
  label?: string;
  isAvailable?: boolean;
}

export interface Booking {
  id: string;
  resourceId: string;
  resourceTitle: string;
  category: string;
  userId: string;
  userName: string;
  userEmail: string;
  department?: string;
  date: string;
  timeSlot: string;
  startTime?: string;
  endTime?: string;
  purpose: string;
  status: BookingStatus;
  attendeesCount?: number;
  specialRequests?: string;
  location: string;
  createdAt: string;
  updatedAt?: string;
}

export interface CreateBookingInput {
  resourceId: string;
  date: string;
  timeSlot: string;
  purpose: string;
  attendeesCount?: number;
  specialRequests?: string;
}

export interface AvailabilitySlot {
  timeSlot: string;
  isAvailable: boolean;
  bookedBy?: string;
  bookingId?: string;
}

