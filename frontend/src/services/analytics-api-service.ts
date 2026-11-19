'use client';

import { apiRequest } from '../lib/api-client';

export interface ApiDashboardStats {
  resources: {
    total: number;
    active: number;
    inactive: number;
    currentlyBooked: number;
  };
  bookings: {
    total: number;
    pending: number;
    approved: number;
    rejected: number;
    cancelled: number;
    completed: number;
  };
  issues: {
    active: number;
    overdue: number;
  };
  users: {
    total: number;
  };
}

export const analyticsApiService = {
  async getDashboard(): Promise<ApiDashboardStats> {
    return apiRequest('/analytics/dashboard');
  },

  async getBookings(): Promise<{
    monthlyTrends: {
      _id: { year: number; month: number };
      total: number;
      approved: number;
      pending: number;
      rejected: number;
      completed: number;
    }[];
    statusDistribution: { _id: string; count: number }[];
  }> {
    return apiRequest('/analytics/bookings');
  },

  async getResources(): Promise<{
    categoryDistribution: { _id: string; count: number; totalQuantity: number }[];
    mostBooked: { _id: string; resourceName: string; category: string; bookingCount: number }[];
    bookingByCategory: { _id: string; count: number }[];
  }> {
    return apiRequest('/analytics/resources');
  },

  async getInventory(): Promise<{
    name: string;
    category: string;
    total: number;
    damaged: number;
    missing: number;
    maintenance: number;
    usable: number;
  }[]> {
    return apiRequest('/analytics/inventory');
  },

  async getIssueReturns(): Promise<{
    issueStatusDist: { _id: string; count: number }[];
    returnConditionDist: { _id: string; count: number }[];
    overdueCount: number;
  }> {
    return apiRequest('/analytics/issues-returns');
  },
};

export const inventoryApiService = {
  async getAll(): Promise<unknown[]> {
    return apiRequest('/inventory');
  },

  async getSummary(): Promise<{
    totalResources: number;
    activeResources: number;
    inactiveResources: number;
    totalEquipment: number;
    damagedEquipment: number;
    missingEquipment: number;
    maintenanceEquipment: number;
    usableEquipment: number;
  }> {
    return apiRequest('/inventory/summary');
  },

  async getByResource(resourceId: string): Promise<unknown> {
    return apiRequest(`/inventory/${resourceId}`);
  },

  async update(
    resourceId: string,
    data: {
      totalQuantity?: number;
      damagedQuantity?: number;
      missingQuantity?: number;
      maintenanceQuantity?: number;
    }
  ): Promise<unknown> {
    return apiRequest(`/inventory/${resourceId}`, { method: 'PATCH', body: data });
  },
};
