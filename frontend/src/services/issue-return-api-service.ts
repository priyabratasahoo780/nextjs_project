'use client';

import { apiRequest } from '../lib/api-client';

export interface ApiIssue {
  _id: string;
  issueReference: string;
  bookingId: string;
  bookingReference: string;
  userId: string;
  studentName: string;
  studentEmail: string;
  department?: string;
  resourceId: string;
  resourceName: string;
  category: string;
  resourceImageUrl?: string;
  approvedQuantity: number;
  issuedQuantity: number;
  returnedQuantity: number;
  outstandingQuantity: number;
  issueDate: string;
  expectedReturnDate: string;
  actualReturnDate?: string;
  issuedBy: string;
  issueNotes?: string;
  status: 'ISSUED' | 'PARTIALLY_RETURNED' | 'RETURNED' | 'OVERDUE' | 'DAMAGED' | 'MISSING';
  isOverdue?: boolean;
  daysOverdue?: number;
  createdAt: string;
  updatedAt: string;
}

export interface ApiReturn {
  _id: string;
  returnReference: string;
  issueId: string;
  issueReference: string;
  bookingReference: string;
  resourceId: string;
  studentName: string;
  returnedQuantity: number;
  condition: 'EXCELLENT' | 'GOOD' | 'DAMAGED' | 'MISSING';
  damageDescription?: string;
  missingDescription?: string;
  actualReturnDate: string;
  receivedBy: string;
  notes?: string;
  createdAt: string;
}

export const issueApiService = {
  async create(data: {
    bookingId: string;
    issuedQuantity: number;
    expectedReturnDate: string;
    issueNotes?: string;
  }): Promise<ApiIssue> {
    return apiRequest('/issues', { method: 'POST', body: data });
  },

  async getAll(params?: {
    status?: string;
    category?: string;
    date?: string;
    search?: string;
    page?: number;
    limit?: number;
  }): Promise<{ issues: ApiIssue[]; pagination: { page: number; limit: number; total: number; totalPages: number } }> {
    const qs = new URLSearchParams();
    if (params?.status) qs.set('status', params.status);
    if (params?.category) qs.set('category', params.category);
    if (params?.date) qs.set('date', params.date);
    if (params?.search) qs.set('search', params.search);
    if (params?.page) qs.set('page', String(params.page));
    if (params?.limit) qs.set('limit', String(params.limit));
    return apiRequest(`/issues?${qs.toString()}`);
  },

  async getById(id: string): Promise<ApiIssue> {
    return apiRequest(`/issues/${id}`);
  },

  async getOverdue(): Promise<{ issues: ApiIssue[]; total: number }> {
    return apiRequest('/issues/overdue');
  },
};

export const returnApiService = {
  async create(data: {
    issueId: string;
    returnedQuantity: number;
    condition: 'EXCELLENT' | 'GOOD' | 'DAMAGED' | 'MISSING';
    damageDescription?: string;
    missingDescription?: string;
    notes?: string;
  }): Promise<{ returnRecord: ApiReturn; issue: ApiIssue }> {
    return apiRequest('/returns', { method: 'POST', body: data });
  },

  async getAll(params?: {
    condition?: string;
    search?: string;
    page?: number;
    limit?: number;
  }): Promise<{ returns: ApiReturn[]; pagination: { page: number; limit: number; total: number; totalPages: number } }> {
    const qs = new URLSearchParams();
    if (params?.condition) qs.set('condition', params.condition);
    if (params?.search) qs.set('search', params.search);
    if (params?.page) qs.set('page', String(params.page));
    if (params?.limit) qs.set('limit', String(params.limit));
    return apiRequest(`/returns?${qs.toString()}`);
  },

  async getById(id: string): Promise<ApiReturn> {
    return apiRequest(`/returns/${id}`);
  },

  async getHistory(issueId?: string): Promise<ApiReturn[]> {
    const qs = issueId ? `?issueId=${issueId}` : '';
    return apiRequest(`/returns/history${qs}`);
  },
};
