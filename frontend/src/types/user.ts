export type UserRole = 'Student' | 'Faculty' | 'Staff' | 'Admin' | 'Lab Assistant';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  department: string;
  studentOrEmployeeId?: string;
  phone?: string;
  phoneNumber?: string;
  avatarUrl?: string;
  profileImage?: string;
  universityCode?: string;
  universityName?: string;
  isActive: boolean;
  createdAt: string;
}

export interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
}

