export type ResourceCategory =
  | 'Cameras'
  | 'Laptops'
  | 'Projectors'
  | 'Meeting Rooms'
  | 'Laboratory Equipment'
  | 'Sports Equipment'
  | (string & {});

export type ResourceStatus = 'Available' | 'Partially Available' | 'Unavailable' | 'Maintenance';

export interface ResourceSpecification {
  key: string;
  value: string;
}

export interface Resource {
  id: string;
  name: string;
  category: ResourceCategory;
  location: string;
  totalQuantity: number;
  availableQuantity: number;
  status: ResourceStatus;
  description: string;
  imageUrl: string;
  features: string[];
  specifications?: ResourceSpecification[];
  rules?: string[];
  requiresApproval?: boolean;
  maxDurationHours?: number;
  contactEmail?: string;
  universityCode?: string;
  universityName?: string;
}

export interface ResourceFilterParams {
  category?: ResourceCategory | 'All';
  status?: ResourceStatus | 'All';
  searchQuery?: string;
  location?: string;
  sortBy?: 'name-asc' | 'name-desc' | 'availability' | 'quantity';
}
