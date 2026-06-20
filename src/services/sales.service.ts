import api from './api';
import type { Customer, SalesOrder } from '../types/sales';

export const salesService = {
  getCustomers: async (): Promise<Customer[]> => {
    const response = await api.get('/sales/customers');
    if (response.data.success) return response.data.data;
    throw new Error(response.data.message || 'Failed to fetch customers');
  },
  
  getSalesOrders: async (): Promise<SalesOrder[]> => {
    const response = await api.get('/sales/orders');
    if (response.data.success) return response.data.data;
    throw new Error(response.data.message || 'Failed to fetch sales orders');
  },
  
  createCustomer: async (customer: { name: string; email: string; phone: string }): Promise<Customer> => {
    const response = await api.post('/sales/customers', customer);
    if (response.data.success) return response.data.data;
    throw new Error(response.data.message || 'Failed to create customer');
  },
  
  createSalesOrder: async (soData: { customerId: number; warehouseId: number; details: Array<{ productId: number; quantity: number; unitPrice: number }> }): Promise<SalesOrder> => {
    const response = await api.post('/sales/orders', soData);
    if (response.data.success) return response.data.data;
    throw new Error(response.data.message || 'Failed to create sales order');
  },
  
  approveSalesOrder: async (soId: number): Promise<void> => {
    const response = await api.post(`/sales/orders/${soId}/approve`);
    if (!response.data.success) {
      throw new Error(response.data.message || 'Failed to approve sales order');
    }
  },
  
  shipSalesOrder: async (soId: number): Promise<void> => {
    const response = await api.post(`/sales/orders/${soId}/ship`);
    if (!response.data.success) {
      throw new Error(response.data.message || 'Failed to ship sales order');
    }
  }
};
export default salesService;
