import React, { useState, useEffect, useCallback, useMemo } from 'react';
import salesService from '../services/sales.service';
import inventoryService from '../services/inventory.service';
import type { Customer, SalesOrder } from '../types/sales';
import type { Product, Warehouse } from '../types/inventory';

export const useSales = () => {
  const [activeTab, setActiveTab] = useState<'orders' | 'customers'>('orders');
  const [loading, setLoading] = useState(true);
  
  // Data States
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [salesOrders, setSalesOrders] = useState<SalesOrder[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [warehouses, setWarehouses] = useState<Warehouse[]>([]);

  // Modal / Form States
  const [showSOModal, setShowSOModal] = useState(false);
  const [showCustomerModal, setShowCustomerModal] = useState(false);
  
  // New Customer Form
  const [cName, setCName] = useState('');
  const [cEmail, setCEmail] = useState('');
  const [cPhone, setCPhone] = useState('');
  
  // New SO Form
  const [soCustomerId, setSoCustomerId] = useState('');
  const [soWarehouseId, setSoWarehouseId] = useState('');
  const [soDetails, setSoDetails] = useState<Array<{ productId: string, quantity: number, unitPrice: number }>>([
    { productId: '', quantity: 1, unitPrice: 0 }
  ]);

  const [formError, setFormError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const loadAllData = useCallback(async () => {
    setLoading(true);
    try {
      const [custRes, soRes, prodRes, warRes] = await Promise.all([
        salesService.getCustomers(),
        salesService.getSalesOrders(),
        inventoryService.getProducts(),
        inventoryService.getWarehouses()
      ]);

      setCustomers(custRes);
      setSalesOrders(soRes);
      
      // Filter: only finished goods are sold!
      const finishedGoods = prodRes.filter(p => p.type === 1);
      setProducts(finishedGoods);
      
      setWarehouses(warRes);
    } catch (err) {
      console.error('Error fetching sales data', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAllData();
  }, [loadAllData]);

  // Derived state optimized using useMemo
  const estimatedOrderTotal = useMemo(() => {
    return soDetails.reduce((sum, item) => sum + (item.quantity * item.unitPrice), 0);
  }, [soDetails]);

  const handleCreateCustomer = useCallback(async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');
    setSuccessMsg('');

    if (!cName || !cEmail || !cPhone) {
      setFormError('Please fill in all customer fields.');
      return;
    }

    try {
      const newCustomer = await salesService.createCustomer({
        name: cName,
        email: cEmail,
        phone: cPhone
      });

      setCustomers(prev => [...prev, newCustomer].sort((a,b) => a.name.localeCompare(b.name)));
      setSuccessMsg('Customer registered successfully!');
      setCName('');
      setCEmail('');
      setCPhone('');
      setTimeout(() => {
        setShowCustomerModal(false);
        setSuccessMsg('');
      }, 1000);
    } catch (err: any) {
      setFormError(err.message || 'Failed to create customer.');
    }
  }, [cName, cEmail, cPhone]);

  const handleAddSOLine = useCallback(() => {
    setSoDetails(prev => [...prev, { productId: '', quantity: 1, unitPrice: 0 }]);
  }, []);

  const handleRemoveSOLine = useCallback((index: number) => {
    setSoDetails(prev => prev.filter((_, i) => i !== index));
  }, []);

  const handleUpdateSOLine = useCallback((index: number, field: string, value: any) => {
    setSoDetails(prev => prev.map((item, i) => {
      if (i === index) {
        return { ...item, [field]: value };
      }
      return item;
    }));
  }, []);

  const handleCreateSO = useCallback(async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');
    setSuccessMsg('');

    if (!soCustomerId || !soWarehouseId) {
      setFormError('Please select a Customer and Warehouse.');
      return;
    }

    const validDetails = soDetails.filter(d => d.productId && d.quantity > 0 && d.unitPrice >= 0);
    if (validDetails.length === 0) {
      setFormError('Please add at least one valid line item with quantity.');
      return;
    }

    try {
      const newSO = await salesService.createSalesOrder({
        customerId: parseInt(soCustomerId),
        warehouseId: parseInt(soWarehouseId),
        details: validDetails.map(d => ({
          productId: parseInt(d.productId),
          quantity: d.quantity,
          unitPrice: d.unitPrice
        }))
      });

      setSalesOrders(prev => [newSO, ...prev]);
      setSuccessMsg('Sales Order draft created!');
      setSoCustomerId('');
      setSoWarehouseId('');
      setSoDetails([{ productId: '', quantity: 1, unitPrice: 0 }]);
      setTimeout(() => {
        setShowSOModal(false);
        setSuccessMsg('');
      }, 1000);
    } catch (err: any) {
      setFormError(err.message || 'Failed to create Sales Order.');
    }
  }, [soCustomerId, soWarehouseId, soDetails]);

  const handleApproveSO = useCallback(async (soId: number) => {
    try {
      await salesService.approveSalesOrder(soId);
      setSalesOrders(prev => prev.map(so => {
        if (so.id === soId) {
          return { ...so, status: 'Approved' };
        }
        return so;
      }));
    } catch (err: any) {
      alert(err.message || 'Failed to approve Sales Order.');
    }
  }, []);

  const handleShipSO = useCallback(async (soId: number) => {
    try {
      await salesService.shipSalesOrder(soId);
      setSalesOrders(prev => prev.map(so => {
        if (so.id === soId) {
          return { ...so, status: 'Shipped' };
        }
        return so;
      }));
    } catch (err: any) {
      alert(err.message || 'Failed to ship Sales Order. Check finished goods stock levels in the shipping warehouse.');
    }
  }, []);

  const changeTab = useCallback((tab: 'orders' | 'customers') => {
    setActiveTab(tab);
  }, []);

  return {
    activeTab,
    changeTab,
    loading,

    // Lists
    customers,
    salesOrders,
    products,
    warehouses,

    // Modal Control
    showSOModal,
    setShowSOModal: (show: boolean) => {
      setFormError('');
      setSuccessMsg('');
      setShowSOModal(show);
    },
    showCustomerModal,
    setShowCustomerModal: (show: boolean) => {
      setFormError('');
      setSuccessMsg('');
      setShowCustomerModal(show);
    },

    // Form inputs & setters
    cName, setCName,
    cEmail, setCEmail,
    cPhone, setCPhone,
    soCustomerId, setSoCustomerId,
    soWarehouseId, setSoWarehouseId,
    soDetails,
    formError,
    successMsg,

    // Actions
    handleCreateCustomer,
    handleAddSOLine,
    handleRemoveSOLine,
    handleUpdateSOLine,
    handleCreateSO,
    handleApproveSO,
    handleShipSO,
    estimatedOrderTotal,
    refresh: loadAllData
  };
};

export default useSales;
