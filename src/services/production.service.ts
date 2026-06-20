import api from './api';
import type { BOM, WorkOrder } from '../types/production';

export const productionService = {
  getBoms: async (): Promise<BOM[]> => {
    const response = await api.get('/production/boms');
    if (response.data.success) return response.data.data;
    throw new Error(response.data.message || 'Failed to fetch BOMs');
  },
  
  getWorkOrders: async (): Promise<WorkOrder[]> => {
    const response = await api.get('/production/work-orders');
    if (response.data.success) return response.data.data;
    throw new Error(response.data.message || 'Failed to fetch work orders');
  },
  
  createBom: async (bomData: { finishedProductId: number; materials: Array<{ rawProductId: number; requiredQty: number }> }): Promise<void> => {
    const response = await api.post('/production/boms', bomData);
    if (!response.data.success) {
      throw new Error(response.data.message || 'Failed to create BOM');
    }
  },
  
  createWorkOrder: async (woData: { finishedProductId: number; targetQty: number; sourceWarehouseId: number; destinationWarehouseId: number }): Promise<void> => {
    const response = await api.post('/production/work-orders', woData);
    if (!response.data.success) {
      throw new Error(response.data.message || 'Failed to create Work Order');
    }
  },
  
  confirmWorkOrder: async (woId: number): Promise<void> => {
    const response = await api.post(`/production/work-orders/${woId}/confirm`);
    if (!response.data.success) {
      throw new Error(response.data.message || 'Failed to confirm Work Order');
    }
  },
  
  startWorkOrder: async (woId: number): Promise<void> => {
    const response = await api.post(`/production/work-orders/${woId}/start`);
    if (!response.data.success) {
      throw new Error(response.data.message || 'Failed to start Work Order');
    }
  },
  
  completeWorkOrder: async (woId: number): Promise<void> => {
    const response = await api.post(`/production/work-orders/${woId}/complete`);
    if (!response.data.success) {
      throw new Error(response.data.message || 'Failed to complete Work Order');
    }
  }
};
export default productionService;
