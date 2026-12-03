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
  universityCode: 'UNI-SWARNIM-2026',
  universityName: 'Swarnim Startup & Innovation University',
  isActive: true,
  createdAt: '2025-08-01',
};

function getInitialState(): AuthStoreState {
  if (typeof window !== 'undefined') {
    try {
      const stored = localStorage.getItem('resourcehub_auth');
      if (stored) {
        const parsed = JSON.parse(stored);
        if (parsed?.user && parsed?.token) {
          return {
            user: parsed.user,
            token: parsed.token,
            isAuthenticated: true,
            isLoading: false,
          };
        }
      }
    } catch (e) {
      console.warn('Could not read auth from localStorage', e);
    }
  }
  return {
    user: null,
    token: null,
    isAuthenticated: false,
    isLoading: false,
  };
}

let currentState: AuthStoreState = getInitialState();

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
        localStorage.setItem('token', token);
        localStorage.removeItem('resourcehub_bookings_v3');
        localStorage.removeItem('resourcehub_issue_return_v1');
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
        localStorage.removeItem('token');
        localStorage.removeItem('resourcehub_bookings_v3');
        localStorage.removeItem('resourcehub_issue_return_v1');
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

  updateUserProfile(updated: Partial<User>) {
    if (currentState.user) {
      const newUser = { ...currentState.user, ...updated };
      currentState = {
        ...currentState,
        user: newUser,
      };
      if (typeof window !== 'undefined') {
        try {
          const raw = localStorage.getItem('resourcehub_auth');
          const token = raw ? JSON.parse(raw)?.token : currentState.token;
          localStorage.setItem('resourcehub_auth', JSON.stringify({ user: newUser, token }));
        } catch (e) {
          console.warn('Failed to update localStorage with new user profile', e);
        }
      }
      notify();
    }
  },
};

