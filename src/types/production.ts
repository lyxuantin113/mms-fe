export interface BOMDetail {
  rawProductId: number;
  rawProductSKU: string;
  rawProductName: string;
  requiredQtyPerUnit: number;
}

export interface BOM {
  finishedProductId: number;
  finishedProductSKU: string;
  finishedProductName: string;
  materials: BOMDetail[];
}

export interface WorkOrder {
  id: number;
  woNumber: string;
  finishedProductId: number;
  finishedProductSKU: string;
  finishedProductName: string;
  targetQty: number;
  status: string; // Draft, Confirmed, InProgress, Completed
  startDate: string | null;
  endDate: string | null;
  sourceWarehouseId: number;
  sourceWarehouseName: string;
  destinationWarehouseId: number;
  destinationWarehouseName: string;
}
