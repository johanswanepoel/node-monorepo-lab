export type OrderStatus = 'pending' | 'picking' | 'completed' | 'cancelled';

export interface OrderItem {
  sku: string;
  quantity: number;
}

export interface Order {
  id: string;
  customerId: string;
  items: OrderItem[];
  status: OrderStatus;
  createdAt: string;
}

export interface CreateOrderInput {
  customerId: string;
  items: OrderItem[];
}

export interface OrderRepository {
  create(input: CreateOrderInput): Promise<Order>;
  findById(id: string): Promise<Order | undefined>;
  list(): Promise<Order[]>;
}
