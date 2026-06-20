import React, { useState, useEffect, useCallback } from 'react';
import productionService from '../services/production.service';
import inventoryService from '../services/inventory.service';
import type { BOM, WorkOrder } from '../types/production';
import type { Product, Warehouse } from '../types/inventory';

export const useProduction = () => {
  const [activeTab, setActiveTab] = useState<'wos' | 'boms'>('wos');
  const [loading, setLoading] = useState(true);
  
  // Data States
  const [boms, setBoms] = useState<BOM[]>([]);
  const [workOrders, setWorkOrders] = useState<WorkOrder[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [warehouses, setWarehouses] = useState<Warehouse[]>([]);

  // Modal / Form States
  const [showWOModal, setShowWOModal] = useState(false);
  const [showBOMModal, setShowBOMModal] = useState(false);
  
  // New BOM Form
  const [bomFinishedId, setBomFinishedId] = useState('');
  const [bomMaterials, setBomMaterials] = useState<Array<{ rawProductId: string, requiredQty: number }>>([
    { rawProductId: '', requiredQty: 1 }
  ]);
  
  // New WO Form
  const [woFinishedId, setWoFinishedId] = useState('');
  const [woTargetQty, setWoTargetQty] = useState(1);
  const [woSourceWhId, setWoSourceWhId] = useState('');
  const [woDestWhId, setWoDestWhId] = useState('');

  const [formError, setFormError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const loadAllData = useCallback(async () => {
    setLoading(true);
    try {
      const [bomRes, woRes, prodRes, warRes] = await Promise.all([
        productionService.getBoms(),
        productionService.getWorkOrders(),
        inventoryService.getProducts(),
        inventoryService.getWarehouses()
      ]);

      setBoms(bomRes);
      setWorkOrders(woRes);
      setProducts(prodRes);
      setWarehouses(warRes);
    } catch (err) {
      console.error('Error fetching production data', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAllData();
  }, [loadAllData]);

  const handleAddBOMMaterialLine = useCallback(() => {
    setBomMaterials(prev => [...prev, { rawProductId: '', requiredQty: 1 }]);
  }, []);

  const handleRemoveBOMMaterialLine = useCallback((index: number) => {
    setBomMaterials(prev => prev.filter((_, i) => i !== index));
  }, []);

  const handleUpdateBOMMaterialLine = useCallback((index: number, field: string, value: any) => {
    setBomMaterials(prev => prev.map((item, i) => {
      if (i === index) {
        return { ...item, [field]: value };
      }
      return item;
    }));
  }, []);

  const handleCreateBOM = useCallback(async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');
    setSuccessMsg('');

    if (!bomFinishedId) {
      setFormError('Please select a Finished Good.');
      return;
    }

    const validMaterials = bomMaterials.filter(m => m.rawProductId && m.requiredQty > 0);
    if (validMaterials.length === 0) {
      setFormError('Please add at least one raw material item.');
      return;
    }

    try {
      await productionService.createBom({
        finishedProductId: parseInt(bomFinishedId),
        materials: validMaterials.map(m => ({
          rawProductId: parseInt(m.rawProductId),
          requiredQty: m.requiredQty
        }))
      });

      setSuccessMsg('BOM defined successfully!');
      setBomFinishedId('');
      setBomMaterials([{ rawProductId: '', requiredQty: 1 }]);
      
      // Reload BOM list
      const updatedBoms = await productionService.getBoms();
      setBoms(updatedBoms);
      
      setTimeout(() => {
        setShowBOMModal(false);
        setSuccessMsg('');
      }, 1000);
    } catch (err: any) {
      setFormError(err.message || 'Failed to create BOM.');
    }
  }, [bomFinishedId, bomMaterials]);

  const handleCreateWO = useCallback(async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');
    setSuccessMsg('');

    if (!woFinishedId || !woSourceWhId || !woDestWhId) {
      setFormError('Please fill in all Work Order fields.');
      return;
    }

    if (woTargetQty <= 0) {
      setFormError('Target quantity must be greater than zero.');
      return;
    }

    try {
      await productionService.createWorkOrder({
        finishedProductId: parseInt(woFinishedId),
        targetQty: woTargetQty,
        sourceWarehouseId: parseInt(woSourceWhId),
        destinationWarehouseId: parseInt(woDestWhId)
      });

      setSuccessMsg('Work Order draft created!');
      setWoFinishedId('');
      setWoTargetQty(1);
      
      // Reload Work Orders list
      const updatedWos = await productionService.getWorkOrders();
      setWorkOrders(updatedWos);
      
      setTimeout(() => {
        setShowWOModal(false);
        setSuccessMsg('');
      }, 1000);
    } catch (err: any) {
      setFormError(err.message || 'Failed to create Work Order.');
    }
  }, [woFinishedId, woTargetQty, woSourceWhId, woDestWhId]);

  const handleConfirmWO = useCallback(async (woId: number) => {
    try {
      await productionService.confirmWorkOrder(woId);
      setWorkOrders(prev => prev.map(wo => {
        if (wo.id === woId) {
          return { ...wo, status: 'Confirmed' };
        }
        return wo;
      }));
    } catch (err: any) {
      alert(err.message || 'Failed to confirm Work Order.');
    }
  }, []);

  const handleStartWO = useCallback(async (woId: number) => {
    try {
      await productionService.startWorkOrder(woId);
      const updatedWos = await productionService.getWorkOrders();
      setWorkOrders(updatedWos);
    } catch (err: any) {
      alert(err.message || 'Failed to start Work Order. Check if raw materials are sufficient in the source warehouse.');
    }
  }, []);

  const handleCompleteWO = useCallback(async (woId: number) => {
    try {
      await productionService.completeWorkOrder(woId);
      const updatedWos = await productionService.getWorkOrders();
      setWorkOrders(updatedWos);
    } catch (err: any) {
      alert(err.message || 'Failed to complete Work Order.');
    }
  }, []);

  const changeTab = useCallback((tab: 'wos' | 'boms') => {
    setActiveTab(tab);
  }, []);

  return {
    activeTab,
    changeTab,
    loading,

    // Lists
    boms,
    workOrders,
    products,
    warehouses,

    // Modal Control
    showWOModal,
    setShowWOModal: (show: boolean) => {
      setFormError('');
      setSuccessMsg('');
      setShowWOModal(show);
    },
    showBOMModal,
    setShowBOMModal: (show: boolean) => {
      setFormError('');
      setSuccessMsg('');
      setShowBOMModal(show);
    },

    // Form states & setters
    bomFinishedId, setBomFinishedId,
    bomMaterials,
    woFinishedId, setWoFinishedId,
    woTargetQty, setWoTargetQty,
    woSourceWhId, setWoSourceWhId,
    woDestWhId, setWoDestWhId,
    formError,
    successMsg,

    // Action Methods
    handleAddBOMMaterialLine,
    handleRemoveBOMMaterialLine,
    handleUpdateBOMMaterialLine,
    handleCreateBOM,
    handleCreateWO,
    handleConfirmWO,
    handleStartWO,
    handleCompleteWO,
    refresh: loadAllData
  };
};

export default useProduction;
