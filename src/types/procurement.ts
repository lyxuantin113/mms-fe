export interface Supplier {
  id: number;
  name: string;
  contactCode: string;
}

export interface PurchaseOrderDetail {
  id: number;
  productId: number;
  productSKU: string;
  productName: string;
  orderedQty: number;
  unitPrice: number;
}

export interface PurchaseOrder {
  id: number;
  poNumber: string;
  supplierId: number;
  supplierName: string;
  status: string; // Draft, Approved, Received
  totalAmount: number;
  createdAt: string;
  details: PurchaseOrderDetail[];
}
