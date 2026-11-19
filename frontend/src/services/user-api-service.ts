const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

function getAuthHeader(): HeadersInit {
  if (typeof window === 'undefined') return { 'Content-Type': 'application/json' };
  try {
    const raw = localStorage.getItem('resourcehub_auth_storage');
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed?.state?.token) {
        return {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${parsed.state.token}`,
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

export const userApiService = {
  async getUsers(params?: { search?: string; role?: string; status?: string }): Promise<ApiUser[]> {
    try {
      const q = new URLSearchParams();
      if (params?.search) q.append('search', params.search);
      if (params?.role && params.role !== 'All') q.append('role', params.role);
      if (params?.status && params.status !== 'All') q.append('status', params.status);

      const res = await fetch(`${API_BASE}/users?${q.toString()}`, {
        headers: getAuthHeader(),
      });
      if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);
      const json = await res.json();
      return json?.data?.users || [];
    } catch (err) {
      console.warn('Failed to fetch users from API:', err);
      return [];
    }
  },

  async updateUserStatus(id: string, status: 'Active' | 'Suspended'): Promise<boolean> {
    try {
      const res = await fetch(`${API_BASE}/users/${id}/status`, {
        method: 'PATCH',
        headers: getAuthHeader(),
        body: JSON.stringify({ status }),
      });
      return res.ok;
    } catch (err) {
      console.warn('Failed to update user status:', err);
      return false;
    }
  },
};
