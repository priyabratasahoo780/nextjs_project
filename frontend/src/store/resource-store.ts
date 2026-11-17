'use client';

import { Resource, ResourceFilterParams } from '../types/resource';
import { mockResources } from '../data/mock-resources';

interface ResourceStoreState {
  resources: Resource[];
  isLoading: boolean;
}

let currentState: ResourceStoreState = {
  resources: [...mockResources],
  isLoading: false,
};

const listeners = new Set<(state: ResourceStoreState) => void>();

function notify() {
  listeners.forEach((listener) => listener(currentState));
}

export const resourceStore = {
  getState(): ResourceStoreState {
    return currentState;
  },

  subscribe(listener: (state: ResourceStoreState) => void): () => void {
    listeners.add(listener);
    return () => listeners.delete(listener);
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
