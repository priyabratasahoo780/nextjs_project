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
  resourceImageUrl?: string;
  userId: string;
  userName: string;
  userEmail: string;
  department: string;
  date: string;
  startTime: string;
  endTime: string;
  quantity: number;
  purpose: string;
  notes?: string;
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
  issueReference?: string;
  issueStatus?: string;
  issuedQuantity?: number;
  returnedQuantity?: number;
  outstandingQuantity?: number;
  universityCode?: string;
  universityName?: string;
}

export interface CreateBookingInput {
  resourceId: string;
  date: string;
  startTime: string;
  endTime: string;
  quantity: number;
  purpose: string;
  notes?: string;
  userId?: string;
  userName?: string;
  userEmail?: string;
  department?: string;
  resourceName?: string;
  resourceImageUrl?: string;
  customResource?: {
    name: string;
    category: string;
    location?: string;
    imageUrl?: string;
  };
}

export interface TimeSlotAvailability {
  slot: string;
  startTime: string;
  endTime: string;
  bookedQuantity: number;
  remainingQuantity: number;
  isAvailable: boolean;
}

export interface AvailabilityResult {
  isAvailable: boolean;
  remainingQuantity: number;
  totalQuantity: number;
  maxConcurrentBooked: number;
  reason?: string;
}

export interface AlternativeSlotSuggestion {
  date: string;
  startTime: string;
  endTime: string;
  remainingQuantity: number;
  isSameDate: boolean;
}

export interface SchedulingConflictInfo {
  hasOverlap: boolean;
  exceedsCapacity: boolean;
  peakConcurrentDemand: number;
  totalCapacity: number;
  conflictingBookings: Booking[];
}
