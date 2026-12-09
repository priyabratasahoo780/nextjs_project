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
      <div className="bg-white rounded-3xl border border-[#E7E8F1] p-12 text-center max-w-lg mx-auto shadow-sm">
        <h2 className="text-lg font-bold text-[#171B35]">Resource Not Found</h2>
        <p className="text-xs text-[#737995] mt-1">
          The requested resource ID does not exist in your campus catalog.
        </p>
        <Link
          href="/admin/resources"
          className="mt-4 inline-block px-5 py-2.5 bg-[#6338E8] hover:bg-[#5228D0] text-white rounded-xl text-xs font-semibold transition"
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
    <div className={`${isEditing ? 'max-w-6xl' : 'max-w-4xl'} mx-auto space-y-5 pb-12`}>
      <div className="flex items-center gap-2 text-xs text-[#737995]">
        <Link href="/admin/resources" className="hover:text-[#6338E8] font-medium transition">
          &larr; Equipment Catalog
        </Link>
        <span>/</span>
        <span className="font-semibold text-[#171B35] truncate">{resource.name}</span>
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
        <div className="fixed inset-0 z-50 bg-[#171A35]/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-[#E7E8F1] space-y-4">
            <h3 className="text-lg font-bold text-[#171B35]">Confirm Deletion</h3>
            <p className="text-xs text-[#737995] leading-relaxed">
              Are you sure you want to remove <strong className="text-[#171B35]">{resource.name}</strong> from the campus catalog?
            </p>
            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setShowDeleteModal(false)}
                className="px-4 py-2 border border-[#E7E8F1] hover:bg-[#F5F6FC] text-[#171B35] rounded-xl text-xs font-semibold transition cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleDelete}
                className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-semibold transition cursor-pointer"
              >
                Delete Resource
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
