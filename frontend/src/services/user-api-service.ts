import { authStore } from '@/store/auth-store';

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

function getAuthHeader(): HeadersInit {
  if (typeof window === 'undefined') return { 'Content-Type': 'application/json' };
  try {
    const storeToken = authStore.getState().token;
    if (storeToken) {
      return {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${storeToken}`,
      };
    }

    const directToken = localStorage.getItem('token');
    if (directToken) {
      return {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${directToken}`,
      };
    }

    const raw = localStorage.getItem('resourcehub_auth');
    if (raw) {
      const parsed = JSON.parse(raw);
      const token = parsed?.token || parsed?.state?.token;
      if (token) {
        return {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        };
      }
    }
  } catch (e) {
    console.warn('Failed to read auth token for user service', e);
  }
  return { 'Content-Type': 'application/json' };
}

export interface ApiUser {
  _id: string;
  name: string;
  email: string;
  role: 'Admin' | 'Student' | 'Faculty' | 'Staff' | 'Lab Assistant';
  department?: string;
  studentOrEmployeeId?: string;
  phone?: string;
  accountStatus: 'Active' | 'Suspended' | 'Pending Verification';
  universityCode?: string;
  universityName?: string;
  createdAt: string;
}

function normalizeRole(role?: string): ApiUser['role'] {
  if (!role) return 'Student';
  const upper = role.toUpperCase();
  if (upper === 'ADMIN') return 'Admin';
  if (upper === 'USER' || upper === 'STUDENT') return 'Student';
  if (upper === 'FACULTY') return 'Faculty';
  if (upper === 'STAFF') return 'Staff';
  if (upper === 'LAB ASSISTANT' || upper === 'LAB_ASSISTANT') return 'Lab Assistant';
  return 'Student';
}

function normalizeStatus(status?: string): ApiUser['accountStatus'] {
  if (!status) return 'Active';
  const upper = status.toUpperCase();
  if (upper === 'SUSPENDED') return 'Suspended';
  if (upper === 'PENDING VERIFICATION' || upper === 'PENDING') return 'Pending Verification';
  return 'Active';
}

function toBackendRoleFilter(role?: string): string | undefined {
  if (!role || role === 'All') return undefined;
  if (role === 'Admin') return 'ADMIN';
  if (role === 'Student') return 'USER';
  return role;
}

export const userApiService = {
  async getUsers(params?: { search?: string; role?: string; status?: string }): Promise<ApiUser[]> {
    try {
      const q = new URLSearchParams();
      if (params?.search) q.append('search', params.search);
      const mappedRole = toBackendRoleFilter(params?.role);
      if (mappedRole) q.append('role', mappedRole);
      if (params?.status && params.status !== 'All') {
        q.append('status', params.status.toUpperCase());
      }

      const res = await fetch(`${API_BASE}/users?${q.toString()}`, {
        headers: getAuthHeader(),
      });
      if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);
      const json = await res.json();
      const rawUsers: any[] = json?.data?.users || [];
      return rawUsers.map((u) => ({
        ...u,
        _id: u._id || u.id,
        role: normalizeRole(u.role),
        accountStatus: normalizeStatus(u.accountStatus),
      }));
    } catch (err) {
      console.warn('Failed to fetch users from API:', err);
      return [];
    }
  },

  async updateUserStatus(id: string, status: 'Active' | 'Suspended'): Promise<boolean> {
    try {
      const backendStatus = status === 'Suspended' ? 'SUSPENDED' : 'ACTIVE';
      const res = await fetch(`${API_BASE}/users/${id}/status`, {
        method: 'PATCH',
        headers: getAuthHeader(),
        body: JSON.stringify({ status: backendStatus }),
      });
      return res.ok;
    } catch (err) {
      console.warn('Failed to update user status:', err);
      return false;
    }
  },
};
