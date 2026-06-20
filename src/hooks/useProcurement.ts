import React, { useState, useEffect, useCallback, useMemo } from 'react';
import procurementService from '../services/procurement.service';
import inventoryService from '../services/inventory.service';
import type { Supplier, PurchaseOrder } from '../types/procurement';
import type { Product, Warehouse } from '../types/inventory';

export const useProcurement = () => {
  const [activeTab, setActiveTab] = useState<'pos' | 'suppliers'>('pos');
  const [loading, setLoading] = useState(true);
  
  // Data States
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [purchaseOrders, setPurchaseOrders] = useState<PurchaseOrder[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [warehouses, setWarehouses] = useState<Warehouse[]>([]);

  // Modal / Form States
  const [showPOModal, setShowPOModal] = useState(false);
  const [showSupplierModal, setShowSupplierModal] = useState(false);
  const [showReceiveModal, setShowReceiveModal] = useState(false);
  const [selectedPO, setSelectedPO] = useState<PurchaseOrder | null>(null);
  
  // New Supplier Form
  const [sName, setSName] = useState('');
  const [sContact, setSContact] = useState('');
  
  // New PO Form
  const [poSupplierId, setPoSupplierId] = useState('');
  const [poDetails, setPoDetails] = useState<Array<{ productId: string, orderedQty: number, unitPrice: number }>>([
    { productId: '', orderedQty: 1, unitPrice: 0 }
  ]);
  
  // Goods Receiving Form
  const [destWarehouseId, setDestWarehouseId] = useState('');

  const [formError, setFormError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const loadAllData = useCallback(async () => {
    setLoading(true);
    try {
      const [supRes, poRes, prodRes, warRes] = await Promise.all([
        procurementService.getSuppliers(),
        procurementService.getPurchaseOrders(),
        inventoryService.getProducts(),
        inventoryService.getWarehouses()
      ]);

      setSuppliers(supRes);
      setPurchaseOrders(poRes);
      
      // Filter products: only raw materials are procured!
      const rawMaterials = prodRes.filter(p => p.type === 0);
      setProducts(rawMaterials);
      
      setWarehouses(warRes);
    } catch (err) {
      console.error('Error fetching procurement data', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAllData();
  }, [loadAllData]);

  // Derived state optimized using useMemo
  const estimatedPOTotal = useMemo(() => {
    return poDetails.reduce((sum, item) => sum + (item.orderedQty * item.unitPrice), 0);
  }, [poDetails]);

  const handleCreateSupplier = useCallback(async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');
    setSuccessMsg('');

    if (!sName || !sContact) {
      setFormError('Please fill in all supplier fields.');
      return;
    }

    try {
      const newSupplier = await procurementService.createSupplier({
        name: sName,
        contactCode: sContact
      });

      setSuppliers(prev => [...prev, newSupplier].sort((a,b) => a.name.localeCompare(b.name)));
      setSuccessMsg('Supplier registered successfully!');
      setSName('');
      setSContact('');
      setTimeout(() => {
        setShowSupplierModal(false);
        setSuccessMsg('');
      }, 1000);
    } catch (err: any) {
      setFormError(err.message || 'Failed to create supplier.');
    }
  }, [sName, sContact]);

  const handleAddPOLine = useCallback(() => {
    setPoDetails(prev => [...prev, { productId: '', orderedQty: 1, unitPrice: 0 }]);
  }, []);

  const handleRemovePOLine = useCallback((index: number) => {
    setPoDetails(prev => prev.filter((_, i) => i !== index));
  }, []);

  const handleUpdatePOLine = useCallback((index: number, field: string, value: any) => {
    setPoDetails(prev => prev.map((item, i) => {
      if (i === index) {
        return { ...item, [field]: value };
      }
      return item;
    }));
  }, []);

  const handleCreatePO = useCallback(async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');
    setSuccessMsg('');

    if (!poSupplierId) {
      setFormError('Please select a Supplier.');
      return;
    }

    const validDetails = poDetails.filter(d => d.productId && d.orderedQty > 0 && d.unitPrice >= 0);
    if (validDetails.length === 0) {
      setFormError('Please add at least one valid line item with quantity.');
      return;
    }

    try {
      const newPO = await procurementService.createPurchaseOrder({
        supplierId: parseInt(poSupplierId),
        details: validDetails.map(d => ({
          productId: parseInt(d.productId),
          orderedQty: d.orderedQty,
          unitPrice: d.unitPrice
        }))
      });

      setPurchaseOrders(prev => [newPO, ...prev]);
      setSuccessMsg('Purchase Order draft created!');
      setPoSupplierId('');
      setPoDetails([{ productId: '', orderedQty: 1, unitPrice: 0 }]);
      setTimeout(() => {
        setShowPOModal(false);
        setSuccessMsg('');
      }, 1000);
    } catch (err: any) {
      setFormError(err.message || 'Failed to create Purchase Order.');
    }
  }, [poSupplierId, poDetails]);

  const handleApprovePO = useCallback(async (poId: number) => {
    try {
      await procurementService.approvePurchaseOrder(poId);
      setPurchaseOrders(prev => prev.map(po => {
        if (po.id === poId) {
          return { ...po, status: 'Approved' };
        }
        return po;
      }));
    } catch (err: any) {
      alert(err.message || 'Failed to approve PO.');
    }
  }, []);

  const handleOpenReceiveModal = useCallback((po: PurchaseOrder) => {
    setSelectedPO(po);
    setFormError('');
    setDestWarehouseId(warehouses[0]?.id.toString() || '');
    setShowReceiveModal(true);
  }, [warehouses]);

  const handleReceivePO = useCallback(async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPO || !destWarehouseId) return;

    setFormError('');
    setSuccessMsg('');

    try {
      await procurementService.receivePurchaseOrder(selectedPO.id, parseInt(destWarehouseId));
      
      setPurchaseOrders(prev => prev.map(po => {
        if (po.id === selectedPO.id) {
          return { ...po, status: 'Received' };
        }
        return po;
      }));
      
      setSuccessMsg('Goods received! Inventory stock updated successfully.');
      setTimeout(() => {
        setShowReceiveModal(false);
        setSelectedPO(null);
        setSuccessMsg('');
      }, 1200);
    } catch (err: any) {
      setFormError(err.message || 'Failed to receive goods.');
    }
  }, [selectedPO, destWarehouseId]);

  const changeTab = useCallback((tab: 'pos' | 'suppliers') => {
    setActiveTab(tab);
  }, []);

  return {
    activeTab,
    changeTab,
    loading,
    
    // Lists
    suppliers,
    purchaseOrders,
    products,
    warehouses,

    // Modal Control
    showPOModal,
    setShowPOModal: (show: boolean) => {
      setFormError('');
      setSuccessMsg('');
      setShowPOModal(show);
    },
    showSupplierModal,
    setShowSupplierModal: (show: boolean) => {
      setFormError('');
      setSuccessMsg('');
      setShowSupplierModal(show);
    },
    showReceiveModal,
    setShowReceiveModal,
    selectedPO,
    setSelectedPO,

    // Form inputs & setters
    sName, setSName,
    sContact, setSContact,
    poSupplierId, setPoSupplierId,
    poDetails,
    destWarehouseId, setDestWarehouseId,
    formError,
    successMsg,

    // Actions
    handleCreateSupplier,
    handleAddPOLine,
    handleRemovePOLine,
    handleUpdatePOLine,
    handleCreatePO,
    handleApprovePO,
    handleOpenReceiveModal,
    handleReceivePO,
    estimatedPOTotal,
    refresh: loadAllData
  };
};

export default useProcurement;
