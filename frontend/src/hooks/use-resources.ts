'use client';

import { useState, useEffect, useCallback } from 'react';
import { Resource, ResourceCategory, ResourceStatus } from '../types/resource';
import { resourceService } from '../services/resource-service';

export function useResources(initialFilters?: {
  category?: ResourceCategory | 'All';
  status?: ResourceStatus | 'All';
  search?: string;
}) {
  const [resources, setResources] = useState<Resource[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const fetchResources = useCallback(
    async (filters = initialFilters) => {
      try {
        setIsLoading(true);
        setError(null);
        const data = await resourceService.getAllResources(filters);
        setResources(data);
      } catch (err: unknown) {
        setError(err instanceof Error ? err.message : 'Failed to fetch resources');
      } finally {
        setIsLoading(false);
      }
    },
    [initialFilters]
  );

  useEffect(() => {
    fetchResources();
  }, [fetchResources]);

  return {
    resources,
    isLoading,
    error,
    refetch: fetchResources,
  };
}

export function useResource(id: string) {
  const [resource, setResource] = useState<Resource | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!id) return;
    let isMounted = true;

    async function loadResource() {
      try {
        setIsLoading(true);
        const data = await resourceService.getResourceById(id);
        if (isMounted) setResource(data);
      } catch (err: unknown) {
        if (isMounted) setError(err instanceof Error ? err.message : 'Resource not found');
      } finally {
        if (isMounted) setIsLoading(false);
      }
    }

    loadResource();
    return () => {
      isMounted = false;
    };
  }, [id]);

  return { resource, isLoading, error };
}

