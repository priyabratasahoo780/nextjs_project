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
  const [customCategoryMode, setCustomCategoryMode] = useState(
    Boolean(initialData?.category && !dynamicCategories.includes(initialData.category))
  );
  const [customLocationMode, setCustomLocationMode] = useState(
    Boolean(initialData?.location && !dynamicLocations.includes(initialData.location))
  );
  const [showImageUrlInput, setShowImageUrlInput] = useState(false);
  const [showAdvancedSpecs, setShowAdvancedSpecs] = useState(
    Boolean(
      (initialData?.features && initialData.features.length > 0) ||
        (initialData?.rules && initialData.rules.length > 0) ||
        (initialData?.specifications && initialData.specifications.length > 0)
    )
  );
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
  const readyChecks = [
    formData.name.trim().length >= 2,
    formData.category.trim().length >= 2,
    formData.location.trim().length >= 2,
    formData.description.trim().length >= 5,
  ];
  const completedRequired = readyChecks.filter(Boolean).length;
  const advancedConfiguredCount =
    formData.features.split(',').map((f) => f.trim()).filter(Boolean).length +
    formData.rules.split(',').map((r) => r.trim()).filter(Boolean).length +
    specs.filter((s) => s.key.trim() && s.value.trim()).length;

  return (
    <form onSubmit={handleSubmit} className="space-y-6" noValidate>
      {/* Top Studio Header Card */}
      <div className="bg-white rounded-2xl border border-[#E7E8F1] px-6 py-5 shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start gap-3.5">
          <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-[#7C4DFF] to-[#5B32E8] text-white flex items-center justify-center shrink-0 shadow-md shadow-[#6338E8]/25">
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
              <path strokeLinecap="round" strokeLinejoin="round" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
            </svg>
          </div>
          <div>
            <span className="inline-block text-[10px] font-bold uppercase tracking-widest text-[#6338E8] bg-[#EDE9FE] px-2.5 py-0.5 rounded-full">
              Fleet Catalog Enrollment
            </span>
            <h1 className="text-xl sm:text-2xl font-bold text-[#171B35] mt-1 tracking-tight">{title}</h1>
            <p className="text-xs text-[#737995] mt-0.5">
              Fill in the essentials on the left and preview how students see this resource in real time.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0 self-start sm:self-center">
          <span
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border tabular-nums ${
              completedRequired === 4
                ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                : 'bg-[#F5F6FC] text-[#5A607F] border-[#E7E8F1]'
            }`}
          >
            <span
              className={`w-2 h-2 rounded-full ${
                completedRequired === 4 ? 'bg-emerald-500' : 'bg-[#6338E8]'
              }`}
            />
            <span>{completedRequired === 4 ? 'Ready to Save' : `${completedRequired}/4 Required`}</span>
          </span>
        </div>
      </div>

      {displayedError && (
        <div
          role="alert"
          className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-xs sm:text-sm font-medium flex items-start gap-2.5 shadow-2xs"
        >
          <svg className="w-4 h-4 shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
            <circle cx="12" cy="12" r="10" />
            <line x1="12" y1="8" x2="12" y2="12" />
            <line x1="12" y1="16" x2="12.01" y2="16" />
          </svg>
          <span>{displayedError}</span>
        </div>
      )}

      {/* Clean 2-Column Studio Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Clean Step Cards */}
        <div className="lg:col-span-7 space-y-5">
          {/* Card 1: Core Identity & Placement */}
          <section className="bg-white rounded-2xl border border-[#E7E8F1] p-5 sm:p-6 shadow-2xs space-y-5">
            <div className="flex items-center gap-2.5 pb-3 border-b border-slate-100">
              <span className="w-6 h-6 rounded-lg bg-[#EDE9FE] text-[#6338E8] flex items-center justify-center text-xs font-bold">
                1
              </span>
              <div>
                <h2 className="text-sm font-bold text-[#171B35]">Essential Resource Details</h2>
                <p className="text-[11px] text-[#737995]">Name, category, campus room, and short overview.</p>
              </div>
            </div>

            {/* Resource Name */}
            <div>
              <label className="block text-xs font-semibold text-[#171B35] mb-1.5" htmlFor="res-name">
                Resource Name <span className="text-rose-500">*</span>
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
                className="w-full px-4 py-2.5 border border-[#E7E8F1] rounded-xl text-sm text-[#171B35] bg-[#FAFBFD] focus:bg-white placeholder:text-[#94A3B8] focus:outline-none focus:ring-2 focus:ring-[#6338E8]/20 focus:border-[#6338E8] transition"
              />
            </div>

            {/* Category Selector */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="block text-xs font-semibold text-[#171B35]" htmlFor="res-category">
                  Category <span className="text-rose-500">*</span>
                </label>
                <button
                  type="button"
                  onClick={() => {
                    const nextMode = !customCategoryMode;
                    setCustomCategoryMode(nextMode);
                    if (!nextMode && !dynamicCategories.includes(formData.category)) {
                      handleCategorySelect(dynamicCategories[0]);
                    }
                  }}
                  className="text-[11px] font-semibold text-[#6338E8] hover:underline cursor-pointer"
                >
                  {customCategoryMode ? 'Choose preset category' : '+ Custom category'}
                </button>
              </div>

              {customCategoryMode ? (
                <input
                  id="res-category"
                  type="text"
                  value={formData.category}
                  onChange={(e) => handleCategorySelect(e.target.value)}
                  placeholder="Type custom category (e.g. Audio Gear, Robotics Kits)"
                  className="w-full px-4 py-2.5 border border-[#E7E8F1] rounded-xl text-sm text-[#171B35] bg-[#FAFBFD] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#6338E8]/20 focus:border-[#6338E8] transition"
                />
              ) : (
                <div className="flex flex-wrap gap-2">
                  {dynamicCategories.map((cat) => {
                    const selected = formData.category === cat;
                    return (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => handleCategorySelect(cat)}
                        className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition cursor-pointer border ${
                          selected
                            ? 'bg-[#6338E8] text-white border-[#6338E8] shadow-xs'
                            : 'bg-[#FAFBFD] text-[#475569] hover:bg-[#EDE9FE]/60 hover:text-[#6338E8] border-[#E7E8F1]'
                        }`}
                      >
                        {cat}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Campus Location */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-xs font-semibold text-[#171B35]" htmlFor="res-location">
                  Campus Location <span className="text-rose-500">*</span>
                </label>
                <button
                  type="button"
                  onClick={() => {
                    const nextMode = !customLocationMode;
                    setCustomLocationMode(nextMode);
                    if (!nextMode && !dynamicLocations.includes(formData.location)) {
                      setFormData({ ...formData, location: dynamicLocations[0] || '' });
                    }
                  }}
                  className="text-[11px] font-semibold text-[#6338E8] hover:underline cursor-pointer"
                >
                  {customLocationMode ? 'Pick existing campus room' : '+ Add custom room/lab'}
                </button>
              </div>

              {customLocationMode ? (
                <input
                  id="res-location"
                  type="text"
                  value={formData.location}
                  onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                  placeholder="e.g. Innovation Block - Studio 204"
                  className="w-full px-4 py-2.5 border border-[#E7E8F1] rounded-xl text-sm text-[#171B35] bg-[#FAFBFD] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#6338E8]/20 focus:border-[#6338E8] transition"
                />
              ) : (
                <div className="relative">
                  <select
                    id="res-location"
                    value={formData.location}
                    onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                    className="w-full pl-4 pr-10 py-2.5 border border-[#E7E8F1] rounded-xl text-sm text-[#171B35] bg-[#FAFBFD] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#6338E8]/20 focus:border-[#6338E8] transition appearance-none cursor-pointer"
                  >
                    {dynamicLocations.map((loc) => (
                      <option key={loc} value={loc}>
                        {loc}
                      </option>
                    ))}
                  </select>
                  <svg
                    className="w-4 h-4 text-[#737995] absolute right-3.5 top-3 pointer-events-none"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth="2"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                  </svg>
                </div>
              )}
            </div>

            {/* Description */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-xs font-semibold text-[#171B35]" htmlFor="res-desc">
                  Description <span className="text-rose-500">*</span>
                </label>
                <span
                  className={`text-[11px] font-medium tabular-nums ${
                    formData.description.trim().length >= 5 ? 'text-emerald-600' : 'text-[#737995]'
                  }`}
                >
                  {formData.description.trim().length >= 5
                    ? `${formData.description.trim().length} chars`
                    : `${formData.description.trim().length}/5 min chars`}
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
                placeholder="Brief details about hardware capabilities, included accessories, or booking guidelines..."
                className="w-full px-4 py-2.5 border border-[#E7E8F1] rounded-xl text-sm text-[#171B35] bg-[#FAFBFD] focus:bg-white placeholder:text-[#94A3B8] focus:outline-none focus:ring-2 focus:ring-[#6338E8]/20 focus:border-[#6338E8] transition"
              />
            </div>
          </section>

          {/* Card 2: Capacity & Booking Policy */}
          <section className="bg-white rounded-2xl border border-[#E7E8F1] p-5 sm:p-6 shadow-2xs space-y-5">
            <div className="flex items-center gap-2.5 pb-3 border-b border-slate-100">
              <span className="w-6 h-6 rounded-lg bg-[#EDE9FE] text-[#6338E8] flex items-center justify-center text-xs font-bold">
                2
              </span>
              <div>
                <h2 className="text-sm font-bold text-[#171B35]">Capacity &amp; Loan Policies</h2>
                <p className="text-[11px] text-[#737995]">Configure stock counts, loan limits, and approval workflow.</p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#171B35] mb-1.5" htmlFor="res-total">
                  Total Fleet Units *
                </label>
                <div className="flex items-center border border-[#E7E8F1] rounded-xl bg-[#FAFBFD] overflow-hidden">
                  <button
                    type="button"
                    onClick={() => {
                      const total = Math.max(1, formData.totalQuantity - 1);
                      setFormData((prev) => ({
                        ...prev,
                        totalQuantity: total,
                        availableQuantity:
                          !availManuallyEdited && prev.status === 'Available'
                            ? total
                            : Math.min(prev.availableQuantity, total),
                      }));
                    }}
                    className="px-3.5 py-2.5 text-sm font-bold text-[#5A607F] hover:bg-[#EDE9FE]/50 hover:text-[#6338E8] transition cursor-pointer"
                    aria-label="Decrease total units"
                  >
                    -
                  </button>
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
                    className="w-full py-2.5 text-center text-sm font-semibold font-mono tabular-nums text-[#171B35] bg-transparent focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      const total = formData.totalQuantity + 1;
                      setFormData((prev) => ({
                        ...prev,
                        totalQuantity: total,
                        availableQuantity:
                          !availManuallyEdited && prev.status === 'Available' ? total : prev.availableQuantity,
                      }));
                    }}
                    className="px-3.5 py-2.5 text-sm font-bold text-[#5A607F] hover:bg-[#EDE9FE]/50 hover:text-[#6338E8] transition cursor-pointer"
                    aria-label="Increase total units"
                  >
                    +
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#171B35] mb-1.5" htmlFor="res-avail">
                  Currently Available *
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
                  className="w-full px-3.5 py-2.5 border border-[#E7E8F1] rounded-xl text-sm font-semibold font-mono tabular-nums text-[#171B35] bg-[#FAFBFD] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#6338E8]/20 focus:border-[#6338E8]"
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="block text-xs font-semibold text-[#171B35]" htmlFor="res-duration">
                    Max Loan Duration *
                  </label>
                  <span className="text-[11px] text-[#737995]">Hours</span>
                </div>
                <input
                  id="res-duration"
                  type="number"
                  min={1}
                  max={720}
                  value={formData.maxDurationHours}
                  onChange={(e) =>
                    setFormData({ ...formData, maxDurationHours: Math.max(1, parseInt(e.target.value) || 1) })
                  }
                  className="w-full px-3.5 py-2.5 border border-[#E7E8F1] rounded-xl text-sm font-semibold font-mono tabular-nums text-[#171B35] bg-[#FAFBFD] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#6338E8]/20 focus:border-[#6338E8]"
                />
                <div className="flex items-center gap-1.5 mt-2">
                  {[2, 4, 8, 24, 72].map((hrs) => (
                    <button
                      key={hrs}
                      type="button"
                      onClick={() => setFormData({ ...formData, maxDurationHours: hrs })}
                      className={`px-2 py-0.5 rounded-lg text-[11px] font-semibold transition cursor-pointer ${
                        formData.maxDurationHours === hrs
                          ? 'bg-[#6338E8] text-white'
                          : 'bg-[#F5F6FC] text-[#5A607F] hover:bg-[#EDE9FE] hover:text-[#6338E8]'
                      }`}
                    >
                      {hrs}h
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#171B35] mb-1.5" htmlFor="res-status">
                  Operational Status *
                </label>
                <div className="relative">
                  <select
                    id="res-status"
                    value={formData.status}
                    onChange={(e) => handleStatusChange(e.target.value as ResourceStatus)}
                    className="w-full pl-3.5 pr-10 py-2.5 border border-[#E7E8F1] rounded-xl text-sm text-[#171B35] bg-[#FAFBFD] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#6338E8]/20 focus:border-[#6338E8] appearance-none cursor-pointer"
                  >
                    <option value="Available">Available</option>
                    <option value="Partially Available">Partially Available</option>
                    <option value="Unavailable">Unavailable</option>
                    <option value="Maintenance">Maintenance</option>
                  </select>
                  <svg
                    className="w-4 h-4 text-[#737995] absolute right-3.5 top-3 pointer-events-none"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth="2"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                  </svg>
                </div>
              </div>
            </div>

            {/* Clean Toggle Switch for Approval Sign-off */}
            <div className="p-4 rounded-xl bg-[#F8F9FD] border border-[#E7E8F1] flex items-center justify-between gap-4">
              <div>
                <p className="text-xs sm:text-sm font-semibold text-[#171B35]">
                  Requires supervisor / lab staff sign-off
                </p>
                <p className="text-[11px] text-[#737995] mt-0.5">
                  {formData.requiresApproval
                    ? 'Student booking requests enter Pending Approvals until reviewed.'
                    : 'Students can reserve available time slots with instant confirmation.'}
                </p>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={formData.requiresApproval}
                onClick={() => setFormData({ ...formData, requiresApproval: !formData.requiresApproval })}
                className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ${
                  formData.requiresApproval ? 'bg-[#6338E8]' : 'bg-slate-300'
                }`}
              >
                <span
                  className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-sm transition duration-200 ${
                    formData.requiresApproval ? 'translate-x-5' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>
          </section>

          {/* Card 3: Collapsible Optional Features & Technical Specs */}
          <section className="bg-white rounded-2xl border border-[#E7E8F1] shadow-2xs overflow-hidden">
            <button
              type="button"
              onClick={() => setShowAdvancedSpecs((prev) => !prev)}
              className="w-full px-5 sm:px-6 py-4 flex items-center justify-between gap-3 text-left hover:bg-[#FAFBFD] transition cursor-pointer"
            >
              <div className="flex items-center gap-2.5">
                <span className="w-6 h-6 rounded-lg bg-[#F5F6FC] text-[#5A607F] border border-[#E7E8F1] flex items-center justify-center text-xs font-bold">
                  3
                </span>
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="text-sm font-bold text-[#171B35]">Features, Usage Rules &amp; Specs</h2>
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-[#F5F6FC] text-[#737995] border border-[#E7E8F1]">
                      {advancedConfiguredCount > 0 ? `${advancedConfiguredCount} configured` : 'Optional'}
                    </span>
                  </div>
                  <p className="text-[11px] text-[#737995]">
                    Add key features, handling guidelines, or hardware specifications.
                  </p>
                </div>
              </div>
              <svg
                className={`w-4 h-4 text-[#737995] transition-transform duration-200 shrink-0 ${
                  showAdvancedSpecs ? 'rotate-180 text-[#6338E8]' : ''
                }`}
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth="2"
              >
                <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
              </svg>
            </button>

            {showAdvancedSpecs && (
              <div className="px-5 sm:px-6 pb-6 pt-2 border-t border-slate-100 space-y-4">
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
                      className="w-full px-3.5 py-2.5 border border-[#E7E8F1] rounded-xl text-xs sm:text-sm text-[#171B35] bg-[#FAFBFD] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#6338E8]/20"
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
                      placeholder="e.g. Requires lab clearance, Pack cables"
                      className="w-full px-3.5 py-2.5 border border-[#E7E8F1] rounded-xl text-xs sm:text-sm text-[#171B35] bg-[#FAFBFD] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#6338E8]/20"
                    />
                  </div>
                </div>

                {/* Technical Specifications Key-Value Builder */}
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between">
                    <label className="block text-xs font-semibold text-[#171B35]">
                      Technical Specifications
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
                          className="sm:col-span-5 px-3 py-2 border border-[#E7E8F1] rounded-xl text-xs text-[#171B35] bg-[#FAFBFD] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#6338E8]/20"
                        />
                        <input
                          type="text"
                          value={row.value}
                          onChange={(e) => handleSpecChange(idx, 'value', e.target.value)}
                          placeholder="Value (e.g. 30.4MP Full-Frame)"
                          className="sm:col-span-6 px-3 py-2 border border-[#E7E8F1] rounded-xl text-xs text-[#171B35] bg-[#FAFBFD] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#6338E8]/20"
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
              </div>
            )}
          </section>
        </div>

        {/* Right Column: Sticky Live Catalog Preview & Media Manager */}
        <div className="lg:col-span-5 lg:sticky lg:top-24 space-y-4">
          <div className="bg-white rounded-2xl border border-[#E7E8F1] shadow-sm overflow-hidden">
            <div className="px-5 py-3.5 border-b border-slate-100 flex items-center justify-between bg-[#FAFBFD]">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#6338E8]">
                Live Student Catalog Preview
              </span>
              <span
                className={`px-2.5 py-0.5 rounded-full text-[10px] font-semibold border ${
                  formData.status === 'Available'
                    ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                    : formData.status === 'Partially Available'
                    ? 'bg-amber-50 text-amber-700 border-amber-200'
                    : 'bg-rose-50 text-rose-700 border-rose-200'
                }`}
              >
                {formData.status}
              </span>
            </div>

            {/* Clean Equipment Photo Area */}
            <div className="p-5 space-y-4">
              <div className="relative aspect-[16/10] w-full rounded-xl bg-[#F5F6FC] border border-[#E7E8F1] overflow-hidden flex items-center justify-center group">
                {formData.imageUrl && !previewBroken ? (
                  <img
                    src={formData.imageUrl}
                    alt="Resource preview"
                    onError={() => setPreviewBroken(true)}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="text-center px-4 text-xs text-[#737995]">
                    <svg className="w-8 h-8 mx-auto mb-1.5 text-slate-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.6} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                    </svg>
                    Upload photo or paste an image link
                  </div>
                )}

                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleImageFileUpload}
                  className="hidden"
                />
                <div className="absolute bottom-2.5 right-2.5 flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="px-3 py-1.5 rounded-lg bg-white/95 hover:bg-white text-[#171B35] text-[11px] font-semibold shadow-sm border border-[#E7E8F1] inline-flex items-center gap-1.5 cursor-pointer transition"
                  >
                    <svg className="w-3.5 h-3.5 text-[#6338E8]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
                    </svg>
                    <span>Upload Photo</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowImageUrlInput((prev) => !prev)}
                    className="px-2.5 py-1.5 rounded-lg bg-[#171B35]/85 hover:bg-[#171B35] text-white text-[11px] font-semibold shadow-sm cursor-pointer transition"
                  >
                    {showImageUrlInput ? 'Hide URL' : 'Paste URL'}
                  </button>
                </div>
              </div>

              {showImageUrlInput && (
                <div>
                  <label className="block text-[11px] font-semibold text-[#5A607F] mb-1" htmlFor="res-image-url">
                    Custom Image Link
                  </label>
                  <input
                    id="res-image-url"
                    type="url"
                    value={formData.imageUrl}
                    onChange={(e) => {
                      setFormData({ ...formData, imageUrl: e.target.value });
                      setPreviewBroken(false);
                    }}
                    placeholder="https://images.unsplash.com/..."
                    className="w-full px-3 py-2 border border-[#E7E8F1] rounded-xl text-xs text-[#171B35] bg-[#FAFBFD] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#6338E8]/20 focus:border-[#6338E8]"
                  />
                </div>
              )}

              {/* Live Resource Metadata Preview */}
              <div className="space-y-2.5 pt-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="px-2.5 py-0.5 rounded-full bg-[#EDE9FE] text-[#6338E8] text-[10px] font-bold">
                    {formData.category || 'Category'}
                  </span>
                  <span className="text-[11px] font-medium text-[#737995]">
                    {formData.requiresApproval ? 'Approval Required' : 'Instant Booking'}
                  </span>
                </div>

                <div>
                  <h3 className={`text-base font-bold leading-snug ${formData.name.trim() ? 'text-[#171B35]' : 'text-[#94A3B8]'}`}>
                    {formData.name.trim() || 'Resource Name Preview'}
                  </h3>
                  <p className="text-xs text-[#737995] mt-0.5 truncate">
                    {formData.location || 'Campus Location'}
                  </p>
                </div>

                <p className="text-xs text-[#5A607F] line-clamp-2 min-h-[32px]">
                  {formData.description.trim() || 'Your concise equipment overview will appear here for students.'}
                </p>

                <div className="grid grid-cols-2 gap-2.5 pt-2 border-t border-slate-100 text-xs">
                  <div className="p-2.5 rounded-xl bg-[#FAFBFD] border border-[#E7E8F1]">
                    <span className="text-[10px] font-semibold uppercase text-[#737995] block">Availability</span>
                    <span className="font-bold text-[#171B35] tabular-nums">
                      {formData.availableQuantity} / {formData.totalQuantity} Units
                    </span>
                  </div>
                  <div className="p-2.5 rounded-xl bg-[#FAFBFD] border border-[#E7E8F1]">
                    <span className="text-[10px] font-semibold uppercase text-[#737995] block">Max Loan</span>
                    <span className="font-bold text-[#171B35] tabular-nums">
                      Up to {formData.maxDurationHours} hrs
                    </span>
                  </div>
                </div>
              </div>

              {/* Primary Form Submit & Cancel Buttons */}
              <div className="pt-3 border-t border-slate-100 flex items-center gap-2.5">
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
                  className="flex-1 px-5 py-2.5 bg-[#6338E8] hover:bg-[#5228D0] disabled:opacity-60 text-white font-semibold text-xs sm:text-sm rounded-xl shadow-md shadow-[#6338E8]/25 transition inline-flex items-center justify-center gap-2 cursor-pointer"
                >
                  {isLoading ? (
                    <>
                      <svg className="w-4 h-4 animate-spin" viewBox="0 0 24 24" fill="none">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z" />
                      </svg>
                      <span>Saving Resource...</span>
                    </>
                  ) : (
                    <>
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
                        <polyline points="20 6 9 17 4 12" />
                      </svg>
                      <span>Save Resource</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </form>
  );
}
