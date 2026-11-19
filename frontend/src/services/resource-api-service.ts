'use client';

import { apiRequest } from '../lib/api-client';

export interface ApiResource {
  _id: string;
  name: string;
  description: string;
  category: string;
  images: string[];
  location: string;
  totalQuantity: number;
  damagedQuantity: number;
  missingQuantity: number;
  maintenanceQuantity: number;
  usableQuantity: number;
  isActive: boolean;
  features: string[];
  specifications: { key: string; value: string }[];
  usageInstructions: string[];
  requiresApproval: boolean;
  maxDurationHours: number;
  contactEmail?: string;
  createdAt: string;
  updatedAt: string;
}

export interface ApiAvailabilityResult {
  isAvailable: boolean;
  remainingQuantity: number;
  totalQuantity: number;
  usableQuantity: number;
  maxConcurrentBooked: number;
  reason?: string;
}

export const resourceApiService = {
  async getAll(params?: {
    category?: string;
    location?: string;
    search?: string;
    isActive?: string;
    page?: number;
    limit?: number;
  }): Promise<{ resources: ApiResource[]; pagination: { page: number; limit: number; total: number; totalPages: number } }> {
    const qs = new URLSearchParams();
    if (params?.category) qs.set('category', params.category);
    if (params?.location) qs.set('location', params.location);
    if (params?.search) qs.set('search', params.search);
    if (params?.isActive !== undefined) qs.set('isActive', params.isActive);
    if (params?.page) qs.set('page', String(params.page));
    if (params?.limit) qs.set('limit', String(params.limit));
    return apiRequest(`/resources?${qs.toString()}`);
  },

  async getById(id: string): Promise<ApiResource> {
    return apiRequest(`/resources/${id}`);
  },

  async checkAvailability(
    id: string,
    date: string,
    startTime: string,
    endTime: string,
    quantity?: number
  ): Promise<ApiAvailabilityResult> {
    const qs = new URLSearchParams({ date, startTime, endTime });
    if (quantity) qs.set('quantity', String(quantity));
    return apiRequest(`/resources/${id}/availability?${qs.toString()}`);
  },

  async create(data: Partial<ApiResource>): Promise<ApiResource> {
    return apiRequest('/resources', { method: 'POST', body: data });
  },

  async update(id: string, data: Partial<ApiResource>): Promise<ApiResource> {
    return apiRequest(`/resources/${id}`, { method: 'PATCH', body: data });
  },

  async delete(id: string): Promise<void> {
    return apiRequest(`/resources/${id}`, { method: 'DELETE' });
  },
};
