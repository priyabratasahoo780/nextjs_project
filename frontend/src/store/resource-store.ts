'use client';

import { Resource, ResourceFilterParams } from '../types/resource';
import { mockResources } from '../data/mock-resources';
import { getCategoryFallbackImage, isDemoAccount } from '../lib/utils';
import { API_BASE_URL } from '../lib/constants';
import { authStore } from './auth-store';

const API_URL = API_BASE_URL;

interface ResourceStoreState {
  resources: Resource[];
  isLoading: boolean;
}

function getAuthToken(): string | null {
  if (typeof window === 'undefined') return null;
  const activeToken = authStore.getState().token;
  if (activeToken) return activeToken;
  try {
    const stored = localStorage.getItem('resourcehub_auth');
    if (stored) {
      const parsed = JSON.parse(stored);
      if (parsed?.token) return parsed.token;
    }
    const direct = localStorage.getItem('token');
    if (direct) return direct;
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

function mapApiResourceToFrontend(r: any): Resource {
  const specs = Array.isArray(r.specifications) ? r.specifications : [];
  const totalQty = Number(r.totalQuantity) || 1;
  const usable = Math.max(0, Math.min(totalQty, r.usableQuantity ?? totalQty));
  let status: Resource['status'] = 'Available';
  if (!r.isActive || (r.maintenanceQuantity > 0 && usable === 0)) {
    status = 'Maintenance';
  } else if (usable === 0) {
    status = 'Unavailable';
  } else if (usable < totalQty) {
    status = 'Partially Available';
  }
  return {
    id: r._id || r.id,
    name: r.name,
    description: r.description,
    category: r.category,
    imageUrl: r.images?.[0] || getCategoryFallbackImage(r.category, r.name),
    location: r.location,
    totalQuantity: totalQty,
    availableQuantity: usable,
    status,
    features: r.features || [],
    specifications: specs,
    rules: r.usageInstructions || r.rules || [],
    requiresApproval: r.requiresApproval ?? true,
    maxDurationHours: r.maxDurationHours ?? 8,
    contactEmail: r.contactEmail,
    universityCode: r.universityCode,
    universityName: r.universityName,
  };
}

let inFlightResourceSync: Promise<void> | null = null;

export async function fetchResourcesFromApi(): Promise<void> {
  if (typeof window === 'undefined') return;
  if (inFlightResourceSync) return inFlightResourceSync;

  inFlightResourceSync = (async () => {
    try {
      const token = getAuthToken();
      if (!token) {
        currentState = {
          ...currentState,
          resources: isStoredDemoSession() ? [...mockResources] : [],
          isLoading: false,
        };
        notify();
        return;
      }

      const headers: Record<string, string> = {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      };

      let res: Response;
      try {
        res = await fetch(`${API_URL}/resources?limit=100`, { headers });
      } catch {
        await new Promise((resolve) => setTimeout(resolve, 600));
        res = await fetch(`${API_URL}/resources?limit=100`, { headers });
      }
      if (!res.ok) return;
      const json = await res.json();
      if (json?.data?.resources && Array.isArray(json.data.resources)) {
        const backendResources: Resource[] = json.data.resources.map(mapApiResourceToFrontend);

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
    } catch {
      console.info('[ResourceHub] Resource sync deferred: backend API currently unavailable.');
    } finally {
      inFlightResourceSync = null;
    }
  })();

  return inFlightResourceSync;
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
    const activeUni = authStore.getState().user?.universityCode?.trim().toUpperCase();
    if (!activeUni || isStoredDemoSession()) {
      return currentState.resources;
    }
    return currentState.resources.filter(
      (r) => !r.universityCode || r.universityCode.trim().toUpperCase() === activeUni
    );
  },

  getById(id: string): Resource | undefined {
    return currentState.resources.find((r) => r.id === id);
  },

  async addResourceAsync(newResourceData: Omit<Resource, 'id'> & { id?: string }): Promise<Resource> {
    const totalQty = Math.max(1, Number(newResourceData.totalQuantity) || 1);
    const availQty =
      newResourceData.status === 'Maintenance' || newResourceData.status === 'Unavailable'
        ? 0
        : Math.max(0, Math.min(totalQty, Number(newResourceData.availableQuantity ?? totalQty)));
    const maintenanceQty = Math.max(0, totalQty - availQty);

    const token = getAuthToken();
    if (typeof window !== 'undefined' && token) {
      const res = await fetch(`${API_URL}/resources`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          name: newResourceData.name,
          description: newResourceData.description,
          category: newResourceData.category,
          images: newResourceData.imageUrl ? [newResourceData.imageUrl] : [],
          location: newResourceData.location,
          totalQuantity: totalQty,
          maintenanceQuantity: maintenanceQty,
          isActive: true,
          features: newResourceData.features || [],
          specifications: newResourceData.specifications || [],
          usageInstructions: newResourceData.rules || [],
          requiresApproval: newResourceData.requiresApproval ?? true,
          maxDurationHours: newResourceData.maxDurationHours || 8,
          contactEmail: newResourceData.contactEmail || undefined,
        }),
      });

      const text = await res.text();
      let json: any = null;
      try {
        json = text ? JSON.parse(text) : null;
      } catch {
        json = null;
      }

      if (!res.ok) {
        const msg =
          Array.isArray(json?.errors) && json.errors.length > 0
            ? json.errors.join(' | ')
            : json?.message || `Failed to save resource (HTTP ${res.status}).`;
        if (res.status === 403 && msg.toLowerCase().includes('admin access required')) {
          throw new Error(
            'Admin access required. Your active session token belongs to a non-admin account — please Sign out and Sign in again on the Admin / Staff tab.'
          );
        }
        throw new Error(msg);
      }

      const created = mapApiResourceToFrontend(json.data);
      currentState = {
        ...currentState,
        resources: [created, ...currentState.resources.filter((r) => r.id !== created.id)],
      };
      notify();
      return created;
    }

    return this.addResource(newResourceData);
  },

  addResource(newResourceData: Omit<Resource, 'id'> & { id?: string }): Resource {
    const id = newResourceData.id || `RES-${String(currentState.resources.length + 1).padStart(3, '0')}`;
    const totalQty = Math.max(1, Number(newResourceData.totalQuantity) || 1);
    const availQty = Math.max(0, Math.min(totalQty, Number(newResourceData.availableQuantity ?? totalQty)));
    const resolvedStatus: Resource['status'] =
      newResourceData.status === 'Maintenance'
        ? 'Maintenance'
        : availQty === 0
        ? 'Unavailable'
        : availQty < totalQty
        ? 'Partially Available'
        : 'Available';

    const resource: Resource = {
      ...newResourceData,
      id,
      totalQuantity: totalQty,
      availableQuantity: resolvedStatus === 'Maintenance' ? 0 : availQty,
      status: resolvedStatus,
    };

    currentState = {
      ...currentState,
      resources: [resource, ...currentState.resources],
    };
    notify();

    // Async backend synchronization fallback
    if (typeof window !== 'undefined') {
      const token = getAuthToken();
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
            maintenanceQuantity: Math.max(0, resource.totalQuantity - resource.availableQuantity),
            features: resource.features,
            specifications: resource.specifications || [],
            usageInstructions: resource.rules || [],
            requiresApproval: resource.requiresApproval,
            maxDurationHours: resource.maxDurationHours,
            contactEmail: resource.contactEmail || undefined,
          }),
        }).catch((e) => console.warn('Could not sync created resource to backend', e));
      }
    }

    return resource;
  },

  async updateResourceAsync(id: string, updates: Partial<Resource>): Promise<Resource | null> {
    const existing = currentState.resources.find((r) => r.id === id);
    const totalQty = Math.max(1, Number(updates.totalQuantity ?? existing?.totalQuantity ?? 1));
    const availQty =
      updates.status === 'Maintenance' || updates.status === 'Unavailable'
        ? 0
        : Math.max(0, Math.min(totalQty, Number(updates.availableQuantity ?? existing?.availableQuantity ?? totalQty)));
    const maintenanceQty = Math.max(0, totalQty - availQty);

    const token = getAuthToken();
    if (typeof window !== 'undefined' && token && !id.startsWith('RES-')) {
      const res = await fetch(`${API_URL}/resources/${id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          name: updates.name ?? existing?.name,
          description: updates.description ?? existing?.description,
          category: updates.category ?? existing?.category,
          images: (updates.imageUrl ?? existing?.imageUrl) ? [updates.imageUrl ?? existing?.imageUrl] : [],
          location: updates.location ?? existing?.location,
          totalQuantity: totalQty,
          maintenanceQuantity: maintenanceQty,
          isActive: true,
          features: updates.features ?? existing?.features ?? [],
          specifications: updates.specifications ?? existing?.specifications ?? [],
          usageInstructions: updates.rules ?? existing?.rules ?? [],
          requiresApproval: updates.requiresApproval ?? existing?.requiresApproval ?? true,
          maxDurationHours: updates.maxDurationHours ?? existing?.maxDurationHours ?? 8,
          contactEmail: updates.contactEmail ?? existing?.contactEmail ?? undefined,
        }),
      });

      const text = await res.text();
      let json: any = null;
      try {
        json = text ? JSON.parse(text) : null;
      } catch {
        json = null;
      }

      if (!res.ok) {
        const msg =
          Array.isArray(json?.errors) && json.errors.length > 0
            ? json.errors.join(' | ')
            : json?.message || `Failed to update resource (HTTP ${res.status}).`;
        if (res.status === 403 && msg.toLowerCase().includes('admin access required')) {
          throw new Error(
            'Admin access required. Your active session token belongs to a non-admin account — please Sign out and Sign in again on the Admin / Staff tab.'
          );
        }
        throw new Error(msg);
      }

      const mapped = mapApiResourceToFrontend(json.data);
      currentState = {
        ...currentState,
        resources: currentState.resources.map((r) => (r.id === id ? mapped : r)),
      };
      notify();
      return mapped;
    }

    return this.updateResource(id, updates);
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
