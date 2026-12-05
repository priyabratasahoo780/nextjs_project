'use client';

import { apiRequest } from '../lib/api-client';

export interface ApiUser {
  id: string;
  name: string;
  email: string;
  role: 'USER' | 'ADMIN';
  department?: string;
  studentOrEmployeeId?: string;
  phone?: string;
  profileImage?: string;
  universityCode?: string;
  universityName?: string;
  accountStatus: 'ACTIVE' | 'SUSPENDED';
  createdAt: string;
}

export interface AuthResponse {
  token: string;
  user: ApiUser;
}

export const authApiService = {
  async register(data: {
    name: string;
    email: string;
    password: string;
    phone?: string;
    department?: string;
    studentOrEmployeeId?: string;
    role?: 'USER' | 'ADMIN';
    adminKey?: string;
    universityCode?: string;
    universityName?: string;
  }): Promise<AuthResponse> {
    return apiRequest<AuthResponse>('/auth/register', {
      method: 'POST',
      body: data,
      skipAuth: true,
    });
  },

  async validateUniversityCode(code: string): Promise<{ code: string; name: string }> {
    return apiRequest<{ code: string; name: string }>(`/universities/validate/${encodeURIComponent(code)}`, {
      skipAuth: true,
    });
  },

  async getAllUniversities(): Promise<Array<{ code: string; name: string }>> {
    return apiRequest<Array<{ code: string; name: string }>>('/universities', {
      skipAuth: true,
    });
  },

  async login(data: { email: string; password: string; requiredRole?: 'USER' | 'ADMIN' }): Promise<AuthResponse> {
    return apiRequest<AuthResponse>('/auth/login', {
      method: 'POST',
      body: data,
      skipAuth: true,
    });
  },

  async getMe(): Promise<ApiUser> {
    return apiRequest<ApiUser>('/auth/me');
  },

  async updateMe(data: {
    name?: string;
    profileImage?: string;
    department?: string;
    phone?: string;
    studentOrEmployeeId?: string;
  }): Promise<ApiUser> {
    return apiRequest<ApiUser>('/auth/me', {
      method: 'PATCH',
      body: data,
    });
  },

  async forgotPassword(data: { email: string; universityCode: string }): Promise<{
    email: string;
    universityName: string;
    verificationCode: string;
    expiresInMinutes: number;
  }> {
    return apiRequest('/auth/forgot-password', {
      method: 'POST',
      body: data,
      skipAuth: true,
    });
  },

  async resetPassword(data: { email: string; otp: string; newPassword: string }): Promise<{
    email: string;
  }> {
    return apiRequest('/auth/reset-password', {
      method: 'POST',
      body: data,
      skipAuth: true,
    });
  },

  async changePassword(data: { currentPassword: string; newPassword: string }): Promise<null> {
    return apiRequest('/auth/change-password', {
      method: 'POST',
      body: data,
    });
  },
};
