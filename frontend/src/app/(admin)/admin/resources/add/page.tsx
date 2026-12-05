'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { resourceStore } from '@/store/resource-store';
import { Resource } from '@/types/resource';
import ResourceForm from '@/components/resources/resource-form';

export default function AddResourcePage() {
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const handleCreateResource = async (data: Omit<Resource, 'id'> & { id?: string }) => {
    setSubmitError(null);
    try {
      setIsSubmitting(true);
      const created = await resourceStore.addResourceAsync(data);
      router.push(`/admin/resources/${created.id}`);
    } catch (err: any) {
      setSubmitError(err?.message || 'Unable to save resource. Please verify all fields and try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-5 pb-10">
      <div className="flex items-center gap-2 text-xs text-[#737995]">
        <Link href="/admin/resources" className="hover:text-[#6338E8] font-medium transition">
          &larr; Back to Catalog
        </Link>
        <span>/</span>
        <span className="font-semibold text-[#171B35]">New Resource Enrollment</span>
      </div>

      <ResourceForm
        title="Enroll New Resource Into Fleet"
        onSubmit={handleCreateResource}
        isLoading={isSubmitting}
        serverError={submitError}
        onCancel={() => router.push('/admin/resources')}
      />
    </div>
  );
}
