import { Resource, ResourceCategory, ResourceStatus } from '../types/resource';
import { mockResources } from '../data/mock-resources';

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

export const resourceService = {
  async getAllResources(params?: {
    category?: ResourceCategory | 'All';
    status?: ResourceStatus | 'All';
    search?: string;
  }): Promise<Resource[]> {
    try {
      const url = new URL(`${API_BASE}/resources`);
      if (params?.category && params.category !== 'All') {
        url.searchParams.set('category', params.category);
      }
      if (params?.status && params.status !== 'All') {
        url.searchParams.set('status', params.status);
      }
      if (params?.search) {
        url.searchParams.set('search', params.search);
      }

      const res = await fetch(url.toString(), { cache: 'no-store' });
      if (res.ok) {
        const data = await res.json();
        return data.resources || data;
      }
    } catch {
      // Fallback to local mock data if server is offline
    }

    let filtered = [...mockResources];
    if (params?.category && params.category !== 'All') {
      filtered = filtered.filter((r) => r.category === params.category);
    }
    if (params?.status && params.status !== 'All') {
      filtered = filtered.filter((r) => r.status === params.status);
    }
    if (params?.search) {
      const q = params.search.toLowerCase();
      filtered = filtered.filter(
        (r) =>
          r.name.toLowerCase().includes(q) ||
          r.description.toLowerCase().includes(q) ||
          r.location.toLowerCase().includes(q)
      );
    }
    return filtered;
  },

  async getResourceById(id: string): Promise<Resource | null> {
    try {
      const res = await fetch(`${API_BASE}/resources/${id}`);
      if (res.ok) {
        return await res.json();
      }
    } catch {
      // Fallback
    }

    const found = mockResources.find((r) => r.id === id);
    return found || null;
  },

  async createResource(resourceData: Partial<Resource>): Promise<Resource> {
    try {
      const res = await fetch(`${API_BASE}/resources`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(resourceData),
      });
      if (res.ok) {
        return await res.json();
      }
    } catch {
      // Fallback
    }

    const newResource: Resource = {
      id: `RES-${Date.now().toString().slice(-3)}`,
      name: resourceData.name || 'New Resource',
      category: resourceData.category || 'Computing',
      location: resourceData.location || 'Campus Lab',
      status: resourceData.status || 'Available',
      capacity: resourceData.capacity || 1,
      description: resourceData.description || '',
      features: resourceData.features || [],
      requiresApproval: resourceData.requiresApproval ?? false,
      maxDurationHours: resourceData.maxDurationHours ?? 3,
    };
    mockResources.push(newResource);
    return newResource;
  },
};

