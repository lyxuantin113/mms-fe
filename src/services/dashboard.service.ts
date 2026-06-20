import api from './api';
import type { DashboardData } from '../types/dashboard';

export const dashboardService = {
  getMetrics: async (): Promise<DashboardData> => {
    const response = await api.get('/dashboard');
    if (response.data.success) {
      return response.data.data;
    }
    throw new Error(response.data.message || 'Failed to fetch dashboard metrics');
  }
};
