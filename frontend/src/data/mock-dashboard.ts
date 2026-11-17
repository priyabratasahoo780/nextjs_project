export interface DashboardStats {
  totalBookings: number;
  activeBookings: number;
  pendingApprovals: number;
  availableResources: number;
  utilizationRate: number;
  lowStockAlerts: number;
}

export interface ChartDataPoint {
  day: string;
  bookings: number;
  hours: number;
}

export const mockDashboardStats: DashboardStats = {
  totalBookings: 148,
  activeBookings: 12,
  pendingApprovals: 5,
  availableResources: 42,
  utilizationRate: 78.5,
  lowStockAlerts: 3,
};

export const mockWeeklyBookingsChart: ChartDataPoint[] = [
  { day: 'Mon', bookings: 18, hours: 42 },
  { day: 'Tue', bookings: 24, hours: 56 },
  { day: 'Wed', bookings: 31, hours: 74 },
  { day: 'Thu', bookings: 28, hours: 68 },
  { day: 'Fri', bookings: 35, hours: 82 },
  { day: 'Sat', bookings: 12, hours: 26 },
  { day: 'Sun', bookings: 6, hours: 14 },
];

export const mockCategoryDistribution = [
  { category: 'Computing', percentage: 38, count: 56 },
  { category: 'Rooms & Spaces', percentage: 26, count: 39 },
  { category: 'Lab Equipment', percentage: 22, count: 33 },
  { category: 'Audio/Visual', percentage: 14, count: 20 },
];

