import React, { useMemo } from 'react';
import { useAuth } from '../context/AuthContext';
import useProduction from '../hooks/useProduction';
import { Hammer, Settings, ClipboardList, Plus, Play, CheckCircle2, X } from 'lucide-react';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import Select from '../components/ui/Select';
import Modal from '../components/ui/Modal';
import Alert from '../components/ui/Alert';
import Spinner from '../components/ui/Spinner';
import PageHeader from '../components/ui/PageHeader';
import Tabs from '../components/ui/Tabs';
import type { TabItem } from '../components/ui/Tabs';

export const Production: React.FC = () => {
  const { user } = useAuth();
  const {
    activeTab,
    changeTab,
    loading,

    boms,
    workOrders,
    products,
    warehouses,

    showWOModal,
    setShowWOModal,
    showBOMModal,
    setShowBOMModal,

    bomFinishedId, setBomFinishedId,
    bomMaterials,
    handleUpdateBOMMaterialLine,
    woFinishedId, setWoFinishedId,
    woTargetQty, setWoTargetQty,
    woSourceWhId, setWoSourceWhId,
    woDestWhId, setWoDestWhId,
    formError,
    successMsg,

    handleAddBOMMaterialLine,
    handleRemoveBOMMaterialLine,
    handleCreateBOM,
    handleCreateWO,
    handleConfirmWO,
    handleStartWO,
    handleCompleteWO
  } = useProduction();

  const finishedGoods = useMemo(() => products.filter(p => p.type === 1), [products]);
  const rawMaterials = useMemo(() => products.filter(p => p.type === 0), [products]);
  
  const isManager = user?.role === 'Admin' || user?.role === 'ProductionManager';

  const tabItems: TabItem<'wos' | 'boms'>[] = [
    { id: 'wos', label: 'Work Orders', icon: <ClipboardList className="w-4 h-4" /> },
    { id: 'boms', label: 'Bill of Materials (BOM)', icon: <Settings className="w-4 h-4" /> }
  ];

  return (
    <div className="flex-1 p-6 bg-dark-950 space-y-6 overflow-y-auto max-h-[calc(100vh-64px)]">
      
      {/* Page Header */}
      <PageHeader
        title="Manufacturing Management"
        subtitle="Configure Bill of Materials (BOM) and run production Work Orders"
        icon={<Hammer className="w-7 h-7 text-brand-500" />}
        actions={
          isManager ? (
            <>
              <Button
                variant="primary"
                onClick={() => setShowWOModal(true)}
                icon={<Plus className="w-4 h-4" />}
              >
                Create Work Order
              </Button>
              <Button
                variant="secondary"
                onClick={() => setShowBOMModal(true)}
                icon={<Plus className="w-4 h-4" />}
              >
                Configure BOM
              </Button>
            </>
          ) : undefined
        }
      />

      {/* Tabs Menu */}
      <Tabs
        items={tabItems}
        activeTab={activeTab}
        onChange={changeTab}
      />

      {/* Main Grid View */}
      {loading ? (
        <Spinner size="md" />
      ) : (
        <div className="space-y-6">
          
          {/* TAB 1: WORK ORDERS LIST */}
          {activeTab === 'wos' && (
            <div className="grid grid-cols-1 gap-6">
              {workOrders.map(wo => (
                <div key={wo.id} className="bg-dark-900 border border-dark-800 rounded-2xl p-6 space-y-4">
                  
                  {/* WO Header */}
                  <div className="flex items-center justify-between flex-wrap gap-3">
                    <div className="flex items-center gap-3">
                      <span className="bg-dark-850 border border-dark-750 px-3 py-1 rounded-lg font-mono font-bold text-sm text-brand-500">
                        {wo.woNumber}
                      </span>
                      <div>
                        <h4 className="font-semibold text-white text-sm">
                          Produce: <span className="text-brand-400">{wo.finishedProductName} ({wo.finishedProductSKU})</span>
                        </h4>
                        <p className="text-xs text-dark-500">
                          Target Quantity: <span className="font-bold text-white">{wo.targetQty} units</span>
                        </p>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-3">
                      <span className={`px-3 py-1 rounded-full text-xs font-bold ${
                        wo.status === 'Completed' 
                          ? 'bg-green-950 text-green-400 border border-green-800/30' 
                          : wo.status === 'InProgress' 
                            ? 'bg-blue-950 text-blue-400 border border-blue-800/30' 
                            : wo.status === 'Confirmed' 
                              ? 'bg-purple-950 text-purple-400 border border-purple-800/30' 
                              : 'bg-dark-800 text-dark-400 border border-dark-750'
                      }`}>
                        {wo.status}
                      </span>

                      {wo.status === 'Draft' && isManager && (
                        <Button
                          variant="purple"
                          size="sm"
                          onClick={() => handleConfirmWO(wo.id)}
                        >
                          Confirm Order
                        </Button>
                      )}

                      {wo.status === 'Confirmed' && isManager && (
                        <Button
                          variant="info"
                          size="sm"
                          onClick={() => handleStartWO(wo.id)}
                          icon={<Play className="w-3.5 h-3.5 fill-white" />}
                        >
                          Start Run
                        </Button>
                      )}

                      {wo.status === 'InProgress' && isManager && (
                        <Button
                          variant="success"
                          size="sm"
                          onClick={() => handleCompleteWO(wo.id)}
                          icon={<CheckCircle2 className="w-3.5 h-3.5" />}
                        >
                          Complete Run
                        </Button>
                      )}
                    </div>
                  </div>

                  {/* Production Route Info */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs bg-dark-950/40 border border-dark-800 rounded-xl p-4">
                    <div>
                      <span className="text-dark-400 block mb-1">LOGISTICS ROUTING:</span>
                      <p className="text-white font-medium">
                        Draw Materials From: <span className="text-brand-500">{wo.sourceWarehouseName}</span>
                      </p>
                      <p className="text-white font-medium">
                        Store Finished Goods To: <span className="text-brand-500">{wo.destinationWarehouseName}</span>
                      </p>
                    </div>

                    <div className="md:border-l border-dark-800 md:pl-4">
                      <span className="text-dark-400 block mb-1">TIMESTAMPS:</span>
                      <p className="text-dark-300">
                        Started At: <span className="text-white">{wo.startDate ? new Date(wo.startDate).toLocaleString() : 'Not started'}</span>
                      </p>
                      <p className="text-dark-300">
                        Completed At: <span className="text-white">{wo.endDate ? new Date(wo.endDate).toLocaleString() : 'Not finished'}</span>
                      </p>
                    </div>
                  </div>

                </div>
              ))}
              {workOrders.length === 0 && (
                <div className="bg-dark-900 border border-dark-800 rounded-2xl p-12 text-center text-dark-500 text-sm">
                  No Work Orders scheduled yet. Create a WO Draft to configure a run.
                </div>
              )}
            </div>
          )}

          {/* TAB 2: BILL OF MATERIALS (BOM) LIST */}
          {activeTab === 'boms' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {boms.map(bom => (
                <div key={bom.finishedProductId} className="bg-dark-900 border border-dark-800 rounded-2xl p-6 space-y-4">
                  <div className="border-b border-dark-850 pb-3">
                    <h4 className="font-bold text-white text-base">
                      {bom.finishedProductName}
                    </h4>
                    <span className="text-xs font-mono text-brand-500 font-bold">{bom.finishedProductSKU}</span>
                  </div>

                  <div className="space-y-2">
                    <span className="text-[10px] font-bold text-dark-400 uppercase tracking-wider block">Raw Materials Required (Per Unit)</span>
                    <div className="divide-y divide-dark-800 border border-dark-800 rounded-xl overflow-hidden text-xs bg-dark-950/20">
                      {bom.materials.map(mat => (
                        <div key={mat.rawProductId} className="flex justify-between items-center p-3 text-dark-200">
                          <div>
                            <span className="font-medium text-white block">{mat.rawProductName}</span>
                            <span className="font-mono text-[10px] text-dark-500">{mat.rawProductSKU}</span>
                          </div>
                          <span className="font-bold text-brand-500 text-sm">
                            {mat.requiredQtyPerUnit} units
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              ))}
              {boms.length === 0 && (
                <div className="col-span-2 bg-dark-900 border border-dark-800 rounded-2xl p-12 text-center text-dark-500 text-sm">
                  No Bill of Materials (BOM) configurations defined. Configure a recipe to start production.
                </div>
              )}
            </div>
          )}

        </div>
      )}

      {/* --- CREATE WORK ORDER MODAL --- */}
      <Modal
        isOpen={showWOModal}
        onClose={() => setShowWOModal(false)}
        title="Create Work Order"
        icon={<Hammer className="w-5 h-5 text-brand-500" />}
      >
        {formError && <Alert type="error" message={formError} className="mb-4" />}
        {successMsg && <Alert type="success" message={successMsg} className="mb-4" />}

        <form onSubmit={handleCreateWO} className="space-y-4">
          <Select
            label="Finished Product to Produce"
            value={woFinishedId}
            onChange={(e) => setWoFinishedId(e.target.value)}
            placeholderOption="-- Select Finished Product --"
            options={finishedGoods.map(p => ({ value: p.id, label: `${p.name} (${p.sku})` }))}
          />

          <Input
            label="Target Quantity"
            type="number"
            min="1"
            value={woTargetQty}
            onChange={(e) => setWoTargetQty(parseInt(e.target.value) || 0)}
            placeholder="Quantity to manufacture"
          />

          <Select
            label="Source Warehouse (Draw Raw Materials)"
            value={woSourceWhId}
            onChange={(e) => setWoSourceWhId(e.target.value)}
            placeholderOption="-- Choose Raw Material Warehouse --"
            options={warehouses.map(w => ({ value: w.id, label: w.name }))}
          />

          <Select
            label="Destination Warehouse (Store Finished Goods)"
            value={woDestWhId}
            onChange={(e) => setWoDestWhId(e.target.value)}
            placeholderOption="-- Choose Finished Goods Warehouse --"
            options={warehouses.map(w => ({ value: w.id, label: w.name }))}
          />

          <Button type="submit" className="w-full mt-2" size="md">
            Generate WO Draft
          </Button>
        </form>
      </Modal>

      {/* --- CONFIGURE BOM MODAL --- */}
      <Modal
        isOpen={showBOMModal}
        onClose={() => setShowBOMModal(false)}
        title="Configure Bill of Materials (BOM)"
        icon={<Settings className="w-5 h-5 text-brand-500" />}
        maxWidth="xl"
      >
        {formError && <Alert type="error" message={formError} className="mb-4" />}
        {successMsg && <Alert type="success" message={successMsg} className="mb-4" />}

        <form onSubmit={handleCreateBOM} className="space-y-4">
          <Select
            label="Target Finished Product"
            value={bomFinishedId}
            onChange={(e) => setBomFinishedId(e.target.value)}
            placeholderOption="-- Select Finished Product --"
            options={finishedGoods.map(p => ({ value: p.id, label: `${p.name} (${p.sku})` }))}
          />

          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="block text-xs font-semibold text-dark-300">Required Ingredients</label>
              <button
                type="button"
                onClick={handleAddBOMMaterialLine}
                className="text-xs font-bold text-brand-500 hover:text-brand-400 flex items-center gap-1 cursor-pointer"
              >
                + Add Ingredient
              </button>
            </div>

            <div className="space-y-3">
              {bomMaterials.map((line, index) => (
                <div key={index} className="flex gap-3 items-end">
                  
                  <Select
                    wrapperClassName="flex-1"
                    value={line.rawProductId}
                    onChange={(e) => handleUpdateBOMMaterialLine(index, 'rawProductId', e.target.value)}
                    placeholderOption="-- Choose Raw Material --"
                    options={rawMaterials.map(p => ({ value: p.id, label: `${p.name} (${p.sku})` }))}
                  />

                  <Input
                    wrapperClassName="w-32"
                    type="number"
                    min="1"
                    value={line.requiredQty}
                    onChange={(e) => handleUpdateBOMMaterialLine(index, 'requiredQty', parseInt(e.target.value) || 0)}
                    placeholder="Qty Per Unit"
                  />

                  {bomMaterials.length > 1 && (
                    <button
                      type="button"
                      onClick={() => handleRemoveBOMMaterialLine(index)}
                      className="p-2.5 bg-red-950/20 hover:bg-red-950/40 border border-red-900/30 text-red-400 rounded-xl hover:text-white transition-colors cursor-pointer"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  )}

                </div>
              ))}
            </div>
          </div>

          <Button type="submit" className="w-full mt-2" size="md">
            Define BOM Recipe
          </Button>
        </form>
      </Modal>

    </div>
  );
};

export default Production;
