export const APP_NAME = 'ResourceHub';
export const APP_DESCRIPTION = 'Smart Campus & Lab Resource Booking and Inventory Management Platform';

export const RESOURCE_CATEGORIES = [
  'Computing',
  'Audio/Visual',
  'Lab Equipment',
  'Rooms & Spaces',
  'Sports & Recreation',
  'Other',
] as const;

export const BOOKING_STATUSES = [
  'Confirmed',
  'Pending',
  'Active',
  'Completed',
  'Cancelled',
  'Rejected',
] as const;

export const USER_ROLES = [
  'Student',
  'Faculty',
  'Staff',
  'Admin',
  'Lab Assistant',
] as const;

export const STANDARD_TIME_SLOTS = [
  '08:00 AM - 09:30 AM',
  '09:30 AM - 11:00 AM',
  '11:00 AM - 12:30 PM',
  '12:30 PM - 02:00 PM',
  '02:00 PM - 03:30 PM',
  '03:30 PM - 05:00 PM',
  '05:00 PM - 06:30 PM',
  '06:30 PM - 08:00 PM',
] as const;

export const DEPARTMENTS = [
  'Computer Science & Engineering',
  'Electronics & Communication',
  'Mechanical Engineering',
  'Civil Engineering',
  'Applied Physics & Chemistry',
  'Design & Architecture',
  'Business & Management',
] as const;

export const CAMPUS_LOCATIONS = [
  'Turing Computer Lab (Block A - 2nd Floor)',
  'Robotics & AI Innovation Hub (Block B - 1st Floor)',
  'Main Auditorium (Main Complex - Ground Floor)',
  'Media & Broadcast Production Studio (Block C - 3rd Floor)',
  'Physics & Optics Advanced Lab (Science Wing - Room 104)',
  'Seminar Hall 1 (Block D - 2nd Floor)',
  'Conference Room Alpha (Admin Building - 4th Floor)',
] as const;

