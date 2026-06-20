import React from 'react';
import { useAuth } from '../context/AuthContext';
import useSales from '../hooks/useSales';
import { TrendingUp, Users, ShoppingCart, Plus, Check, Truck, X } from 'lucide-react';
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

export const Sales: React.FC = () => {
  const { user } = useAuth();
  const {
    activeTab,
    changeTab,
    loading,

    customers,
    salesOrders,
    products,
    warehouses,

    showSOModal,
    setShowSOModal,
    showCustomerModal,
    setShowCustomerModal,

    cName, setCName,
    cEmail, setCEmail,
    cPhone, setCPhone,
    soCustomerId, setSoCustomerId,
    soWarehouseId, setSoWarehouseId,
    soDetails,
    formError,
    successMsg,

    handleCreateCustomer,
    handleAddSOLine,
    handleRemoveSOLine,
    handleUpdateSOLine,
    handleCreateSO,
    handleApproveSO,
    handleShipSO,
    estimatedOrderTotal
  } = useSales();

  const isSalesManager = user?.role === 'Admin' || user?.role === 'SalesManager';

  const tabItems: TabItem<'orders' | 'customers'>[] = [
    { id: 'orders', label: 'Sales Orders', icon: <ShoppingCart className="w-4 h-4" /> },
    { id: 'customers', label: 'Customer Base', icon: <Users className="w-4 h-4" /> }
  ];

  return (
    <div className="flex-1 p-6 bg-dark-950 space-y-6 overflow-y-auto max-h-[calc(100vh-64px)]">
      
      {/* Page Header */}
      <PageHeader
        title="Sales Operations"
        subtitle="Manage customers, draft Sales Orders and track shipments"
        icon={<TrendingUp className="w-7 h-7 text-brand-500" />}
        actions={
          <>
            {isSalesManager && (
              <Button
                variant="primary"
                onClick={() => setShowSOModal(true)}
                icon={<Plus className="w-4 h-4" />}
              >
                Create Sales Order
              </Button>
            )}
            <Button
              variant="secondary"
              onClick={() => setShowCustomerModal(true)}
              icon={<Plus className="w-4 h-4" />}
            >
              Add Customer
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
          
          {/* TAB 1: SALES ORDERS LIST */}
          {activeTab === 'orders' && (
            <div className="grid grid-cols-1 gap-6">
              {salesOrders.map(so => (
                <div key={so.id} className="bg-dark-900 border border-dark-800 rounded-2xl p-6 space-y-4">
                  
                  {/* SO Top Row */}
                  <div className="flex items-center justify-between flex-wrap gap-3">
                    <div className="flex items-center gap-3">
                      <span className="bg-dark-850 border border-dark-750 px-3 py-1 rounded-lg font-mono font-bold text-sm text-brand-500">
                        {so.soNumber}
                      </span>
                      <div>
                        <h4 className="font-semibold text-white text-sm">{so.customerName}</h4>
                        <p className="text-xs text-dark-500">Created: {new Date(so.createdAt).toLocaleString()}</p>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-3">
                      <span className={`px-3 py-1 rounded-full text-xs font-bold ${
                        so.status === 'Shipped' 
                          ? 'bg-green-950 text-green-400 border border-green-800/30' 
                          : so.status === 'Approved' 
                            ? 'bg-blue-950 text-blue-400 border border-blue-800/30' 
                            : 'bg-dark-800 text-dark-400 border border-dark-750'
                      }`}>
                        {so.status}
                      </span>
                      
                      {so.status === 'Draft' && isSalesManager && (
                        <Button
                          variant="info"
                          size="sm"
                          onClick={() => handleApproveSO(so.id)}
                          icon={<Check className="w-3.5 h-3.5" />}
                        >
                          Approve
                        </Button>
                      )}

                      {so.status === 'Approved' && isSalesManager && (
                        <Button
                          variant="success"
                          size="sm"
                          onClick={() => handleShipSO(so.id)}
                          icon={<Truck className="w-3.5 h-3.5" />}
                        >
                          Ship Order
                        </Button>
                      )}
                    </div>
                  </div>

                  {/* Shipping Warehouse info */}
                  <div className="bg-dark-950/40 px-4 py-2 border border-dark-800 rounded-xl text-xs text-dark-400">
                    Shipment Warehouse Allocation: <span className="text-brand-500 font-semibold">{so.warehouseName}</span>
                  </div>

                  {/* Line Items Table */}
                  <div className="bg-dark-950/40 border border-dark-800 rounded-xl overflow-hidden">
                    <Table className="text-xs">
                      <Table.Header>
                        <Table.Row>
                          <Table.Cell isHeader>Product SKU</Table.Cell>
                          <Table.Cell isHeader>Product Name</Table.Cell>
                          <Table.Cell isHeader className="text-right">Qty</Table.Cell>
                          <Table.Cell isHeader className="text-right">Unit Price</Table.Cell>
                          <Table.Cell isHeader className="text-right">Subtotal</Table.Cell>
                        </Table.Row>
                      </Table.Header>
                      <Table.Body>
                        {so.details.map(item => (
                          <Table.Row key={item.id}>
                            <Table.Cell className="font-mono font-bold text-brand-500">{item.productSKU}</Table.Cell>
                            <Table.Cell className="font-medium text-white">{item.productName}</Table.Cell>
                            <Table.Cell className="text-right font-bold">{item.quantity.toLocaleString()}</Table.Cell>
                            <Table.Cell className="text-right">${item.unitPrice.toLocaleString()}</Table.Cell>
                            <Table.Cell className="text-right font-semibold text-white">
                              ${(item.quantity * item.unitPrice).toLocaleString()}
                            </Table.Cell>
                          </Table.Row>
                        ))}
                      </Table.Body>
                    </Table>
                  </div>

                  {/* SO Bottom Info */}
                  <div className="flex items-center justify-end font-semibold text-sm">
                    <span className="text-dark-400 mr-2">TOTAL ORDER VALUE:</span>
                    <span className="text-white text-lg font-bold">${so.totalAmount.toLocaleString()}</span>
                  </div>

                </div>
              ))}
              {salesOrders.length === 0 && (
                <div className="bg-dark-900 border border-dark-800 rounded-2xl p-12 text-center text-dark-500 text-sm">
                  No Sales Orders recorded yet. Create a SO Draft to begin sales tracking.
                </div>
              )}
            </div>
          )}

          {/* TAB 2: CUSTOMERS LIST */}
          {activeTab === 'customers' && (
            <div className="bg-dark-900 border border-dark-800 rounded-2xl overflow-hidden">
              <Table>
                <Table.Header>
                  <Table.Row>
                    <Table.Cell isHeader>Customer Name</Table.Cell>
                    <Table.Cell isHeader>Email</Table.Cell>
                    <Table.Cell isHeader>Phone Number</Table.Cell>
                  </Table.Row>
                </Table.Header>
                <Table.Body>
                  {customers.map(c => (
                    <Table.Row key={c.id}>
                      <Table.Cell className="font-semibold text-white">{c.name}</Table.Cell>
                      <Table.Cell className="text-dark-300">{c.email}</Table.Cell>
                      <Table.Cell className="font-mono text-dark-400">{c.phone}</Table.Cell>
                    </Table.Row>
                  ))}
                </Table.Body>
              </Table>
            </div>
          )}

        </div>
      )}

      {/* --- CREATE SALES ORDER MODAL --- */}
      <Modal
        isOpen={showSOModal}
        onClose={() => setShowSOModal(false)}
        title="Create Sales Order"
        icon={<ShoppingCart className="w-5 h-5 text-brand-500" />}
        maxWidth="2xl"
      >
        {formError && <Alert type="error" message={formError} className="mb-4" />}
        {successMsg && <Alert type="success" message={successMsg} className="mb-4" />}

        <form onSubmit={handleCreateSO} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Select
              label="Select Customer"
              value={soCustomerId}
              onChange={(e) => setSoCustomerId(e.target.value)}
              placeholderOption="-- Choose Customer --"
              options={customers.map(c => ({ value: c.id, label: c.name }))}
            />

            <Select
              label="Shipment Warehouse"
              value={soWarehouseId}
              onChange={(e) => setSoWarehouseId(e.target.value)}
              placeholderOption="-- Choose Warehouse --"
              options={warehouses.map(w => ({ value: w.id, label: w.name }))}
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="block text-xs font-semibold text-dark-300">Finished Product Items</label>
              <button
                type="button"
                onClick={handleAddSOLine}
                className="text-xs font-bold text-brand-500 hover:text-brand-400 flex items-center gap-1 cursor-pointer"
              >
                + Add Item
              </button>
            </div>

            <div className="space-y-3">
              {soDetails.map((line, index) => (
                <div key={index} className="flex gap-3 items-end">
                  
                  <Select
                    wrapperClassName="flex-1"
                    value={line.productId}
                    onChange={(e) => handleUpdateSOLine(index, 'productId', e.target.value)}
                    placeholderOption="-- Select Product --"
                    options={products.map(p => ({ value: p.id, label: `${p.name} (${p.sku})` }))}
                  />

                  <Input
                    wrapperClassName="w-24"
                    type="number"
                    min="1"
                    value={line.quantity}
                    onChange={(e) => handleUpdateSOLine(index, 'quantity', parseInt(e.target.value) || 0)}
                    placeholder="Qty"
                  />

                  <Input
                    wrapperClassName="w-28"
                    type="number"
                    step="0.01"
                    min="0"
                    value={line.unitPrice}
                    onChange={(e) => handleUpdateSOLine(index, 'unitPrice', parseFloat(e.target.value) || 0)}
                    placeholder="Price ($)"
                  />

                  {soDetails.length > 1 && (
                    <button
                      type="button"
                      onClick={() => handleRemoveSOLine(index)}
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
            <span className="text-xs font-semibold text-dark-400">ESTIMATED ORDER TOTAL</span>
            <span className="text-lg font-bold text-white">
              ${estimatedOrderTotal.toLocaleString()}
            </span>
          </div>

          <Button type="submit" className="w-full mt-2" size="md">
            Generate SO Draft
          </Button>
        </form>
      </Modal>

      {/* --- ADD CUSTOMER MODAL --- */}
      <Modal
        isOpen={showCustomerModal}
        onClose={() => setShowCustomerModal(false)}
        title="Register New Customer"
        icon={<Users className="w-5 h-5 text-brand-500" />}
      >
        {formError && <Alert type="error" message={formError} className="mb-4" />}
        {successMsg && <Alert type="success" message={successMsg} className="mb-4" />}

        <form onSubmit={handleCreateCustomer} className="space-y-4">
          <Input
            label="Customer / Organization Name"
            type="text"
            value={cName}
            onChange={(e) => setCName(e.target.value)}
            placeholder="e.g. Modern Furnishings Co"
          />
          <Input
            label="Email Address"
            type="email"
            value={cEmail}
            onChange={(e) => setCEmail(e.target.value)}
            placeholder="e.g. contact@modernfurnishings.com"
          />
          <Input
            label="Phone Number"
            type="text"
            value={cPhone}
            onChange={(e) => setCPhone(e.target.value)}
            placeholder="e.g. 0987654321"
          />

          <Button type="submit" className="w-full mt-2" size="md">
            Register Customer
          </Button>
        </form>
      </Modal>

    </div>
  );
};

export default Sales;
