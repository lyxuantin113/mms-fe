import React, { useState, useEffect, useCallback, useMemo } from 'react';
import inventoryService from '../services/inventory.service';
import type { Product, Warehouse, Stock, Transaction } from '../types/inventory';

export const useInventory = () => {
  const [activeTab, setActiveTab] = useState<'products' | 'warehouses' | 'stocks' | 'transactions'>('stocks');
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  
  // Data States
  const [products, setProducts] = useState<Product[]>([]);
  const [warehouses, setWarehouses] = useState<Warehouse[]>([]);
  const [stocks, setStocks] = useState<Stock[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);

  // Modal States
  const [showProductModal, setShowProductModal] = useState(false);
  const [showWarehouseModal, setShowWarehouseModal] = useState(false);
  
  // Product Form States
  const [sku, setSku] = useState('');
  const [name, setName] = useState('');
  const [type, setType] = useState('0'); // 0 = Raw, 1 = Finished
  const [unit, setUnit] = useState('');
  
  // Warehouse Form States
  const [wName, setWName] = useState('');
  const [wLocation, setWLocation] = useState('');
  
  // Form messages
  const [formError, setFormError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const loadAllData = useCallback(async () => {
    setLoading(true);
    try {
      const [prodList, warList, stkList, txList] = await Promise.all([
        inventoryService.getProducts(),
        inventoryService.getWarehouses(),
        inventoryService.getStocks(),
        inventoryService.getTransactions()
      ]);

      setProducts(prodList);
      setWarehouses(warList);
      setStocks(stkList);
      setTransactions(txList);
    } catch (err) {
      console.error('Error fetching inventory data', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAllData();
  }, [loadAllData]);

  // Derived filtered lists optimized with useMemo
  const filteredStocks = useMemo(() => {
    const query = search.toLowerCase().trim();
    if (!query) return stocks;
    return stocks.filter(
      (s) =>
        s.productName.toLowerCase().includes(query) ||
        s.productSKU.toLowerCase().includes(query) ||
        s.warehouseName.toLowerCase().includes(query)
    );
  }, [stocks, search]);

  const filteredProducts = useMemo(() => {
    const query = search.toLowerCase().trim();
    if (!query) return products;
    return products.filter(
      (p) => p.name.toLowerCase().includes(query) || p.sku.toLowerCase().includes(query)
    );
  }, [products, search]);

  const filteredWarehouses = useMemo(() => {
    const query = search.toLowerCase().trim();
    if (!query) return warehouses;
    return warehouses.filter(
      (w) => w.name.toLowerCase().includes(query) || w.location.toLowerCase().includes(query)
    );
  }, [warehouses, search]);

  const filteredTransactions = useMemo(() => {
    const query = search.toLowerCase().trim();
    if (!query) return transactions;
    return transactions.filter(
      (t) =>
        t.productSKU.toLowerCase().includes(query) ||
        t.productName.toLowerCase().includes(query) ||
        t.referenceId.toLowerCase().includes(query)
    );
  }, [transactions, search]);

  const handleCreateProduct = useCallback(async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');
    setSuccessMsg('');

    if (!sku || !name || !unit) {
      setFormError('Please fill in all product fields.');
      return;
    }

    try {
      const newProduct = await inventoryService.createProduct({
        sku: sku.toUpperCase(),
        name,
        type: parseInt(type),
        unit
      });

      setProducts(prev => [...prev, newProduct].sort((a, b) => a.sku.localeCompare(b.sku)));
      setSuccessMsg('Product created successfully!');
      setSku('');
      setName('');
      setUnit('');
      setTimeout(() => {
        setShowProductModal(false);
        setSuccessMsg('');
      }, 1000);
    } catch (err: any) {
      setFormError(err.message || 'Failed to create product.');
    }
  }, [sku, name, type, unit]);

  const handleCreateWarehouse = useCallback(async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');
    setSuccessMsg('');

    if (!wName || !wLocation) {
      setFormError('Please fill in all warehouse fields.');
      return;
    }

    try {
      const newWarehouse = await inventoryService.createWarehouse({
        name: wName,
        location: wLocation
      });

      setWarehouses(prev => [...prev, newWarehouse].sort((a, b) => a.name.localeCompare(b.name)));
      setSuccessMsg('Warehouse created successfully!');
      setWName('');
      setWLocation('');
      setTimeout(() => {
        setShowWarehouseModal(false);
        setSuccessMsg('');
      }, 1000);
    } catch (err: any) {
      setFormError(err.message || 'Failed to create warehouse.');
    }
  }, [wName, wLocation]);

  const changeTab = useCallback((tab: 'products' | 'warehouses' | 'stocks' | 'transactions') => {
    setActiveTab(tab);
    setSearch('');
  }, []);

  return {
    activeTab,
    loading,
    search,
    setSearch,
    changeTab,
    
    // Data Lists
    products: filteredProducts,
    warehouses: filteredWarehouses,
    stocks: filteredStocks,
    transactions: filteredTransactions,

    // Modal Control
    showProductModal,
    setShowProductModal: (show: boolean) => {
      setFormError('');
      setSuccessMsg('');
      setShowProductModal(show);
    },
    showWarehouseModal,
    setShowWarehouseModal: (show: boolean) => {
      setFormError('');
      setSuccessMsg('');
      setShowWarehouseModal(show);
    },

    // Form states & setters
    sku, setSku,
    name, setName,
    type, setType,
    unit, setUnit,
    wName, setWName,
    wLocation, setWLocation,
    formError,
    successMsg,

    // Form handlers
    handleCreateProduct,
    handleCreateWarehouse,
    refresh: loadAllData
  };
};

export default useInventory;
