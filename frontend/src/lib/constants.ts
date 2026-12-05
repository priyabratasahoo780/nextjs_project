export const APP_NAME = 'ResourceHub';
export const APP_DESCRIPTION = 'Smart Equipment & Resource Booking Platform';

const PRODUCTION_API_URL = 'https://booking-system-y2nh.onrender.com/api';
const DEVELOPMENT_API_URL = 'http://localhost:5000/api';
const DEFAULT_API_BASE_URL =
  process.env.NODE_ENV === 'production' ? PRODUCTION_API_URL : DEVELOPMENT_API_URL;

function normalizeApiBaseUrl(rawUrl?: string): string {
  const trimmed = (rawUrl || DEFAULT_API_BASE_URL).trim().replace(/\/+$/, '');
  return trimmed.endsWith('/api') ? trimmed : `${trimmed}/api`;
}

export const API_BASE_URL = normalizeApiBaseUrl(process.env.NEXT_PUBLIC_API_URL);

export const RESOURCE_CATEGORIES = [
  'Cameras',
  'Laptops',
  'Projectors',
  'Meeting Rooms',
  'Laboratory Equipment',
  'Sports Equipment',
] as const;

export const BOOKING_STATUSES = [
  'Pending',
  'Approved',
  'Rejected',
  'Cancelled',
  'Completed',
] as const;

export const USER_ROLES = [
  'Student',
  'Faculty',
  'Staff',
  'Admin',
  'Lab Assistant',
] as const;

export const STANDARD_TIME_OPTIONS = [
  '08:00 AM',
  '09:00 AM',
  '10:00 AM',
  '11:00 AM',
  '12:00 PM',
  '01:00 PM',
  '02:00 PM',
  '03:00 PM',
  '04:00 PM',
  '05:00 PM',
  '06:00 PM',
  '07:00 PM',
  '08:00 PM',
] as const;

export const CAMPUS_LOCATIONS = [
  'Main Media Center - Room 102',
  'Computer Science Dept - Lab 3B',
  'Innovation & Robotics Lab - Bay 4',
  'Academic Conference Block - 2nd Floor',
  'Science Building - Optics Room 204',
  'Sports Complex - Equipment Desk',
  'Auditorium Complex - Stage Wing',
] as const;

export const RETURN_CONDITIONS = [
  'Excellent',
  'Good',
  'Damaged',
  'Missing',
] as const;
