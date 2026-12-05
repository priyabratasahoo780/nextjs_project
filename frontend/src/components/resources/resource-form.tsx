'use client';

import React, { useRef, useState } from 'react';
import { Resource, ResourceCategory, ResourceSpecification, ResourceStatus } from '../../types/resource';
import { RESOURCE_CATEGORIES, CAMPUS_LOCATIONS } from '../../lib/constants';
import { resourceStore } from '../../store/resource-store';
import { authStore } from '../../store/auth-store';

interface ResourceFormProps {
  initialData?: Partial<Resource>;
  onSubmit: (data: Omit<Resource, 'id'> & { id?: string }) => Promise<void> | void;
  isLoading?: boolean;
  serverError?: string | null;
  onCancel?: () => void;
  title?: string;
}

const DEFAULT_FALLBACK_IMG =
  'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&w=800&q=80';

const CATEGORY_PREVIEW_MAP: Record<string, string> = {
  Cameras: 'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&w=800&q=80',
  Laptops: 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?auto=format&fit=crop&w=800&q=80',
  Projectors: 'https://images.unsplash.com/photo-1517604931442-7e0c8ed2963c?auto=format&fit=crop&w=800&q=80',
  'Meeting Rooms': 'https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=800&q=80',
  'Laboratory Equipment': 'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=800&q=80',
  'Sports Equipment': 'https://images.unsplash.com/photo-1546519638-68e109498ffc?auto=format&fit=crop&w=800&q=80',
};

export default function ResourceForm({
  initialData,
  onSubmit,
  isLoading,
  serverError,
  onCancel,
  title = 'Resource Information',
}: ResourceFormProps) {
  const existingResources = resourceStore.getAll();
  const dynamicCategories = Array.from(
    new Set([...RESOURCE_CATEGORIES, ...existingResources.map((r) => r.category).filter(Boolean)])
  );
  const dynamicLocations = Array.from(
    new Set([...CAMPUS_LOCATIONS, ...existingResources.map((r) => r.location).filter(Boolean)])
  );

  const fileInputRef = useRef<HTMLInputElement>(null);
  const currentAdminEmail = authStore.getState().user?.email || '';
  const isNewResource = !initialData?.id;

  const [formData, setFormData] = useState({
    id: initialData?.id,
    name: initialData?.name || '',
    category: (initialData?.category as ResourceCategory) || 'Cameras',
    location: initialData?.location || CAMPUS_LOCATIONS[0],
    totalQuantity: initialData?.totalQuantity ?? 1,
    availableQuantity: initialData?.availableQuantity ?? (initialData?.totalQuantity ?? 1),
    status: (initialData?.status as ResourceStatus) || 'Available',
    description: initialData?.description || '',
    imageUrl: initialData?.imageUrl || DEFAULT_FALLBACK_IMG,
    features: initialData?.features?.join(', ') || '',
    rules: initialData?.rules?.join(', ') || '',
    requiresApproval: initialData?.requiresApproval ?? true,
    maxDurationHours: initialData?.maxDurationHours || 8,
    contactEmail: initialData?.contactEmail || currentAdminEmail,
  });

  const [specs, setSpecs] = useState<ResourceSpecification[]>(
    initialData?.specifications && initialData.specifications.length > 0
      ? initialData.specifications
      : [{ key: '', value: '' }]
  );
  const [availManuallyEdited, setAvailManuallyEdited] = useState(!isNewResource);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [previewBroken, setPreviewBroken] = useState(false);

  const handleImageFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      setValidationError('Uploaded image must be smaller than 2 MB.');
      return;
    }
    const reader = new FileReader();
    reader.onloadend = () => {
      setFormData((prev) => ({ ...prev, imageUrl: reader.result as string }));
      setPreviewBroken(false);
      setValidationError(null);
    };
    reader.readAsDataURL(file);
  };

  const handleCategorySelect = (cat: string) => {
    setFormData((prev) => {
      const shouldUpdateDefaultImage =
        isNewResource &&
        (Object.values(CATEGORY_PREVIEW_MAP).includes(prev.imageUrl) || !prev.imageUrl);
      return {
        ...prev,
        category: cat as ResourceCategory,
        imageUrl: shouldUpdateDefaultImage && CATEGORY_PREVIEW_MAP[cat] ? CATEGORY_PREVIEW_MAP[cat] : prev.imageUrl,
      };
    });
    setPreviewBroken(false);
  };

  const handleStatusChange = (nextStatus: ResourceStatus) => {
    setFormData((prev) => ({
      ...prev,
      status: nextStatus,
      availableQuantity:
        nextStatus === 'Maintenance' || nextStatus === 'Unavailable'
          ? 0
          : nextStatus === 'Available'
          ? prev.totalQuantity
          : prev.availableQuantity,
    }));
  };

  const handleAddSpecRow = () => {
    setSpecs((prev) => [...prev, { key: '', value: '' }]);
  };

  const handleRemoveSpecRow = (index: number) => {
    setSpecs((prev) => (prev.length === 1 ? [{ key: '', value: '' }] : prev.filter((_, i) => i !== index)));
  };

  const handleSpecChange = (index: number, field: 'key' | 'value', val: string) => {
    setSpecs((prev) => prev.map((row, i) => (i === index ? { ...row, [field]: val } : row)));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setValidationError(null);

    if (formData.name.trim().length < 2) {
      setValidationError('Resource name must be at least 2 characters.');
      return;
    }
    if (formData.category.trim().length < 2) {
      setValidationError('Please enter or select a valid category.');
      return;
    }
    if (formData.location.trim().length < 2) {
      setValidationError('Please enter or select a campus location.');
      return;
    }
    if (formData.description.trim().length < 5) {
      setValidationError('Please write a description of at least 5 characters.');
      return;
    }
    const total = Math.max(1, Number(formData.totalQuantity) || 1);
    const avail = Math.max(0, Math.min(total, Number(formData.availableQuantity) || 0));

    const featuresArray = formData.features
      .split(',')
      .map((f) => f.trim())
      .filter(Boolean);

    const rulesArray = formData.rules
      .split(',')
      .map((r) => r.trim())
      .filter(Boolean);

    const validSpecs = specs
      .map((s) => ({ key: s.key.trim(), value: s.value.trim() }))
      .filter((s) => s.key && s.value);

    await onSubmit({
      ...formData,
      name: formData.name.trim(),
      category: formData.category.trim() as ResourceCategory,
      location: formData.location.trim(),
      description: formData.description.trim(),
      imageUrl: formData.imageUrl.trim() || DEFAULT_FALLBACK_IMG,
      features: featuresArray,
      rules: rulesArray,
      specifications: validSpecs,
      totalQuantity: total,
      availableQuantity: avail,
      maxDurationHours: Math.max(1, Math.min(720, Number(formData.maxDurationHours) || 8)),
      contactEmail: formData.contactEmail.trim() || undefined,
    });
  };

  const displayedError = validationError || serverError;

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-white rounded-3xl border border-[#E7E8F1] shadow-sm overflow-hidden"
      noValidate
    >
      {/* Header Banner */}
      <div className="px-6 sm:px-8 py-6 bg-gradient-to-r from-[#F5F6FC] via-white to-[#EDE9FE]/50 border-b border-[#E7E8F1] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start gap-3.5">
          <div className="w-11 h-11 rounded-2xl bg-[#6338E8] text-white flex items-center justify-center shrink-0 shadow-md shadow-[#6338E8]/25">
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
              <path strokeLinecap="round" strokeLinejoin="round" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
            </svg>
          </div>
          <div>
            <span className="text-[10px] font-bold uppercase tracking-widest text-[#6338E8] bg-[#EDE9FE] px-2.5 py-0.5 rounded-full">
              Fleet Catalog Enrollment
            </span>
            <h2 className="text-xl sm:text-2xl font-bold text-[#171B35] mt-1 tracking-tight">{title}</h2>
            <p className="text-xs text-[#737995] mt-0.5">
              Specify equipment specifications, inventory capacity, and booking rules for your university.
            </p>
          </div>
        </div>
      </div>

      <div className="p-6 sm:p-8 space-y-7">
        {displayedError && (
          <div
            role="alert"
            className="p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-xs sm:text-sm font-medium flex items-start gap-2.5"
          >
            <svg className="w-4 h-4 shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
              <circle cx="12" cy="12" r="10" />
              <line x1="12" y1="8" x2="12" y2="12" />
              <line x1="12" y1="16" x2="12.01" y2="16" />
            </svg>
            <span>{displayedError}</span>
          </div>
        )}

        {/* Section 1: Core Identity & Classification */}
        <section className="space-y-4">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#6338E8]">
            <span className="w-5 h-5 rounded-full bg-[#EDE9FE] flex items-center justify-center text-[11px]">1</span>
            <span>Core Resource Details</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-[#171B35] mb-1.5" htmlFor="res-name">
                Resource Name *
              </label>
              <input
                id="res-name"
                type="text"
                value={formData.name}
                onChange={(e) => {
                  setFormData({ ...formData, name: e.target.value });
                  if (validationError) setValidationError(null);
                }}
                placeholder="e.g. Sony FX3 Full-Frame Cinema Camera Kit"
                className="w-full px-4 py-2.5 border border-[#E7E8F1] rounded-xl text-sm text-[#171B35] bg-[#F5F6FC]/50 focus:bg-white placeholder:text-[#94A3B8] focus:outline-none focus:ring-2 focus:ring-[#6338E8]/20 focus:border-[#6338E8] transition"
              />
            </div>

            {/* Category + Preset Chips */}
            <div className="sm:col-span-1">
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-xs font-semibold text-[#171B35]" htmlFor="res-category">
                  Category *
                </label>
                <span className="text-[10px] text-[#6338E8] font-semibold">Pick preset or type custom</span>
              </div>
              <input
                id="res-category"
                type="text"
                value={formData.category}
                onChange={(e) => handleCategorySelect(e.target.value)}
                placeholder="e.g. Cameras, Robotics Kits, VR..."
                className="w-full px-4 py-2.5 border border-[#E7E8F1] rounded-xl text-sm text-[#171B35] bg-[#F5F6FC]/50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#6338E8]/20 focus:border-[#6338E8] transition"
              />
              <div className="flex flex-wrap gap-1.5 mt-2">
                {dynamicCategories.slice(0, 6).map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => handleCategorySelect(cat)}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition cursor-pointer ${
                      formData.category === cat
                        ? 'bg-[#6338E8] text-white shadow-2xs'
                        : 'bg-[#F5F6FC] text-[#5A607F] hover:bg-[#EDE9FE] hover:text-[#6338E8] border border-[#E7E8F1]'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            {/* Location + Preset Chips */}
            <div className="sm:col-span-1">
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-xs font-semibold text-[#171B35]" htmlFor="res-location">
                  Campus Location *
                </label>
                <span className="text-[10px] text-[#6338E8] font-semibold">Pick preset or type custom</span>
              </div>
              <input
                id="res-location"
                type="text"
                value={formData.location}
                onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                placeholder="e.g. Main Media Center - Room 102"
                className="w-full px-4 py-2.5 border border-[#E7E8F1] rounded-xl text-sm text-[#171B35] bg-[#F5F6FC]/50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#6338E8]/20 focus:border-[#6338E8] transition"
              />
              <div className="flex flex-wrap gap-1.5 mt-2">
                {dynamicLocations.slice(0, 4).map((loc) => (
                  <button
                    key={loc}
                    type="button"
                    onClick={() => setFormData({ ...formData, location: loc })}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition cursor-pointer truncate max-w-[180px] ${
                      formData.location === loc
                        ? 'bg-[#6338E8] text-white shadow-2xs'
                        : 'bg-[#F5F6FC] text-[#5A607F] hover:bg-[#EDE9FE] hover:text-[#6338E8] border border-[#E7E8F1]'
                    }`}
                    title={loc}
                  >
                    {loc}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Section 2: Media Preview & Upload */}
        <section className="space-y-4 pt-5 border-t border-[#E7E8F1]">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#6338E8]">
            <span className="w-5 h-5 rounded-full bg-[#EDE9FE] flex items-center justify-center text-[11px]">2</span>
            <span>Equipment Preview &amp; Image</span>
          </div>

          <div className="p-4 rounded-2xl bg-[#F5F6FC]/70 border border-[#E7E8F1] flex flex-col sm:flex-row gap-4 items-center">
            <div className="w-full sm:w-40 h-28 rounded-xl bg-white border border-[#E7E8F1] overflow-hidden flex items-center justify-center shrink-0">
              {formData.imageUrl && !previewBroken ? (
                <img
                  src={formData.imageUrl}
                  alt="Resource preview"
                  onError={() => setPreviewBroken(true)}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="text-center px-3 text-[11px] text-[#737995]">
                  <svg className="w-6 h-6 mx-auto mb-1 text-slate-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                  </svg>
                  No preview
                </div>
              )}
            </div>

            <div className="flex-1 w-full space-y-2.5">
              <label className="block text-xs font-semibold text-[#171B35]" htmlFor="res-image-url">
                Image URL or Upload Photo
              </label>
              <div className="flex flex-col sm:flex-row gap-2">
                <input
                  id="res-image-url"
                  type="url"
                  value={formData.imageUrl}
                  onChange={(e) => {
                    setFormData({ ...formData, imageUrl: e.target.value });
                    setPreviewBroken(false);
                  }}
                  placeholder="https://images.unsplash.com/..."
                  className="flex-1 px-3.5 py-2 border border-[#E7E8F1] rounded-xl text-xs sm:text-sm text-[#171B35] bg-white focus:outline-none focus:ring-2 focus:ring-[#6338E8]/20 focus:border-[#6338E8]"
                />
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleImageFileUpload}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="px-3.5 py-2 rounded-xl border border-[#6338E8]/30 bg-[#EDE9FE]/60 hover:bg-[#EDE9FE] text-[#6338E8] text-xs font-semibold transition inline-flex items-center justify-center gap-1.5 cursor-pointer shrink-0"
                >
                  <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
                  </svg>
                  <span>Upload Photo</span>
                </button>
              </div>
              <p className="text-[11px] text-[#737995]">
                Paste an equipment image link or upload a local PNG/JPG photo (max 2 MB).
              </p>
            </div>
          </div>
        </section>

        {/* Section 3: Capacity & Booking Rules */}
        <section className="space-y-4 pt-5 border-t border-[#E7E8F1]">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#6338E8]">
            <span className="w-5 h-5 rounded-full bg-[#EDE9FE] flex items-center justify-center text-[11px]">3</span>
            <span>Inventory Capacity &amp; Policies</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#171B35] mb-1.5" htmlFor="res-total">
                Total Units *
              </label>
              <input
                id="res-total"
                type="number"
                min={1}
                value={formData.totalQuantity}
                onChange={(e) => {
                  const total = Math.max(1, parseInt(e.target.value) || 1);
                  setFormData((prev) => ({
                    ...prev,
                    totalQuantity: total,
                    availableQuantity:
                      !availManuallyEdited && prev.status === 'Available'
                        ? total
                        : Math.min(prev.availableQuantity, total),
                  }));
                }}
                className="w-full px-3.5 py-2.5 border border-[#E7E8F1] rounded-xl text-sm font-mono tabular-nums text-[#171B35] bg-[#F5F6FC]/50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#6338E8]/20 focus:border-[#6338E8]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#171B35] mb-1.5" htmlFor="res-avail">
                Available Units *
              </label>
              <input
                id="res-avail"
                type="number"
                min={0}
                max={formData.totalQuantity}
                value={formData.availableQuantity}
                onChange={(e) => {
                  setAvailManuallyEdited(true);
                  const val = Math.max(0, Math.min(parseInt(e.target.value) || 0, formData.totalQuantity));
                  setFormData((prev) => ({
                    ...prev,
                    availableQuantity: val,
                    status:
                      prev.status === 'Maintenance'
                        ? 'Maintenance'
                        : val === 0
                        ? 'Unavailable'
                        : val < prev.totalQuantity
                        ? 'Partially Available'
                        : 'Available',
                  }));
                }}
                className="w-full px-3.5 py-2.5 border border-[#E7E8F1] rounded-xl text-sm font-mono tabular-nums text-[#171B35] bg-[#F5F6FC]/50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#6338E8]/20 focus:border-[#6338E8]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#171B35] mb-1.5" htmlFor="res-duration">
                Max Loan Hours *
              </label>
              <input
                id="res-duration"
                type="number"
                min={1}
                max={720}
                value={formData.maxDurationHours}
                onChange={(e) =>
                  setFormData({ ...formData, maxDurationHours: Math.max(1, parseInt(e.target.value) || 1) })
                }
                className="w-full px-3.5 py-2.5 border border-[#E7E8F1] rounded-xl text-sm font-mono tabular-nums text-[#171B35] bg-[#F5F6FC]/50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#6338E8]/20 focus:border-[#6338E8]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#171B35] mb-1.5" htmlFor="res-status">
                Operational Status *
              </label>
              <select
                id="res-status"
                value={formData.status}
                onChange={(e) => handleStatusChange(e.target.value as ResourceStatus)}
                className="w-full px-3.5 py-2.5 border border-[#E7E8F1] rounded-xl text-sm text-[#171B35] bg-[#F5F6FC]/50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#6338E8]/20 focus:border-[#6338E8]"
              >
                <option value="Available">Available</option>
                <option value="Partially Available">Partially Available</option>
                <option value="Unavailable">Unavailable</option>
                <option value="Maintenance">Maintenance</option>
              </select>
            </div>
          </div>
        </section>

        {/* Section 4: Description, Features, Rules & Specs */}
        <section className="space-y-4 pt-5 border-t border-[#E7E8F1]">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#6338E8]">
            <span className="w-5 h-5 rounded-full bg-[#EDE9FE] flex items-center justify-center text-[11px]">4</span>
            <span>Specifications &amp; Guidelines</span>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="block text-xs font-semibold text-[#171B35]" htmlFor="res-desc">
                Description *
              </label>
              <span className="text-[11px] text-[#737995] tabular-nums">
                {formData.description.trim().length} chars (min 5)
              </span>
            </div>
            <textarea
              id="res-desc"
              rows={3}
              value={formData.description}
              onChange={(e) => {
                setFormData({ ...formData, description: e.target.value });
                if (validationError) setValidationError(null);
              }}
              placeholder="Brief details about hardware capabilities, included accessories, or usage guidelines..."
              className="w-full px-4 py-2.5 border border-[#E7E8F1] rounded-xl text-sm text-[#171B35] bg-[#F5F6FC]/50 focus:bg-white placeholder:text-[#94A3B8] focus:outline-none focus:ring-2 focus:ring-[#6338E8]/20 focus:border-[#6338E8] transition"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#171B35] mb-1.5" htmlFor="res-features">
                Key Features (comma separated)
              </label>
              <input
                id="res-features"
                type="text"
                value={formData.features}
                onChange={(e) => setFormData({ ...formData, features: e.target.value })}
                placeholder="e.g. 4K 120p, Dual SD Slots, XLR Handle"
                className="w-full px-3.5 py-2.5 border border-[#E7E8F1] rounded-xl text-sm text-[#171B35] bg-[#F5F6FC]/50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#6338E8]/20 focus:border-[#6338E8]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#171B35] mb-1.5" htmlFor="res-rules">
                Usage Instructions (comma separated)
              </label>
              <input
                id="res-rules"
                type="text"
                value={formData.rules}
                onChange={(e) => setFormData({ ...formData, rules: e.target.value })}
                placeholder="e.g. Requires lab clearance, Pack cables securely"
                className="w-full px-3.5 py-2.5 border border-[#E7E8F1] rounded-xl text-sm text-[#171B35] bg-[#F5F6FC]/50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#6338E8]/20 focus:border-[#6338E8]"
              />
            </div>
          </div>

          {/* Technical Specifications Key-Value Builder */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <label className="block text-xs font-semibold text-[#171B35]">
                Technical Specifications (optional)
              </label>
              <button
                type="button"
                onClick={handleAddSpecRow}
                className="text-xs font-semibold text-[#6338E8] hover:underline cursor-pointer"
              >
                + Add Spec Row
              </button>
            </div>
            <div className="space-y-2">
              {specs.map((row, idx) => (
                <div key={idx} className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center">
                  <input
                    type="text"
                    value={row.key}
                    onChange={(e) => handleSpecChange(idx, 'key', e.target.value)}
                    placeholder="Spec name (e.g. Sensor)"
                    className="sm:col-span-5 px-3 py-2 border border-[#E7E8F1] rounded-xl text-xs text-[#171B35] bg-[#F5F6FC]/50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#6338E8]/20"
                  />
                  <input
                    type="text"
                    value={row.value}
                    onChange={(e) => handleSpecChange(idx, 'value', e.target.value)}
                    placeholder="Value (e.g. 30.4MP Full-Frame)"
                    className="sm:col-span-6 px-3 py-2 border border-[#E7E8F1] rounded-xl text-xs text-[#171B35] bg-[#F5F6FC]/50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#6338E8]/20"
                  />
                  <button
                    type="button"
                    onClick={() => handleRemoveSpecRow(idx)}
                    aria-label="Remove specification row"
                    className="sm:col-span-1 h-8 rounded-xl border border-[#E7E8F1] text-[#737995] hover:text-rose-600 hover:border-rose-200 flex items-center justify-center transition cursor-pointer"
                  >
                    <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                      <line x1="18" y1="6" x2="6" y2="18" />
                      <line x1="6" y1="6" x2="18" y2="18" />
                    </svg>
                  </button>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Footer Actions */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-5 border-t border-[#E7E8F1]">
          <label className="flex items-center gap-3 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={formData.requiresApproval}
              onChange={(e) => setFormData({ ...formData, requiresApproval: e.target.checked })}
              className="rounded border-slate-300 text-[#6338E8] focus:ring-[#6338E8] h-4 w-4 cursor-pointer accent-[#6338E8]"
            />
            <div>
              <span className="text-sm font-semibold text-[#171B35] block leading-tight">
                Requires supervisor / lab staff sign-off
              </span>
              <span className="text-[11px] text-[#737995]">
                Hold student booking requests in Pending Approvals until reviewed
              </span>
            </div>
          </label>

          <div className="flex items-center gap-3 self-end sm:self-auto">
            {onCancel && (
              <button
                type="button"
                onClick={onCancel}
                className="px-4 py-2.5 border border-[#E7E8F1] hover:bg-[#F5F6FC] text-[#171B35] font-semibold text-xs rounded-xl transition cursor-pointer"
              >
                Cancel
              </button>
            )}

            <button
              type="submit"
              disabled={isLoading}
              className="px-6 py-2.5 bg-[#6338E8] hover:bg-[#5228D0] disabled:opacity-60 text-white font-semibold text-xs rounded-xl shadow-md shadow-[#6338E8]/25 transition inline-flex items-center gap-2 cursor-pointer"
            >
              {isLoading ? (
                <>
                  <svg className="w-3.5 h-3.5 animate-spin" viewBox="0 0 24 24" fill="none">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z" />
                  </svg>
                  <span>Saving Resource...</span>
                </>
              ) : (
                <>
                  <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
                    <polyline points="20 6 9 17 4 12" />
                  </svg>
                  <span>Save Resource</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </form>
  );
}
