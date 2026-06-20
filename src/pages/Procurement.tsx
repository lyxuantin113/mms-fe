import React from 'react';
import { useAuth } from '../context/AuthContext';
import useProcurement from '../hooks/useProcurement';
import { ShoppingBag, Truck, FileText, Plus, Check, Warehouse, X } from 'lucide-react';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import Select from '../components/ui/Select';
import Table from '../components/ui/Table';
import Modal from '../components/ui/Modal';
import Alert from '../components/ui/Alert';
import Spinner from '../components/ui/Spinner';
import PageHeader from '../components/ui/PageHeader';
import Tabs from '../components/ui/Tabs';
import type { TabItem } from '../components/ui/Tabs';

export const Procurement: React.FC = () => {
  const { user } = useAuth();
  const {
    activeTab,
    changeTab,
    loading,
    
    suppliers,
    purchaseOrders,
    products,
    warehouses,

    showPOModal,
    setShowPOModal,
    showSupplierModal,
    setShowSupplierModal,
    showReceiveModal,
    setShowReceiveModal,
    selectedPO,
    setSelectedPO,

    sName, setSName,
    sContact, setSContact,
    poSupplierId, setPoSupplierId,
    poDetails,
    destWarehouseId, setDestWarehouseId,
    formError,
    successMsg,

    handleCreateSupplier,
    handleAddPOLine,
    handleRemovePOLine,
    handleUpdatePOLine,
    handleCreatePO,
    handleApprovePO,
    handleOpenReceiveModal,
    handleReceivePO,
    estimatedPOTotal
  } = useProcurement();

  const hasRole = (role: string) => user?.role === 'Admin' || user?.role === role;

  const tabItems: TabItem<'pos' | 'suppliers'>[] = [
    { id: 'pos', label: 'Purchase Orders', icon: <FileText className="w-4 h-4" /> },
    { id: 'suppliers', label: 'Suppliers', icon: <Truck className="w-4 h-4" /> }
  ];

  return (
    <div className="flex-1 p-6 bg-dark-950 space-y-6 overflow-y-auto max-h-[calc(100vh-64px)]">
      
      {/* Page Header */}
      <PageHeader
        title="Material Procurement"
        subtitle="Order raw materials from suppliers and manage intake logs"
        icon={<ShoppingBag className="w-7 h-7 text-brand-500" />}
        actions={
          <>
            {hasRole('ProcurementManager') && (
              <Button
                variant="primary"
                onClick={() => setShowPOModal(true)}
                icon={<Plus className="w-4 h-4" />}
              >
                Create Purchase Order
              </Button>
            )}
            <Button
              variant="secondary"
              onClick={() => setShowSupplierModal(true)}
              icon={<Plus className="w-4 h-4" />}
            >
              Add Supplier
            </Button>
          </>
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
          
          {/* TAB 1: PURCHASE ORDERS LIST */}
          {activeTab === 'pos' && (
            <div className="grid grid-cols-1 gap-6">
              {purchaseOrders.map(po => (
                <div key={po.id} className="bg-dark-900 border border-dark-800 rounded-2xl p-6 space-y-4">
                  
                  {/* PO Top Row */}
                  <div className="flex items-center justify-between flex-wrap gap-3">
                    <div className="flex items-center gap-3">
                      <span className="bg-dark-850 border border-dark-750 px-3 py-1 rounded-lg font-mono font-bold text-sm text-brand-500">
                        {po.poNumber}
                      </span>
                      <div>
                        <h4 className="font-semibold text-white text-sm">{po.supplierName}</h4>
                        <p className="text-xs text-dark-500">Ordered: {new Date(po.createdAt).toLocaleString()}</p>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-3">
                      <span className={`px-3 py-1 rounded-full text-xs font-bold ${
                        po.status === 'Received' 
                          ? 'bg-green-950 text-green-400 border border-green-800/30' 
                          : po.status === 'Approved' 
                            ? 'bg-blue-950 text-blue-400 border border-blue-800/30' 
                            : 'bg-dark-800 text-dark-400 border border-dark-750'
                      }`}>
                        {po.status}
                      </span>
                      
                      {po.status === 'Draft' && hasRole('ProcurementManager') && (
                        <Button
                          variant="info"
                          size="sm"
                          onClick={() => handleApprovePO(po.id)}
                          icon={<Check className="w-3.5 h-3.5" />}
                        >
                          Approve
                        </Button>
                      )}

                      {po.status === 'Approved' && hasRole('ProcurementManager') && (
                        <Button
                          variant="success"
                          size="sm"
                          onClick={() => handleOpenReceiveModal(po)}
                          icon={<Warehouse className="w-3.5 h-3.5" />}
                        >
                          Receive Goods
                        </Button>
                      )}
                    </div>
                  </div>

                  {/* Line Items Table */}
                  <div className="bg-dark-950/40 border border-dark-800 rounded-xl overflow-hidden">
                    <Table className="text-xs">
                      <Table.Header>
                        <Table.Row>
                          <Table.Cell isHeader>Material SKU</Table.Cell>
                          <Table.Cell isHeader>Material Name</Table.Cell>
                          <Table.Cell isHeader className="text-right">Quantity</Table.Cell>
                          <Table.Cell isHeader className="text-right">Unit Price</Table.Cell>
                          <Table.Cell isHeader className="text-right">Subtotal</Table.Cell>
                        </Table.Row>
                      </Table.Header>
                      <Table.Body>
                        {po.details.map(item => (
                          <Table.Row key={item.id}>
                            <Table.Cell className="font-mono font-bold text-brand-500">{item.productSKU}</Table.Cell>
                            <Table.Cell className="font-medium text-white">{item.productName}</Table.Cell>
                            <Table.Cell className="text-right font-bold">{item.orderedQty.toLocaleString()}</Table.Cell>
                            <Table.Cell className="text-right">${item.unitPrice.toLocaleString()}</Table.Cell>
                            <Table.Cell className="text-right font-semibold text-white">
                              ${(item.orderedQty * item.unitPrice).toLocaleString()}
                            </Table.Cell>
                          </Table.Row>
                        ))}
                      </Table.Body>
                    </Table>
                  </div>

                  {/* PO Bottom Info */}
                  <div className="flex items-center justify-end font-semibold text-sm">
                    <span className="text-dark-400 mr-2">TOTAL PO VALUE:</span>
                    <span className="text-white text-lg font-bold">${po.totalAmount.toLocaleString()}</span>
                  </div>

                </div>
              ))}
              {purchaseOrders.length === 0 && (
                <div className="bg-dark-900 border border-dark-800 rounded-2xl p-12 text-center text-dark-500 text-sm">
                  No Purchase Orders found. Create a PO Draft to start procuring raw materials.
                </div>
              )}
            </div>
          )}

          {/* TAB 2: SUPPLIERS LIST */}
          {activeTab === 'suppliers' && (
            <div className="bg-dark-900 border border-dark-800 rounded-2xl overflow-hidden">
              <Table>
                <Table.Header>
                  <Table.Row>
                    <Table.Cell isHeader>Supplier Name</Table.Cell>
                    <Table.Cell isHeader>Contact / Supplier Code</Table.Cell>
                  </Table.Row>
                </Table.Header>
                <Table.Body>
                  {suppliers.map(sup => (
                    <Table.Row key={sup.id}>
                      <Table.Cell className="font-semibold text-white">{sup.name}</Table.Cell>
                      <Table.Cell className="font-mono text-dark-400">{sup.contactCode}</Table.Cell>
                    </Table.Row>
                  ))}
                </Table.Body>
              </Table>
            </div>
          )}

        </div>
      )}

      {/* --- CREATE PO MODAL --- */}
      <Modal
        isOpen={showPOModal}
        onClose={() => setShowPOModal(false)}
        title="Create Purchase Order"
        icon={<ShoppingBag className="w-5 h-5 text-brand-500" />}
        maxWidth="2xl"
      >
        {formError && <Alert type="error" message={formError} className="mb-4" />}
        {successMsg && <Alert type="success" message={successMsg} className="mb-4" />}

        <form onSubmit={handleCreatePO} className="space-y-6">
          <Select
            label="Select Supplier"
            value={poSupplierId}
            onChange={(e) => setPoSupplierId(e.target.value)}
            placeholderOption="-- Choose Supplier --"
            options={suppliers.map(s => ({ value: s.id, label: `${s.name} (${s.contactCode})` }))}
          />

          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="block text-xs font-semibold text-dark-300">Material Line Items</label>
              <button
                type="button"
                onClick={handleAddPOLine}
                className="text-xs font-bold text-brand-500 hover:text-brand-400 flex items-center gap-1 cursor-pointer"
              >
                + Add Material
              </button>
            </div>

            <div className="space-y-3">
              {poDetails.map((line, index) => (
                <div key={index} className="flex gap-3 items-end">
                  
                  <Select
                    wrapperClassName="flex-1"
                    value={line.productId}
                    onChange={(e) => handleUpdatePOLine(index, 'productId', e.target.value)}
                    placeholderOption="-- Select Material --"
                    options={products.map(p => ({ value: p.id, label: `${p.name} (${p.sku})` }))}
                  />

                  <Input
                    wrapperClassName="w-24"
                    type="number"
                    min="1"
                    value={line.orderedQty}
                    onChange={(e) => handleUpdatePOLine(index, 'orderedQty', parseInt(e.target.value) || 0)}
                    placeholder="Qty"
                  />

                  <Input
                    wrapperClassName="w-28"
                    type="number"
                    step="0.01"
                    min="0"
                    value={line.unitPrice}
                    onChange={(e) => handleUpdatePOLine(index, 'unitPrice', parseFloat(e.target.value) || 0)}
                    placeholder="Price ($)"
                  />

                  {poDetails.length > 1 && (
                    <button
                      type="button"
                      onClick={() => handleRemovePOLine(index)}
                      className="p-2.5 bg-red-950/20 hover:bg-red-950/40 border border-red-900/30 text-red-400 rounded-xl hover:text-white transition-colors cursor-pointer"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  )}

                </div>
              ))}
            </div>
          </div>

          <div className="bg-dark-950 border border-dark-800 rounded-xl p-4 flex items-center justify-between">
            <span className="text-xs font-semibold text-dark-400">ESTIMATED PO TOTAL</span>
            <span className="text-lg font-bold text-white">
              ${estimatedPOTotal.toLocaleString()}
            </span>
          </div>

          <Button type="submit" className="w-full mt-2" size="md">
            Generate PO Draft
          </Button>
        </form>
      </Modal>

      {/* --- ADD SUPPLIER MODAL --- */}
      <Modal
        isOpen={showSupplierModal}
        onClose={() => setShowSupplierModal(false)}
        title="Register New Supplier"
        icon={<Truck className="w-5 h-5 text-brand-500" />}
      >
        {formError && <Alert type="error" message={formError} className="mb-4" />}
        {successMsg && <Alert type="success" message={successMsg} className="mb-4" />}

        <form onSubmit={handleCreateSupplier} className="space-y-4">
          <Input
            label="Supplier Name"
            type="text"
            value={sName}
            onChange={(e) => setSName(e.target.value)}
            placeholder="e.g. Lumber Wood Distributors"
          />
          <Input
            label="Contact Code / Code"
            type="text"
            value={sContact}
            onChange={(e) => setSContact(e.target.value)}
            placeholder="e.g. SUP-LUMBER"
          />

          <Button type="submit" className="w-full mt-2" size="md">
            Register Supplier
          </Button>
        </form>
      </Modal>

      {/* --- RECEIVE GOODS MODAL --- */}
      <Modal
        isOpen={showReceiveModal && selectedPO !== null}
        onClose={() => { setShowReceiveModal(false); setSelectedPO(null); }}
        title="Receive Purchase Order"
        icon={<Warehouse className="w-5 h-5 text-brand-500" />}
      >
        {selectedPO && (
          <>
            <p className="text-xs text-dark-400 mb-4">
              Select the destination warehouse to import items of <span className="font-mono text-brand-500 font-bold">{selectedPO.poNumber}</span>.
            </p>

            {formError && <Alert type="error" message={formError} className="mb-4" />}
            {successMsg && <Alert type="success" message={successMsg} className="mb-4" />}

            <form onSubmit={handleReceivePO} className="space-y-4">
              <Select
                label="Destination Warehouse"
                value={destWarehouseId}
                onChange={(e) => setDestWarehouseId(e.target.value)}
                options={warehouses.map(w => ({ value: w.id, label: w.name }))}
              />

              <div className="bg-dark-950 border border-dark-800 rounded-xl p-3 text-xs text-dark-400 space-y-1">
                <div className="font-bold text-white mb-1">Summary of materials to add:</div>
                {selectedPO.details.map(d => (
                  <div key={d.id} className="flex justify-between">
                    <span>{d.productName} ({d.productSKU})</span>
                    <span className="font-bold text-white">+{d.orderedQty}</span>
                  </div>
                ))}
              </div>

              <Button type="submit" variant="success" className="w-full mt-2" size="md">
                Confirm Goods Received
              </Button>
            </form>
          </>
        )}
      </Modal>

    </div>
  );
};

export default Procurement;
