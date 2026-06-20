import api from './api';
import type { Supplier, PurchaseOrder } from '../types/procurement';

export const procurementService = {
  getSuppliers: async (): Promise<Supplier[]> => {
    const response = await api.get('/procurement/suppliers');
    if (response.data.success) return response.data.data;
    throw new Error(response.data.message || 'Failed to fetch suppliers');
  },
  
  getPurchaseOrders: async (): Promise<PurchaseOrder[]> => {
    const response = await api.get('/procurement/purchase-orders');
    if (response.data.success) return response.data.data;
    throw new Error(response.data.message || 'Failed to fetch purchase orders');
  },
  
  createSupplier: async (supplier: { name: string; contactCode: string }): Promise<Supplier> => {
    const response = await api.post('/procurement/suppliers', supplier);
    if (response.data.success) return response.data.data;
    throw new Error(response.data.message || 'Failed to create supplier');
  },
  
  createPurchaseOrder: async (poData: { supplierId: number; details: Array<{ productId: number; orderedQty: number; unitPrice: number }> }): Promise<PurchaseOrder> => {
    const response = await api.post('/procurement/purchase-orders', poData);
    if (response.data.success) return response.data.data;
    throw new Error(response.data.message || 'Failed to create purchase order');
  },
  
  approvePurchaseOrder: async (poId: number): Promise<void> => {
    const response = await api.post(`/procurement/purchase-orders/${poId}/approve`);
    if (!response.data.success) {
      throw new Error(response.data.message || 'Failed to approve purchase order');
    }
  },
  
  receivePurchaseOrder: async (poId: number, warehouseId: number): Promise<void> => {
    const response = await api.post(`/procurement/purchase-orders/${poId}/receive`, { warehouseId });
    if (!response.data.success) {
      throw new Error(response.data.message || 'Failed to receive purchase order');
    }
  }
};
export default procurementService;
