import api from './api';
import type { Product, Warehouse, Stock, Transaction } from '../types/inventory';

export const inventoryService = {
  getProducts: async (): Promise<Product[]> => {
    const response = await api.get('/products');
    if (response.data.success) return response.data.data;
    throw new Error(response.data.message || 'Failed to fetch products');
  },
  
  getWarehouses: async (): Promise<Warehouse[]> => {
    const response = await api.get('/products/warehouses');
    if (response.data.success) return response.data.data;
    throw new Error(response.data.message || 'Failed to fetch warehouses');
  },
  
  getStocks: async (): Promise<Stock[]> => {
    const response = await api.get('/products/stocks');
    if (response.data.success) return response.data.data;
    throw new Error(response.data.message || 'Failed to fetch stock levels');
  },
  
  getTransactions: async (): Promise<Transaction[]> => {
    const response = await api.get('/products/transactions');
    if (response.data.success) return response.data.data;
    throw new Error(response.data.message || 'Failed to fetch transactions');
  },
  
  createProduct: async (product: { sku: string; name: string; type: number; unit: string }): Promise<Product> => {
    const response = await api.post('/products', product);
    if (response.data.success) return response.data.data;
    throw new Error(response.data.message || 'Failed to create product');
  },
  
  createWarehouse: async (warehouse: { name: string; location: string }): Promise<Warehouse> => {
    const response = await api.post('/products/warehouses', warehouse);
    if (response.data.success) return response.data.data;
    throw new Error(response.data.message || 'Failed to create warehouse');
  }
};
export default inventoryService;
