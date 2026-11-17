export type BookingStatus =
  | 'Pending'
  | 'Approved'
  | 'Rejected'
  | 'Cancelled'
  | 'Completed';

export interface Booking {
  id: string;
  bookingReference: string;
  resourceId: string;
  resourceName: string;
  category: string;
  userId: string;
  userName: string;
  userEmail: string;
  department: string;
  date: string;
  startTime: string;
  endTime: string;
  quantity: number;
  purpose: string;
  status: BookingStatus;
  adminNotes?: string;
  location: string;
  createdAt: string;
  updatedAt?: string;
  // Issue & Return tracking
  issuedAt?: string;
  expectedReturnDate?: string;
  actualReturnDate?: string;
  returnedCondition?: 'Excellent' | 'Good' | 'Damaged' | 'Missing';
  returnRemarks?: string;
}

export interface CreateBookingInput {
  resourceId: string;
  date: string;
  startTime: string;
  endTime: string;
  quantity: number;
  purpose: string;
  userId?: string;
  userName?: string;
  userEmail?: string;
  department?: string;
  resourceName?: string;
}

export interface TimeSlotAvailability {
  slot: string;
  startTime: string;
  endTime: string;
  bookedQuantity: number;
  remainingQuantity: number;
  isAvailable: boolean;
}
