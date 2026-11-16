export type ResourceCategory =
  | 'Computing'
  | 'Audio/Visual'
  | 'Lab Equipment'
  | 'Rooms & Spaces'
  | 'Sports & Recreation'
  | 'Other';

export type ResourceStatus = 'Available' | 'Booked' | 'Maintenance' | 'Reserved';

export interface ResourceSpecification {
  key: string;
  value: string;
}

export interface Resource {
  id: string;
  name: string;
  category: ResourceCategory;
  location: string;
  status: ResourceStatus;
  capacity?: number;
  description: string;
  imageUrl?: string;
  features: string[];
  specifications?: ResourceSpecification[];
  requiresApproval?: boolean;
  maxDurationHours?: number;
  availableDays?: string[];
  contactEmail?: string;
}

export interface ResourceFilterParams {
  category?: ResourceCategory | 'All';
  status?: ResourceStatus | 'All';
  searchQuery?: string;
  location?: string;
}

