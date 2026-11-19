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

  const handleCreateResource = (data: Omit<Resource, 'id'> & { id?: string }) => {
    setIsSubmitting(true);
    const created = resourceStore.addResource(data);
    setIsSubmitting(false);
    router.push(`/admin/resources/${created.id}`);
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="flex items-center gap-2 text-xs text-slate-500">
        <Link href="/admin/resources" className="hover:text-blue-600 transition">
          &larr; Back to Catalog
        </Link>
        <span>/</span>
        <span className="font-semibold text-slate-800">New Resource Enrollment</span>
      </div>

      <ResourceForm
        title="Enroll New Resource Into Fleet"
        onSubmit={handleCreateResource}
        isLoading={isSubmitting}
        onCancel={() => router.push('/admin/resources')}
      />
    </div>
  );
}
