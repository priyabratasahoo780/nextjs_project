export type StockStatusType = 'In Stock' | 'Low Stock' | 'Out of Stock' | 'Maintenance';

export type ConditionType = 'Excellent' | 'Good' | 'Damaged' | 'Missing Parts' | 'Needs Cleaning';

export interface InventoryItem {
  id: string;
  name: string;
  sku: string;
  category: string;
  totalQty: number;
  availableQty: number;
  threshold: number;
  location: string;
  status: StockStatusType;
  unitPrice?: number;
  lastAudited?: string;
}

export interface IssueRecord {
  id: string;
  resourceId?: string;
  itemId?: string;
  itemName: string;
  sku: string;
  recipientId: string;
  recipientName: string;
  recipientEmail: string;
  issuedBy: string;
  issuedAt: string;
  expectedReturnDate: string;
  status: 'Issued' | 'Returned' | 'Overdue';
  conditionAtIssue: ConditionType;
  notes?: string;
}

export interface ReturnRecord {
  id: string;
  issueRecordId: string;
  itemName: string;
  returnedBy: string;
  receivedBy: string;
  returnedAt: string;
  conditionAtReturn: ConditionType;
  remarks?: string;
  fineAmount?: number;
}

