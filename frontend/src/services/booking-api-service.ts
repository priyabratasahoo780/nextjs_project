'use client';

import { apiRequest } from '../lib/api-client';

export interface ApiBooking {
  _id: string;
  bookingReference: string;
  userId: string;
  userName: string;
  userEmail: string;
  department?: string;
  resourceId: string;
  resourceName: string;
  category: string;
  resourceImageUrl?: string;
  bookingDate: string;
  startTime: string;
  endTime: string;
  requestedQuantity: number;
  purpose: string;
  notes?: string;
  status: 'PENDING' | 'APPROVED' | 'REJECTED' | 'CANCELLED' | 'COMPLETED';
  rejectionReason?: string;
  adminNotes?: string;
  statusHistory: {
    status: string;
    changedAt: string;
    changedBy?: string;
    notes?: string;
  }[];
  issuedAt?: string;
  expectedReturnDate?: string;
  actualReturnDate?: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateBookingPayload {
  resourceId: string;
  bookingDate: string;
  startTime: string;
  endTime: string;
  requestedQuantity: number;
  purpose: string;
  notes?: string;
}

export const bookingApiService = {
  async create(data: CreateBookingPayload): Promise<ApiBooking> {
    return apiRequest('/bookings', { method: 'POST', body: data });
  },

  async getAll(params?: {
    status?: string;
    category?: string;
    date?: string;
    search?: string;
    page?: number;
    limit?: number;
    sort?: string;
  }): Promise<{ bookings: ApiBooking[]; pagination: { page: number; limit: number; total: number; totalPages: number } }> {
    const qs = new URLSearchParams();
    if (params?.status) qs.set('status', params.status);
    if (params?.category) qs.set('category', params.category);
    if (params?.date) qs.set('date', params.date);
    if (params?.search) qs.set('search', params.search);
    if (params?.page) qs.set('page', String(params.page));
    if (params?.limit) qs.set('limit', String(params.limit));
    if (params?.sort) qs.set('sort', params.sort);
    return apiRequest(`/bookings?${qs.toString()}`);
  },

  async getMyBookings(params?: { status?: string; page?: number; limit?: number }): Promise<{
    bookings: ApiBooking[];
    pagination: { page: number; limit: number; total: number; totalPages: number };
  }> {
    const qs = new URLSearchParams();
    if (params?.status) qs.set('status', params.status);
    if (params?.page) qs.set('page', String(params.page));
    if (params?.limit) qs.set('limit', String(params.limit));
    return apiRequest(`/bookings/my-bookings?${qs.toString()}`);
  },

  async getById(id: string): Promise<ApiBooking> {
    return apiRequest(`/bookings/${id}`);
  },

  async cancel(id: string): Promise<ApiBooking> {
    return apiRequest(`/bookings/${id}/cancel`, { method: 'PATCH' });
  },

  async approve(id: string, adminNotes?: string): Promise<ApiBooking> {
    return apiRequest(`/bookings/${id}/approve`, { method: 'PATCH', body: { adminNotes } });
  },

  async reject(id: string, rejectionReason: string): Promise<ApiBooking> {
    return apiRequest(`/bookings/${id}/reject`, { method: 'PATCH', body: { rejectionReason } });
  },
};
