'use client';

import {
  IssueRecord,
  ReturnRecord,
  ReturnAuditEntry,
  CreateIssueInput,
  CreateReturnInput,
  IssueReturnStatsData,
  IssueStatus,
  ReturnCondition,
} from '../types/issue-return';
import { bookingStore, fetchBookingByIdFromApi } from './booking-store';
import { resourceStore } from './resource-store';
import { authStore } from './auth-store';
import { API_BASE_URL } from '../lib/constants';

const STORAGE_KEY = 'resourcehub_issue_return_v1';
const API_URL = API_BASE_URL;

function getAuthToken(): string | null {
  if (typeof window === 'undefined') return null;
  const activeToken = authStore.getState().token;
  if (activeToken) return activeToken;
  try {
    const stored = localStorage.getItem('resourcehub_auth');
    if (stored) {
      const parsed = JSON.parse(stored);
      if (parsed?.token) return parsed.token;
    }
    const direct = localStorage.getItem('token');
    if (direct) return direct;
  } catch {
    // ignore
  }
  return null;
}

export async function fetchIssuesFromApi(): Promise<void> {
  if (typeof window === 'undefined') return;
  try {
    const token = getAuthToken();
    if (!token) return;

    const res = await fetch(`${API_URL}/issues?limit=100`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (!res.ok) return;

    const json = await res.json();
    const remoteIssues = json?.data?.issues;
    if (Array.isArray(remoteIssues)) {
      const mappedIssues: IssueRecord[] = remoteIssues.map((iss: any) => ({
        id: iss.issueReference || iss._id,
        bookingId: typeof iss.bookingId === 'object' ? iss.bookingId?._id : iss.bookingId,
        bookingReference: iss.bookingReference,
        resourceId: typeof iss.resourceId === 'object' ? iss.resourceId?._id : iss.resourceId,
        resourceName: iss.resourceName,
        resourceImageUrl: iss.resourceImageUrl || '',
        category: iss.category,
        studentName: iss.studentName,
        studentEmail: iss.studentEmail,
        department: iss.department || '',
        studentOrEmployeeId: iss.studentOrEmployeeId || '',
        approvedQuantity: iss.approvedQuantity || iss.issuedQuantity,
        issuedQuantity: iss.issuedQuantity,
        returnedQuantity: iss.returnedQuantity || 0,
        outstandingQuantity: iss.outstandingQuantity,
        issueDate: iss.issueDate,
        expectedReturnDate: iss.expectedReturnDate,
        actualReturnDate: iss.actualReturnDate,
        issuedBy: iss.issuedBy,
        issueNotes: iss.issueNotes,
        status: iss.status === 'ISSUED' ? 'Issued' : iss.status === 'RETURNED' ? 'Returned' : iss.status === 'PARTIALLY_RETURNED' ? 'Partially Returned' : iss.status === 'OVERDUE' ? 'Overdue' : iss.status === 'DAMAGED' ? 'Damaged' : 'Missing',
        location: iss.location || 'Campus Center',
        returns: iss.returns || [],
        createdAt: iss.createdAt,
      }));

      currentState = {
        ...currentState,
        issues: mappedIssues,
      };
      saveToStorage();
      notify();
    }
  } catch (err) {
    console.warn('Backend API not reachable for issues sync', err);
  }
}

if (typeof window !== 'undefined') {
  setTimeout(() => {
    fetchIssuesFromApi();
  }, 100);
}

function generateIssueRef(): string {
  const year = new Date().getFullYear();
  const rand = Math.floor(10000 + Math.random() * 90000);
  return `ISS-${year}-${rand}`;
}

function generateReturnRef(): string {
  const year = new Date().getFullYear();
  const rand = Math.floor(10000 + Math.random() * 90000);
  return `RET-${year}-${rand}`;
}

const initialIssues: IssueRecord[] = [];
const unusedIssues: IssueRecord[] = [
  {
    id: 'ISS-2026-00101',
    bookingId: 'BK-1001',
    bookingReference: 'BK-2026-9481',
    resourceId: 'RES-001',
    resourceName: 'Sony FX3 Full-Frame Cinema Camera Kit',
    resourceImageUrl: 'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&w=800&q=80',
    category: 'Cameras',
    studentName: 'Alex Morgan',
    studentEmail: 'alex.morgan@resourcehub.edu',
    department: 'School of Media & Communication',
    studentOrEmployeeId: 'STU-2024-8831',
    approvedQuantity: 1,
    issuedQuantity: 1,
    returnedQuantity: 0,
    outstandingQuantity: 1,
    issueDate: '2026-11-20',
    expectedReturnDate: '2026-11-20',
    issuedBy: 'Admin (Sarah Jenkins)',
    issueNotes: 'Checked out in heavy-duty Pelican hard case with dual batteries.',
    status: 'Issued',
    location: 'Main Media Center - Room 102',
    returns: [],
    createdAt: '2026-11-20T09:50:00Z',
  },
  {
    id: 'ISS-2026-00088',
    bookingId: 'BK-1008',
    bookingReference: 'BK-2026-2280',
    resourceId: 'RES-007',
    resourceName: 'Rigol DS1054Z 4-Channel Digital Oscilloscope',
    resourceImageUrl: 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=800&q=80',
    category: 'Laboratory Equipment',
    studentName: 'David Kim',
    studentEmail: 'david.kim@resourcehub.edu',
    department: 'Electrical Engineering',
    studentOrEmployeeId: 'STU-2024-4112',
    approvedQuantity: 1,
    issuedQuantity: 1,
    returnedQuantity: 0,
    outstandingQuantity: 1,
    issueDate: '2026-11-16',
    expectedReturnDate: '2026-11-16',
    issuedBy: 'Admin (Sarah Jenkins)',
    issueNotes: 'Includes 4 passive 100MHz probes and calibrated ground leads.',
    status: 'Overdue',
    location: 'Science Building - Optics Room 204',
    returns: [],
    createdAt: '2026-11-16T10:00:00Z',
  },
  {
    id: 'ISS-2026-00064',
    bookingId: 'BK-1004',
    bookingReference: 'BK-2026-6621',
    resourceId: 'RES-008',
    resourceName: 'Bambu Lab X1-Carbon Dual 3D Printer Station',
    resourceImageUrl: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=800&q=80',
    category: 'Laboratory Equipment',
    studentName: 'Marcus Sterling',
    studentEmail: 'marcus.s@resourcehub.edu',
    department: 'Robotics & Automation',
    studentOrEmployeeId: 'STAFF-ROB-04',
    approvedQuantity: 1,
    issuedQuantity: 1,
    returnedQuantity: 1,
    outstandingQuantity: 0,
    issueDate: '2026-11-18',
    expectedReturnDate: '2026-11-18',
    actualReturnDate: '2026-11-18',
    issuedBy: 'Admin (Sarah Jenkins)',
    issueNotes: 'Single toolhead assembly pre-leveled.',
    status: 'Returned',
    conditionAtReturn: 'Excellent',
    location: 'Innovation & Robotics Lab - Bay 4',
    returns: [
      {
        id: 'RET-2026-00019',
        issueId: 'ISS-2026-00064',
        issueReference: 'ISS-2026-00064',
        returnedQuantity: 1,
        condition: 'Excellent',
        actualReturnDate: '2026-11-18',
        adminNotes: 'Clean build plate and unused spool neatly packed.',
        receivedBy: 'Admin (Sarah Jenkins)',
        createdAt: '2026-11-18T16:10:00Z',
      },
    ],
    createdAt: '2026-11-18T10:55:00Z',
  },
  {
    id: 'ISS-2026-00052',
    bookingId: 'BK-1002',
    bookingReference: 'BK-2026-8812',
    resourceId: 'RES-003',
    resourceName: 'Dell XPS 15 Heavy-Compute Dev Workstation',
    resourceImageUrl: 'https://images.unsplash.com/photo-1593642632823-8f785ba67e45?auto=format&fit=crop&w=800&q=80',
    category: 'Laptops',
    studentName: 'Priya Sharma',
    studentEmail: 'priya.sharma@resourcehub.edu',
    department: 'Computer Science & Engineering',
    studentOrEmployeeId: 'STU-2023-4109',
    approvedQuantity: 5,
    issuedQuantity: 5,
    returnedQuantity: 3,
    outstandingQuantity: 2,
    issueDate: '2026-11-17',
    expectedReturnDate: '2026-11-22',
    issuedBy: 'Admin (Sarah Jenkins)',
    issueNotes: 'Group lab loan for hackathon development team.',
    status: 'Partially Returned',
    location: 'Computer Science Dept - Lab 3B',
    returns: [
      {
        id: 'RET-2026-00031',
        issueId: 'ISS-2026-00052',
        issueReference: 'ISS-2026-00052',
        returnedQuantity: 3,
        condition: 'Good',
        actualReturnDate: '2026-11-19',
        adminNotes: 'Batch 1 of 5 returned in working condition with power bricks.',
        receivedBy: 'Admin (Sarah Jenkins)',
        createdAt: '2026-11-19T14:30:00Z',
      },
    ],
    createdAt: '2026-11-17T11:20:00Z',
  },
];

interface IssueReturnStoreState {
  issues: IssueRecord[];
  isLoading: boolean;
}

function loadInitialState(): IssueReturnStoreState {
  if (typeof window !== 'undefined') {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        return { issues: JSON.parse(stored), isLoading: false };
      }
    } catch {
      
    }
  }
  return { issues: [], isLoading: false };
}

let currentState: IssueReturnStoreState = loadInitialState();
const listeners = new Set<(state: IssueReturnStoreState) => void>();

function notify() {
  listeners.forEach((listener) => listener(currentState));
}

function saveToStorage() {
  if (typeof window !== 'undefined') {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(currentState.issues));
    } catch {
      
    }
  }
}

export const issueReturnStore = {
  getState(): IssueReturnStoreState {
    return currentState;
  },

  subscribe(listener: (state: IssueReturnStoreState) => void): () => void {
    listeners.add(listener);
    return () => listeners.delete(listener);
  },

  resetForSession() {
    currentState = {
      issues: [],
      isLoading: false,
    };
    notify();
  },

  getAllIssues(): IssueRecord[] {
    const today = new Date().toISOString().split('T')[0];

    return currentState.issues.map((iss) => {
      if (iss.outstandingQuantity > 0 && iss.expectedReturnDate < today && iss.status !== 'Overdue') {
        return { ...iss, status: 'Overdue' as IssueStatus };
      }
      return iss;
    });
  },

  getIssueById(id: string): IssueRecord | undefined {
    return this.getAllIssues().find((iss) => iss.id === id || iss.bookingReference === id);
  },

  getAllReturns(): ReturnRecord[] {
    const records: ReturnRecord[] = [];
    for (const iss of currentState.issues) {
      let cumulativeReturned = 0;
      for (const ret of iss.returns) {
        cumulativeReturned += ret.returnedQuantity;
        records.push({
          id: ret.id,
          issueId: iss.id,
          issueReference: iss.id,
          bookingReference: iss.bookingReference,
          resourceId: iss.resourceId,
          resourceName: iss.resourceName,
          category: iss.category,
          studentName: iss.studentName,
          studentEmail: iss.studentEmail,
          issuedQuantity: iss.issuedQuantity,
          previouslyReturnedQuantity: cumulativeReturned - ret.returnedQuantity,
          returningQuantity: ret.returnedQuantity,
          outstandingAfterReturn: Math.max(0, iss.issuedQuantity - cumulativeReturned),
          actualReturnDate: ret.actualReturnDate,
          condition: ret.condition,
          damageDescription: ret.damageDescription,
          missingReason: ret.missingReason,
          adminNotes: ret.adminNotes,
          receivedBy: ret.receivedBy,
          createdAt: ret.createdAt,
        });
      }
    }
    return records.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  },

  issueResource(input: CreateIssueInput): { success: boolean; issue?: IssueRecord; error?: string } {
    const booking = bookingStore.getById(input.bookingId);
    if (!booking) {
      return { success: false, error: 'Target reservation record could not be found.' };
    }

    if (booking.status !== 'Approved') {
      return {
        success: false,
        error: `Only approved bookings can be issued. Current status is ${booking.status}.`,
      };
    }

    const alreadyIssued = currentState.issues.some((iss) => iss.bookingId === booking.id);
    if (alreadyIssued) {
      return { success: false, error: 'This booking has already been issued to the user.' };
    }

    if (!input.issueDate) {
      return { success: false, error: 'Please specify the dispatch / issue date.' };
    }

    if (!input.expectedReturnDate) {
      return { success: false, error: 'Please specify the expected return date.' };
    }

    if (input.expectedReturnDate < input.issueDate) {
      return { success: false, error: 'Expected return date cannot precede the issue date.' };
    }

    const issueRef = generateIssueRef();
    const newIssue: IssueRecord = {
      id: issueRef,
      bookingId: booking.id,
      bookingReference: booking.bookingReference,
      resourceId: booking.resourceId,
      resourceName: booking.resourceName,
      resourceImageUrl: booking.resourceImageUrl,
      category: booking.category as any,
      studentName: booking.userName,
      studentEmail: booking.userEmail,
      department: booking.department || 'General Academic',
      studentOrEmployeeId: booking.userId,
      approvedQuantity: booking.quantity,
      issuedQuantity: booking.quantity,
      returnedQuantity: 0,
      outstandingQuantity: booking.quantity,
      issueDate: input.issueDate,
      expectedReturnDate: input.expectedReturnDate,
      issuedBy: input.issuedBy || 'Admin Desk',
      issueNotes: input.issueNotes?.trim() || undefined,
      status: 'Issued',
      location: booking.location,
      returns: [],
      createdAt: new Date().toISOString(),
    };

    currentState = {
      ...currentState,
      issues: [newIssue, ...currentState.issues],
    };
    bookingStore.issueResource(booking.id, input.expectedReturnDate);

    saveToStorage();
    notify();

    if (typeof window !== 'undefined') {
      const token = getAuthToken();
      if (token && !booking.id.startsWith('BK-')) {
        fetch(`${API_URL}/issues`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            bookingId: booking.id,
            issuedQuantity: booking.quantity,
            expectedReturnDate: input.expectedReturnDate,
            issueNotes: input.issueNotes?.trim() || undefined,
          }),
        })
          .then(async (res) => {
            if (!res.ok) return;
            const json = await res.json();
            if (json?.data?._id) {
              const serverRef = json.data.issueReference || issueRef;
              currentState = {
                ...currentState,
                issues: currentState.issues.map((iss) =>
                  iss.id === issueRef ? { ...iss, id: serverRef } : iss
                ),
              };
              saveToStorage();
              notify();
              fetchBookingByIdFromApi(booking.id);
            }
          })
          .catch(() => console.info('[ResourceHub] Issue creation sync deferred.'));
      }
    }

    return { success: true, issue: newIssue };
  },

  
  receiveReturn(input: CreateReturnInput): { success: boolean; returnEntry?: ReturnAuditEntry; error?: string } {
    const issueIndex = currentState.issues.findIndex((iss) => iss.id === input.issueId);
    if (issueIndex === -1) {
      return { success: false, error: 'Active issue file could not be found.' };
    }

    const issue = currentState.issues[issueIndex];
    if (issue.outstandingQuantity <= 0) {
      return { success: false, error: 'All equipment for this issue record has already been returned.' };
    }

    if (!input.returningQuantity || input.returningQuantity <= 0) {
      return { success: false, error: 'Returning quantity must be at least 1 unit.' };
    }

    if (input.returningQuantity > issue.outstandingQuantity) {
      return {
        success: false,
        error: `Cannot return ${input.returningQuantity} units. Only ${issue.outstandingQuantity} units remain outstanding.`,
      };
    }

    if (!input.actualReturnDate) {
      return { success: false, error: 'Please enter the actual physical check-in date.' };
    }

    if (input.condition === 'Damaged' && (!input.damageDescription || !input.damageDescription.trim())) {
      return { success: false, error: 'Please provide a detailed damage inspection report.' };
    }

    if (input.condition === 'Missing' && (!input.missingReason || !input.missingReason.trim())) {
      return { success: false, error: 'Please provide an explanation or incident report for missing hardware.' };
    }

    const retRef = generateReturnRef();
    const returnAudit: ReturnAuditEntry = {
      id: retRef,
      issueId: issue.id,
      issueReference: issue.id,
      returnedQuantity: input.returningQuantity,
      condition: input.condition,
      actualReturnDate: input.actualReturnDate,
      damageDescription: input.damageDescription?.trim() || undefined,
      missingReason: input.missingReason?.trim() || undefined,
      adminNotes: input.adminNotes?.trim() || undefined,
      receivedBy: input.receivedBy || 'Admin Desk',
      createdAt: new Date().toISOString(),
    };

    const newReturnedQty = issue.returnedQuantity + input.returningQuantity;
    const newOutstandingQty = Math.max(0, issue.issuedQuantity - newReturnedQty);

    let nextStatus: IssueStatus = issue.status;
    if (newOutstandingQty === 0) {
      if (input.condition === 'Damaged' && input.returningQuantity === issue.issuedQuantity) {
        nextStatus = 'Damaged';
      } else if (input.condition === 'Missing' && input.returningQuantity === issue.issuedQuantity) {
        nextStatus = 'Missing';
      } else {
        nextStatus = 'Returned';
      }
    } else {
      nextStatus = 'Partially Returned';
    }

    const updatedIssue: IssueRecord = {
      ...issue,
      returnedQuantity: newReturnedQty,
      outstandingQuantity: newOutstandingQty,
      actualReturnDate: newOutstandingQty === 0 ? input.actualReturnDate : issue.actualReturnDate,
      conditionAtReturn: input.condition,
      status: nextStatus,
      returns: [returnAudit, ...issue.returns],
      updatedAt: new Date().toISOString(),
    };

    const newIssues = [...currentState.issues];
    newIssues[issueIndex] = updatedIssue;
    currentState = {
      ...currentState,
      issues: newIssues,
    };

    if (input.condition === 'Excellent' || input.condition === 'Good') {
      resourceStore.adjustAvailableQuantity(issue.resourceId, input.returningQuantity);
    } else {
      
      const res = resourceStore.getById(issue.resourceId);
      if (res && res.availableQuantity === 0 && input.condition === 'Damaged') {
        resourceStore.updateResource(issue.resourceId, {
          status: 'Maintenance',
        });
      }
    }

    if (newOutstandingQty === 0) {
      bookingStore.returnResource(
        issue.bookingId,
        input.condition,
        `Full return audited (${input.condition}). Note: ${input.adminNotes || 'None'}`
      );
    }

    saveToStorage();
    notify();

    if (typeof window !== 'undefined') {
      const token = getAuthToken();
      if (token && !issue.bookingId.startsWith('BK-')) {
        fetch(`${API_URL}/returns`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            issueId: issue.id,
            returnedQuantity: Number(input.returningQuantity),
            condition: input.condition.toUpperCase(),
            damageDescription:
              input.condition === 'Damaged' ? input.damageDescription?.trim() || undefined : undefined,
            missingDescription:
              input.condition === 'Missing' ? input.missingReason?.trim() || undefined : undefined,
            notes: input.adminNotes?.trim() || undefined,
          }),
        })
          .then(async (res) => {
            if (res.ok) {
              fetchIssuesFromApi();
              fetchBookingByIdFromApi(issue.bookingId);
            }
          })
          .catch(() => console.info('[ResourceHub] Return check-in sync deferred.'));
      }
    }

    return { success: true, returnEntry: returnAudit };
  },

  getStats(): IssueReturnStatsData {
    const issues = this.getAllIssues();
    const totalIssued = issues.length;
    const currentlyIssued = issues.filter((iss) => iss.outstandingQuantity > 0).length;
    const returned = issues.filter((iss) => iss.status === 'Returned').length;
    const partiallyReturned = issues.filter((iss) => iss.status === 'Partially Returned').length;
    const overdue = issues.filter((iss) => iss.status === 'Overdue').length;

    let damaged = 0;
    let missing = 0;
    for (const iss of issues) {
      for (const ret of iss.returns) {
        if (ret.condition === 'Damaged') damaged += ret.returnedQuantity;
        if (ret.condition === 'Missing') missing += ret.returnedQuantity;
      }
    }

    return {
      totalIssued,
      currentlyIssued,
      returned,
      partiallyReturned,
      overdue,
      damaged,
      missing,
    };
  },

  getOverdueIssues(): (IssueRecord & { daysOverdue: number })[] {
    const today = new Date().toISOString().split('T')[0];
    const todayTime = new Date(today).getTime();

    return this.getAllIssues()
      .filter((iss) => iss.outstandingQuantity > 0 && iss.expectedReturnDate < today)
      .map((iss) => {
        const expectedTime = new Date(iss.expectedReturnDate).getTime();
        const diffDays = Math.max(1, Math.floor((todayTime - expectedTime) / (1000 * 60 * 60 * 24)));
        return {
          ...iss,
          daysOverdue: diffDays,
        };
      })
      .sort((a, b) => b.daysOverdue - a.daysOverdue);
  },
};
