'use client';

import { API_BASE_URL } from './constants';
import { authStore } from '../store/auth-store';

const BASE_URL = API_BASE_URL;

function getToken(): string | null {
  if (typeof window === 'undefined') return null;
  const activeToken = authStore.getState().token;
  if (activeToken) return activeToken;
  try {
    const stored = localStorage.getItem('resourcehub_auth');
    if (stored) {
      const parsed = JSON.parse(stored);
      if (parsed?.token) return parsed.token;
    }
    return localStorage.getItem('token');
  } catch {
    // ignore
  }
  return null;
}

export class ApiError extends Error {
  constructor(
    public statusCode: number,
    message: string,
    public errors?: string[]
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

interface RequestOptions {
  method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
  body?: unknown;
  token?: string | null;
  skipAuth?: boolean;
}

export async function apiRequest<T>(
  path: string,
  options: RequestOptions = {}
): Promise<T> {
  const { method = 'GET', body, skipAuth = false } = options;
  const token = options.token !== undefined ? options.token : getToken();

  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };

  if (!skipAuth && token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const response = await fetch(`${BASE_URL}${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });

  const data = await response.json();

  if (!response.ok) {
    // Auto-logout on 401
    if (response.status === 401 && typeof window !== 'undefined') {
      authStore.logout();
    }
    throw new ApiError(response.status, data.message || 'Request failed', data.errors);
  }

  return data.data as T;
}
