import {
  DashboardStats,
  ChartDataPoint,
  mockDashboardStats,
  mockWeeklyBookingsChart,
  mockCategoryDistribution,
} from '../data/mock-dashboard';

export const analyticsService = {
  async getDashboardStats(): Promise<DashboardStats> {
    return { ...mockDashboardStats };
  },

  async getWeeklyBookingsChart(): Promise<ChartDataPoint[]> {
    return [...mockWeeklyBookingsChart];
  },

  async getCategoryDistribution(): Promise<{ category: string; percentage: number; count: number }[]> {
    return [...mockCategoryDistribution];
  },
};

