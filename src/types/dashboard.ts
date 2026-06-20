export interface TopProduct {
  productId: number;
  sku: string;
  productName: string;
  totalQuantity: number;
}

export interface MaterialConsumption {
  productId: number;
  sku: string;
  productName: string;
  totalQuantity: number;
}

export interface WorkOrderEfficiency {
  totalOrders: number;
  completedOrders: number;
  efficiencyRate: number;
  avgDurationMinutes: number;
}

export interface DashboardData {
  totalRevenue: number;
  topProducts: TopProduct[];
  materialConsumption: MaterialConsumption[];
  workOrderEfficiency: WorkOrderEfficiency;
}
