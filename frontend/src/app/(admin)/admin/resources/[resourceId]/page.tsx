'use client';

import React, { useState, useEffect, use } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { resourceStore } from '@/store/resource-store';
import { Resource } from '@/types/resource';
import ResourceDetails from '@/components/resources/resource-details';
import ResourceForm from '@/components/resources/resource-form';

export default function AdminResourceDetailPage({
  params,
}: {
  params: Promise<{ resourceId: string }>;
}) {
  const router = useRouter();
  const resolvedParams = use(params);
  const resourceId = resolvedParams.resourceId;

  const [resource, setResource] = useState<Resource | undefined>(() =>
    resourceStore.getById(resourceId)
  );
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);

  useEffect(() => {
    const unsub = resourceStore.subscribe(() => {
      setResource(resourceStore.getById(resourceId));
    });
    return () => unsub();
  }, [resourceId]);

  if (!resource) {
    return (
      <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center max-w-lg mx-auto">
        <h2 className="text-lg font-bold text-slate-900">Resource Not Found</h2>
        <p className="text-xs text-slate-500 mt-1">
          The requested resource ID does not exist in the catalog.
        </p>
        <Link
          href="/admin/resources"
          className="mt-4 inline-block px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-semibold"
        >
          &larr; Back to Catalog
        </Link>
      </div>
    );
  }

  const handleUpdate = async (data: Omit<Resource, 'id'> & { id?: string }) => {
    setSaveError(null);
    try {
      setIsSaving(true);
      await resourceStore.updateResourceAsync(resource.id, data);
      setIsEditing(false);
    } catch (err: any) {
      setSaveError(err?.message || 'Unable to update resource.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = () => {
    resourceStore.deleteResource(resource.id);
    router.push('/admin/resources');
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-center gap-2 text-xs text-slate-500">
        <Link href="/admin/resources" className="hover:text-blue-600 transition">
          &larr; Equipment Catalog
        </Link>
        <span>/</span>
        <span className="font-semibold text-slate-800">{resource.name}</span>
      </div>

      {isEditing ? (
        <ResourceForm
          title={`Edit: ${resource.name}`}
          initialData={resource}
          onSubmit={handleUpdate}
          isLoading={isSaving}
          serverError={saveError}
          onCancel={() => {
            setSaveError(null);
            setIsEditing(false);
          }}
        />
      ) : (
        <ResourceDetails
          resource={resource}
          isAdmin={true}
          onEdit={() => setIsEditing(true)}
          onDelete={() => setShowDeleteModal(true)}
        />
      )}

      {showDeleteModal && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200 space-y-4">
            <h3 className="text-lg font-bold text-slate-900">Confirm Deletion</h3>
            <p className="text-xs text-slate-500">
              Are you sure you want to permanently delete <strong>{resource.name}</strong>?
            </p>
            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                onClick={() => setShowDeleteModal(false)}
                className="px-4 py-2 border border-slate-300 rounded-lg text-xs font-semibold"
              >
                Cancel
              </button>
              <button
                onClick={handleDelete}
                className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-lg text-xs font-semibold"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
