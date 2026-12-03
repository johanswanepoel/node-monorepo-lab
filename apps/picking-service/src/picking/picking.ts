export type PickingStatus = 'requested' | 'in_progress' | 'completed' | 'failed';

export interface PickingItem {
  sku: string;
  quantity: number;
}

export interface PickingRequest {
  id: string;
  orderId: string;
  items: PickingItem[];
  status: PickingStatus;
  correlationId: string;
  createdAt: string;
}

export interface PickingRepository {
  createForOrder(input: {
    orderId: string;
    items: PickingItem[];
    correlationId: string;
  }): Promise<PickingRequest>;
  findById(id: string): Promise<PickingRequest | undefined>;
  findByOrderId(orderId: string): Promise<PickingRequest | undefined>;
  list(): Promise<PickingRequest[]>;
}
