export interface Customer {
  id: number;
  name: string;
  email: string;
  phone: string;
}

export interface SalesOrderDetail {
  id: number;
  productId: number;
  productSKU: string;
  productName: string;
  quantity: number;
  unitPrice: number;
}

export interface SalesOrder {
  id: number;
  soNumber: string;
  customerId: number;
  customerName: string;
  status: string; // Draft, Approved, Shipped
  totalAmount: number;
  createdAt: string;
  warehouseId: number;
  warehouseName: string;
  details: SalesOrderDetail[];
}
