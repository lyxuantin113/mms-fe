export interface Product {
  id: number;
  sku: string;
  name: string;
  type: number; // 0 = RawMaterial, 1 = FinishedGoods
  unit: string;
}

export interface Warehouse {
  id: number;
  name: string;
  location: string;
}

export interface Stock {
  id: number;
  productId: number;
  productSKU: string;
  productName: string;
  productType: string;
  warehouseId: number;
  warehouseName: string;
  quantity: number;
}

export interface Transaction {
  id: number;
  productId: number;
  productSKU: string;
  productName: string;
  warehouseId: number;
  warehouseName: string;
  quantity: number;
  type: string;
  referenceId: string;
  createdAt: string;
}
