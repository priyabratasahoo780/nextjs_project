import React from 'react';
import { Resource } from '../../types/resource';
import ResourceCard from './resource-card';
import { SearchIcon } from '../ui/icons';

interface ResourceGridProps {
  resources: Resource[];
  isLoading?: boolean;
}

export default function ResourceGrid({ resources, isLoading }: ResourceGridProps) {
  if (isLoading) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {[1, 2, 3, 4, 5, 6].map((i) => (
          <div
            key={i}
            className="bg-white rounded-xl border border-slate-200 p-5 h-64 animate-pulse space-y-4"
          >
            <div className="h-4 bg-slate-200 rounded w-1/3" />
            <div className="h-6 bg-slate-200 rounded w-3/4" />
            <div className="h-12 bg-slate-100 rounded" />
            <div className="h-8 bg-slate-200 rounded mt-auto" />
          </div>
        ))}
      </div>
    );
  }

  if (resources.length === 0) {
    return (
      <div className="bg-white rounded-xl border border-slate-200 p-12 text-center">
        <div className="inline-flex p-3 rounded-full bg-slate-100 text-slate-400 mb-3">
          <SearchIcon size={24} />
        </div>
        <h4 className="font-bold text-slate-800 text-base">No resources found</h4>
        <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
          Try adjusting your search keywords, category filters, or availability status.
        </p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
      {resources.map((resource) => (
        <ResourceCard key={resource.id} resource={resource} />
      ))}
    </div>
  );
}

