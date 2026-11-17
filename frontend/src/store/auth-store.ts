'use client';

import { User } from '../types/user';

interface AuthStoreState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
}

const defaultUser: User = {
  id: 'USR-101',
  name: 'Alex Morgan',
  email: 'alex.morgan@campus.edu',
  role: 'Student',
  department: 'Computer Science & Engineering',
  studentOrEmployeeId: 'CS-2024-8831',
  isActive: true,
  createdAt: '2025-08-01',
};

let currentState: AuthStoreState = {
  user: defaultUser,
  token: 'mock-jwt-token-campus-user',
  isAuthenticated: true,
  isLoading: false,
};

const listeners = new Set<(state: AuthStoreState) => void>();

function notify() {
  listeners.forEach((listener) => listener(currentState));
}

export const authStore = {
  getState(): AuthStoreState {
    return currentState;
  },

  subscribe(listener: (state: AuthStoreState) => void): () => void {
    listeners.add(listener);
    return () => listeners.delete(listener);
  },

  login(user: User, token: string) {
    currentState = {
      user,
      token,
      isAuthenticated: true,
      isLoading: false,
    };
    if (typeof window !== 'undefined') {
      try {
        localStorage.setItem('resourcehub_auth', JSON.stringify({ user, token }));
      } catch (e) {
        console.error('Failed to save auth to localStorage', e);
      }
    }
    notify();
  },

  logout() {
    currentState = {
      user: null,
      token: null,
      isAuthenticated: false,
      isLoading: false,
    };
    if (typeof window !== 'undefined') {
      try {
        localStorage.removeItem('resourcehub_auth');
      } catch (e) {
        console.error('Failed to remove auth from localStorage', e);
      }
    }
    notify();
  },

  setUserRole(role: User['role']) {
    if (currentState.user) {
      currentState = {
        ...currentState,
        user: { ...currentState.user, role },
      };
      notify();
    }
  },
};

