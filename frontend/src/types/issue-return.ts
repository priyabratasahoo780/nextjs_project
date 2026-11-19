import { ResourceCategory } from './resource';

export type IssueStatus =
  | 'Issued'
  | 'Partially Returned'
  | 'Returned'
  | 'Overdue'
  | 'Damaged'
  | 'Missing';

export type ReturnCondition = 'Excellent' | 'Good' | 'Damaged' | 'Missing';

export interface ReturnAuditEntry {
  id: string; // e.g. RET-2026-00042
  issueId: string;
  issueReference: string;
  returnedQuantity: number;
  condition: ReturnCondition;
  actualReturnDate: string;
  damageDescription?: string;
  missingReason?: string;
  adminNotes?: string;
  receivedBy: string;
  createdAt: string;
}

export interface IssueRecord {
  id: string; // e.g. ISS-2026-00125
  bookingId: string;
  bookingReference: string;
  resourceId: string;
  resourceName: string;
  resourceImageUrl?: string;
  category: ResourceCategory;
  studentName: string;
  studentEmail: string;
  department: string;
  studentOrEmployeeId?: string;
  approvedQuantity: number;
  issuedQuantity: number;
  returnedQuantity: number;
  outstandingQuantity: number;
  issueDate: string;
  expectedReturnDate: string;
  actualReturnDate?: string;
  issuedBy: string;
  issueNotes?: string;
  status: IssueStatus;
  conditionAtReturn?: ReturnCondition;
  returns: ReturnAuditEntry[];
  location?: string;
  createdAt: string;
  updatedAt?: string;
}

export interface ReturnRecord {
  id: string; // e.g. RET-2026-00042
  issueId: string;
  issueReference: string;
  bookingReference: string;
  resourceId: string;
  resourceName: string;
  category: ResourceCategory;
  studentName: string;
  studentEmail: string;
  issuedQuantity: number;
  previouslyReturnedQuantity: number;
  returningQuantity: number;
  outstandingAfterReturn: number;
  actualReturnDate: string;
  condition: ReturnCondition;
  damageDescription?: string;
  missingReason?: string;
  adminNotes?: string;
  receivedBy: string;
  createdAt: string;
}

export interface CreateIssueInput {
  bookingId: string;
  issueDate: string;
  expectedReturnDate: string;
  issuedBy: string;
  issueNotes?: string;
}

export interface CreateReturnInput {
  issueId: string;
  returningQuantity: number;
  actualReturnDate: string;
  condition: ReturnCondition;
  damageDescription?: string;
  missingReason?: string;
  adminNotes?: string;
  receivedBy: string;
}

export interface IssueReturnStatsData {
  totalIssued: number;
  currentlyIssued: number;
  returned: number;
  partiallyReturned: number;
  overdue: number;
  damaged: number;
  missing: number;
}
