import React from 'react';
import { useAuth } from '../context/AuthContext';
import useInventory from '../hooks/useInventory';
import { Boxes, Package, Home, ListTodo, Plus, Search } from 'lucide-react';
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

export const Inventory: React.FC = () => {
  const { user } = useAuth();
  const {
    activeTab,
    loading,
    search,
    setSearch,
    changeTab,
    
    products,
    warehouses,
    stocks,
    transactions,

    showProductModal,
    setShowProductModal,
    showWarehouseModal,
    setShowWarehouseModal,

    sku, setSku,
    name, setName,
    type, setType,
    unit, setUnit,
    wName, setWName,
    wLocation, setWLocation,
    formError,
    successMsg,

    handleCreateProduct,
    handleCreateWarehouse
  } = useInventory();

  const isManager = user?.role === 'Admin' || user?.role === 'InventoryManager';

  const tabItems: TabItem<'products' | 'warehouses' | 'stocks' | 'transactions'>[] = [
    { id: 'stocks', label: 'Stock Levels', icon: <Home className="w-4 h-4" /> },
    { id: 'products', label: 'SKU Catalog', icon: <Package className="w-4 h-4" /> },
    { id: 'warehouses', label: 'Warehouses', icon: <Home className="w-4 h-4" /> },
    { id: 'transactions', label: 'Transaction Ledger', icon: <ListTodo className="w-4 h-4" /> }
  ];

  return (
    <div className="flex-1 p-6 bg-dark-950 space-y-6 overflow-y-auto max-h-[calc(100vh-64px)]">
      
      {/* Page Header */}
      <PageHeader
        title="Inventory Control"
        subtitle="View SKU records, warehouses, real-time stock and ledger logs"
        icon={<Boxes className="w-7 h-7 text-brand-500" />}
        actions={
          isManager ? (
            <>
              <Button
                variant="primary"
                onClick={() => setShowProductModal(true)}
                icon={<Plus className="w-4 h-4" />}
              >
                Add Product
              </Button>
              <Button
                variant="secondary"
                onClick={() => setShowWarehouseModal(true)}
                icon={<Plus className="w-4 h-4" />}
              >
                Add Warehouse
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

      {/* Search Bar */}
      <div className="relative w-full max-w-md">
        <Input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder={`Search ${activeTab}...`}
          icon={<Search className="w-4 h-4 text-dark-500" />}
        />
      </div>

      {/* Main Content Area */}
      {loading ? (
        <Spinner size="md" />
      ) : (
        <div className="bg-dark-900 border border-dark-800 rounded-2xl overflow-hidden">
          
          {/* 1. STOCKS TAB */}
          {activeTab === 'stocks' && (
            <Table>
              <Table.Header>
                <Table.Row>
                  <Table.Cell isHeader>SKU</Table.Cell>
                  <Table.Cell isHeader>Product Name</Table.Cell>
                  <Table.Cell isHeader>Type</Table.Cell>
                  <Table.Cell isHeader>Warehouse</Table.Cell>
                  <Table.Cell isHeader className="text-right">In-Stock Quantity</Table.Cell>
                </Table.Row>
              </Table.Header>
              <Table.Body>
                {stocks.map(stk => (
                  <Table.Row key={stk.id}>
                    <Table.Cell className="font-mono font-bold text-brand-500">{stk.productSKU}</Table.Cell>
                    <Table.Cell className="font-medium text-white">{stk.productName}</Table.Cell>
                    <Table.Cell>
                      <span className={`px-2 py-0.5 text-[10px] font-bold rounded-full ${
                        stk.productType === 'FinishedGoods'
                          ? 'bg-purple-950 text-purple-400 border border-purple-800/30'
                          : 'bg-blue-950 text-blue-400 border border-blue-800/30'
                      }`}>
                        {stk.productType === 'FinishedGoods' ? 'Finished Good' : 'Raw Material'}
                      </span>
                    </Table.Cell>
                    <Table.Cell className="text-dark-300">{stk.warehouseName}</Table.Cell>
                    <Table.Cell className="text-right font-bold text-white text-base">{stk.quantity.toLocaleString()}</Table.Cell>
                  </Table.Row>
                ))}
                {stocks.length === 0 && (
                  <Table.Row>
                    <Table.Cell colSpan={5} className="p-8 text-center text-dark-500">
                      No stock balances found. Add purchases or complete work orders.
                    </Table.Cell>
                  </Table.Row>
                )}
              </Table.Body>
            </Table>
          )}

          {/* 2. PRODUCTS TAB */}
          {activeTab === 'products' && (
            <Table>
              <Table.Header>
                <Table.Row>
                  <Table.Cell isHeader>SKU</Table.Cell>
                  <Table.Cell isHeader>Name</Table.Cell>
                  <Table.Cell isHeader>Type</Table.Cell>
                  <Table.Cell isHeader>Unit</Table.Cell>
                </Table.Row>
              </Table.Header>
              <Table.Body>
                {products.map(prod => (
                  <Table.Row key={prod.id}>
                    <Table.Cell className="font-mono font-bold text-brand-500">{prod.sku}</Table.Cell>
                    <Table.Cell className="font-semibold text-white">{prod.name}</Table.Cell>
                    <Table.Cell>
                      <span className={`px-2 py-0.5 text-[10px] font-bold rounded-full ${
                        prod.type === 1
                          ? 'bg-purple-950 text-purple-400 border border-purple-800/30'
                          : 'bg-blue-950 text-blue-400 border border-blue-800/30'
                      }`}>
                        {prod.type === 1 ? 'Finished Good' : 'Raw Material'}
                      </span>
                    </Table.Cell>
                    <Table.Cell className="text-dark-400">{prod.unit}</Table.Cell>
                  </Table.Row>
                ))}
              </Table.Body>
            </Table>
          )}

          {/* 3. WAREHOUSES TAB */}
          {activeTab === 'warehouses' && (
            <Table>
              <Table.Header>
                <Table.Row>
                  <Table.Cell isHeader>Warehouse Name</Table.Cell>
                  <Table.Cell isHeader>Location</Table.Cell>
                </Table.Row>
              </Table.Header>
              <Table.Body>
                {warehouses.map(wh => (
                  <Table.Row key={wh.id}>
                    <Table.Cell className="font-semibold text-white">{wh.name}</Table.Cell>
                    <Table.Cell className="text-dark-300">{wh.location}</Table.Cell>
                  </Table.Row>
                ))}
              </Table.Body>
            </Table>
          )}

          {/* 4. TRANSACTIONS TAB */}
          {activeTab === 'transactions' && (
            <Table>
              <Table.Header>
                <Table.Row>
                  <Table.Cell isHeader>Timestamp</Table.Cell>
                  <Table.Cell isHeader>SKU / Product</Table.Cell>
                  <Table.Cell isHeader>Warehouse</Table.Cell>
                  <Table.Cell isHeader>Type</Table.Cell>
                  <Table.Cell isHeader className="text-right">Quantity</Table.Cell>
                  <Table.Cell isHeader className="text-center">Reference</Table.Cell>
                </Table.Row>
              </Table.Header>
              <Table.Body>
                {transactions.map(tx => {
                  const isIncoming = tx.type === 'In_Purchase' || tx.type === 'In_Production';
                  return (
                    <Table.Row key={tx.id}>
                      <Table.Cell className="text-xs text-dark-400">{new Date(tx.createdAt).toLocaleString()}</Table.Cell>
                      <Table.Cell>
                        <div className="font-mono font-bold text-brand-500 text-xs">{tx.productSKU}</div>
                        <div className="text-xs text-white truncate max-w-[150px]">{tx.productName}</div>
                      </Table.Cell>
                      <Table.Cell className="text-xs text-dark-300">{tx.warehouseName}</Table.Cell>
                      <Table.Cell>
                        <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                          isIncoming 
                            ? 'bg-green-950 text-green-400 border border-green-800/20' 
                            : 'bg-red-950 text-red-400 border border-red-800/20'
                        }`}>
                          {tx.type}
                        </span>
                      </Table.Cell>
                      <Table.Cell className={`text-right font-bold ${isIncoming ? 'text-green-500' : 'text-red-400'}`}>
                        {isIncoming ? '+' : '-'}{tx.quantity.toLocaleString()}
                      </Table.Cell>
                      <Table.Cell className="text-center">
                        <span className="bg-dark-850 px-2 py-1 rounded-md border border-dark-750 text-xs font-mono font-semibold text-dark-300">
                          {tx.referenceId}
                        </span>
                      </Table.Cell>
                    </Table.Row>
                  );
                })}
              </Table.Body>
            </Table>
          )}

        </div>
      )}

      {/* --- ADD PRODUCT MODAL --- */}
      <Modal
        isOpen={showProductModal}
        onClose={() => setShowProductModal(false)}
        title="Register New SKU"
        icon={<Package className="w-5 h-5 text-brand-500" />}
      >
        {formError && <Alert type="error" message={formError} className="mb-4" />}
        {successMsg && <Alert type="success" message={successMsg} className="mb-4" />}

        <form onSubmit={handleCreateProduct} className="space-y-4">
          <Input
            label="SKU"
            type="text"
            value={sku}
            onChange={(e) => setSku(e.target.value)}
            placeholder="e.g. RM-WOOD-OAK"
          />
          <Input
            label="Product Name"
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Oak Wood Board 2x4"
          />
          <Select
            label="Product Type"
            value={type}
            onChange={(e) => setType(e.target.value)}
            options={[
              { value: '0', label: 'Raw Material' },
              { value: '1', label: 'Finished Good' }
            ]}
          />
          <Input
            label="Unit of Measure"
            type="text"
            value={unit}
            onChange={(e) => setUnit(e.target.value)}
            placeholder="e.g. m3, pcs, box"
          />

          <Button type="submit" className="w-full mt-2" size="md">
            Register SKU
          </Button>
        </form>
      </Modal>

      {/* --- ADD WAREHOUSE MODAL --- */}
      <Modal
        isOpen={showWarehouseModal}
        onClose={() => setShowWarehouseModal(false)}
        title="Register New Warehouse"
        icon={<Home className="w-5 h-5 text-brand-500" />}
      >
        {formError && <Alert type="error" message={formError} className="mb-4" />}
        {successMsg && <Alert type="success" message={successMsg} className="mb-4" />}

        <form onSubmit={handleCreateWarehouse} className="space-y-4">
          <Input
            label="Warehouse Name"
            type="text"
            value={wName}
            onChange={(e) => setWName(e.target.value)}
            placeholder="e.g. Raw Material Storage A"
          />
          <Input
            label="Location Details"
            type="text"
            value={wLocation}
            onChange={(e) => setWLocation(e.target.value)}
            placeholder="e.g. Building C, Industrial Zone 4"
          />

          <Button type="submit" className="w-full mt-2" size="md">
            Register Warehouse
          </Button>
        </form>
      </Modal>

    </div>
  );
};

export default Inventory;
