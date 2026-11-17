import { Resource, ResourceCategory, ResourceStatus } from '../types/resource';
import { resourceStore } from '../store/resource-store';

export const resourceService = {
  async getAllResources(params?: {
    category?: ResourceCategory | 'All';
    status?: ResourceStatus | 'All';
    search?: string;
  }): Promise<Resource[]> {
    return resourceStore.filterResources({
      category: params?.category,
      status: params?.status,
      searchQuery: params?.search,
    });
  },

  async getResourceById(id: string): Promise<Resource | null> {
    return resourceStore.getById(id) || null;
  },

  async createResource(resourceData: Omit<Resource, 'id'> & { id?: string }): Promise<Resource> {
    return resourceStore.addResource(resourceData);
  },

  async updateResource(id: string, updates: Partial<Resource>): Promise<Resource | null> {
    return resourceStore.updateResource(id, updates);
  },

  async deleteResource(id: string): Promise<boolean> {
    return resourceStore.deleteResource(id);
  },
};
