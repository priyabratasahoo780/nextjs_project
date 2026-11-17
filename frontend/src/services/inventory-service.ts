import { InventoryItem, IssueRecord, ReturnRecord } from '../types/inventory';

const mockInventoryData: InventoryItem[] = [
  {
    id: 'INV-101',
    name: 'Arduino Uno R3 Starter Microcontroller Kits',
    sku: 'ARD-UNO-R3',
    category: 'Electronics',
    totalQty: 50,
    availableQty: 42,
    threshold: 10,
    location: 'Lab B - Shelf 3A',
    status: 'In Stock',
  },
  {
    id: 'INV-102',
    name: 'Raspberry Pi 5 (8GB RAM) Developer Boards',
    sku: 'RPI-5-8GB',
    category: 'Computing',
    totalQty: 25,
    availableQty: 4,
    threshold: 8,
    location: 'Lab A - Cabinet 2',
    status: 'Low Stock',
  },
  {
    id: 'INV-103',
    name: 'Digital Multimeter & Probe Sets (True RMS)',
    sku: 'DMM-FLUKE-115',
    category: 'Testing Equipment',
    totalQty: 30,
    availableQty: 26,
    threshold: 5,
    location: 'Electronics Bay - Drawer 4',
    status: 'In Stock',
  },
  {
    id: 'INV-104',
    name: 'HDMI 2.1 to USB-C Ultra Video Capture Dongles',
    sku: 'CAP-HD21-USBC',
    category: 'Audio/Visual',
    totalQty: 15,
    availableQty: 0,
    threshold: 3,
    location: 'AV Storage - Bin 12',
    status: 'Out of Stock',
  },
];

const mockIssueRecords: IssueRecord[] = [
  {
    id: 'ISS-801',
    itemName: 'Raspberry Pi 5 (8GB RAM)',
    sku: 'RPI-5-8GB',
    recipientId: 'USR-101',
    recipientName: 'Alex Morgan',
    recipientEmail: 'alex.morgan@campus.edu',
    issuedBy: 'Lab Technician Mark',
    issuedAt: '2026-11-14T09:00:00Z',
    expectedReturnDate: '2026-11-21',
    status: 'Issued',
    conditionAtIssue: 'Excellent',
  },
];

export const inventoryService = {
  async getInventory(): Promise<InventoryItem[]> {
    return [...mockInventoryData];
  },

  async adjustQuantity(id: string, delta: number): Promise<InventoryItem | null> {
    const item = mockInventoryData.find((i) => i.id === id);
    if (!item) return null;

    item.availableQty = Math.max(0, Math.min(item.totalQty, item.availableQty + delta));
    if (item.availableQty === 0) {
      item.status = 'Out of Stock';
    } else if (item.availableQty <= item.threshold) {
      item.status = 'Low Stock';
    } else {
      item.status = 'In Stock';
    }
    return { ...item };
  },

  async issueItem(record: Omit<IssueRecord, 'id' | 'issuedAt' | 'status'>): Promise<IssueRecord> {
    const newRecord: IssueRecord = {
      ...record,
      id: `ISS-${Math.floor(100 + Math.random() * 900)}`,
      issuedAt: new Date().toISOString(),
      status: 'Issued',
    };
    mockIssueRecords.unshift(newRecord);
    return newRecord;
  },

  async returnItem(issueId: string, condition: ReturnRecord['conditionAtReturn'], remarks?: string): Promise<boolean> {
    const rec = mockIssueRecords.find((r) => r.id === issueId);
    if (!rec) return false;
    rec.status = 'Returned';
    return true;
  },
};

