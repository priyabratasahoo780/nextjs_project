'use client';

import { Resource, ResourceFilterParams } from '../types/resource';
import { mockResources } from '../data/mock-resources';
import { isDemoAccount } from '../lib/utils';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

interface ResourceStoreState {
  resources: Resource[];
  isLoading: boolean;
}

function getAuthToken(): string | null {
  if (typeof window === 'undefined') return null;
  try {
    const direct = localStorage.getItem('token');
    if (direct) return direct;
    const stored = localStorage.getItem('resourcehub_auth');
    if (stored) {
      const parsed = JSON.parse(stored);
      return parsed.token || null;
    }
  } catch {
    // ignore
  }
  return null;
}

function isStoredDemoSession(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    const stored = localStorage.getItem('resourcehub_auth');
    if (stored) {
      const parsed = JSON.parse(stored);
      return isDemoAccount(parsed?.user?.email);
    }
  } catch {
    // ignore
  }
  return false;
}

let currentState: ResourceStoreState = {
  resources: isStoredDemoSession() ? [...mockResources] : [],
  isLoading: false,
};

const listeners = new Set<(state: ResourceStoreState) => void>();

function notify() {
  listeners.forEach((listener) => listener(currentState));
}

export async function fetchResourcesFromApi(): Promise<void> {
  if (typeof window === 'undefined') return;
  try {
    const token = getAuthToken();
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
    };
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    const res = await fetch(`${API_URL}/resources?limit=100`, { headers });
    if (!res.ok) return;
    const json = await res.json();
    if (json?.data?.resources && Array.isArray(json.data.resources)) {
      const backendResources: Resource[] = json.data.resources.map((r: any) => {
        const specs = Array.isArray(r.specifications) ? r.specifications : [];
        const usable = r.usableQuantity ?? r.totalQuantity;
        let status: Resource['status'] = 'Available';
        if (!r.isActive || r.maintenanceQuantity > 0) {
          status = 'Maintenance';
        } else if (usable === 0) {
          status = 'Unavailable';
        } else if (usable < r.totalQuantity) {
          status = 'Partially Available';
        }
        return {
          id: r._id || r.id,
          name: r.name,
          description: r.description,
          category: r.category,
          imageUrl: r.images?.[0] || 'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&w=800&q=80',
          location: r.location,
          totalQuantity: r.totalQuantity,
          availableQuantity: usable,
          status,
          features: r.features || [],
          specifications: specs,
          rules: r.usageInstructions || r.rules || [],
          requiresApproval: r.requiresApproval ?? true,
          maxDurationHours: r.maxDurationHours ?? 8,
        };
      });

      const isDemo = isStoredDemoSession();
      // For real users, ALWAYS use exact backend array (even if empty []) so mock resources never leak.
      // For demo accounts, keep mockResources fallback only if backend DB has 0 seeded items.
      const nextResources =
        backendResources.length > 0
          ? backendResources
          : isDemo
          ? [...mockResources]
          : [];

      currentState = {
        ...currentState,
        resources: nextResources,
        isLoading: false,
      };
      notify();
    }
  } catch (err) {
    console.warn('Backend API not reachable for resource sync', err);
  }
}

// Automatically sync when running in browser
if (typeof window !== 'undefined') {
  setTimeout(() => {
    fetchResourcesFromApi();
  }, 50);
}

export const resourceStore = {
  getState(): ResourceStoreState {
    return currentState;
  },

  subscribe(listener: (state: ResourceStoreState) => void): () => void {
    listeners.add(listener);
    return () => listeners.delete(listener);
  },

  resetForSession(userEmail?: string | null) {
    currentState = {
      ...currentState,
      resources: isDemoAccount(userEmail) ? [...mockResources] : [],
      isLoading: false,
    };
    notify();
  },

  getAll(): Resource[] {
    return currentState.resources;
  },

  getById(id: string): Resource | undefined {
    return currentState.resources.find((r) => r.id === id);
  },

  addResource(newResourceData: Omit<Resource, 'id'> & { id?: string }): Resource {
    const id = newResourceData.id || `RES-${String(currentState.resources.length + 1).padStart(3, '0')}`;
    const resource: Resource = {
      ...newResourceData,
      id,
      availableQuantity: newResourceData.availableQuantity ?? newResourceData.totalQuantity,
      status:
        newResourceData.availableQuantity === 0
          ? 'Unavailable'
          : newResourceData.availableQuantity < newResourceData.totalQuantity
          ? 'Partially Available'
          : 'Available',
    };

    currentState = {
      ...currentState,
      resources: [resource, ...currentState.resources],
    };
    notify();

    // Async backend synchronization
    if (typeof window !== 'undefined') {
      const token = localStorage.getItem('token');
      if (token) {
        fetch(`${API_URL}/resources`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            name: resource.name,
            description: resource.description,
            category: resource.category,
            images: resource.imageUrl ? [resource.imageUrl] : [],
            location: resource.location,
            totalQuantity: resource.totalQuantity,
            features: resource.features,
            specifications: resource.specifications || [],
            usageInstructions: resource.rules || [],
            requiresApproval: resource.requiresApproval,
            maxDurationHours: resource.maxDurationHours,
          }),
        }).catch((e) => console.warn('Could not sync created resource to backend', e));
      }
    }

    return resource;
  },

  updateResource(id: string, updates: Partial<Resource>): Resource | null {
    const index = currentState.resources.findIndex((r) => r.id === id);
    if (index === -1) return null;

    const existing = currentState.resources[index];
    const totalQty = updates.totalQuantity ?? existing.totalQuantity;
    const availQty = Math.min(updates.availableQuantity ?? existing.availableQuantity, totalQty);

    let status = updates.status ?? existing.status;
    if (status !== 'Maintenance') {
      if (availQty === 0) status = 'Unavailable';
      else if (availQty < totalQty) status = 'Partially Available';
      else status = 'Available';
    }

    const updated: Resource = {
      ...existing,
      ...updates,
      totalQuantity: totalQty,
      availableQuantity: availQty,
      status,
    };

    const newResources = [...currentState.resources];
    newResources[index] = updated;

    currentState = {
      ...currentState,
      resources: newResources,
    };
    notify();

    if (typeof window !== 'undefined') {
      const token = getAuthToken();
      if (token && !id.startsWith('RES-')) {
        fetch(`${API_URL}/resources/${id}`, {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            name: updated.name,
            description: updated.description,
            category: updated.category,
            images: updated.imageUrl ? [updated.imageUrl] : [],
            location: updated.location,
            totalQuantity: updated.totalQuantity,
            isActive: updated.status !== 'Maintenance',
            features: updated.features,
            specifications: updated.specifications || [],
            usageInstructions: updated.rules || [],
            requiresApproval: updated.requiresApproval,
            maxDurationHours: updated.maxDurationHours,
          }),
        }).catch((e) => console.warn('Could not sync resource update to backend', e));
      }
    }

    return updated;
  },

  deleteResource(id: string): boolean {
    const exists = currentState.resources.some((r) => r.id === id);
    if (!exists) return false;

    currentState = {
      ...currentState,
      resources: currentState.resources.filter((r) => r.id !== id),
    };
    notify();

    if (typeof window !== 'undefined') {
      const token = getAuthToken();
      if (token && !id.startsWith('RES-')) {
        fetch(`${API_URL}/resources/${id}`, {
          method: 'DELETE',
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }).catch((e) => console.warn('Could not sync resource deletion to backend', e));
      }
    }

    return true;
  },

  adjustAvailableQuantity(id: string, delta: number): void {
    const res = this.getById(id);
    if (!res) return;
    const newQty = Math.max(0, Math.min(res.totalQuantity, res.availableQuantity + delta));
    this.updateResource(id, { availableQuantity: newQty });
  },

  filterResources(params: ResourceFilterParams): Resource[] {
    let list = [...currentState.resources];

    if (params.category && params.category !== 'All') {
      list = list.filter((r) => r.category === params.category);
    }

    if (params.status && params.status !== 'All') {
      list = list.filter((r) => r.status === params.status);
    }

    if (params.location && params.location !== 'All') {
      list = list.filter((r) => r.location === params.location);
    }

    if (params.searchQuery?.trim()) {
      const q = params.searchQuery.toLowerCase().trim();
      list = list.filter(
        (r) =>
          r.name.toLowerCase().includes(q) ||
          r.description.toLowerCase().includes(q) ||
          r.location.toLowerCase().includes(q) ||
          r.features.some((f) => f.toLowerCase().includes(q))
      );
    }

    if (params.sortBy) {
      switch (params.sortBy) {
        case 'name-asc':
          list.sort((a, b) => a.name.localeCompare(b.name));
          break;
        case 'name-desc':
          list.sort((a, b) => b.name.localeCompare(a.name));
          break;
        case 'availability':
          list.sort((a, b) => b.availableQuantity - a.availableQuantity);
          break;
        case 'quantity':
          list.sort((a, b) => b.totalQuantity - a.totalQuantity);
          break;
      }
    }

    return list;
  },
};
