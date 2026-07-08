import { API } from './apiClient';

export interface OrderItem {
  id: number;
  productName: string | null;
  quantity: number;
  unitPrice: number;
  subtotal: number;
}

export interface Order {
  id: number;
  createdAt: string;
  status: string;
  totalPrice: number;
  items: OrderItem[];
}

export const getMyOrders = (): Promise<Order[]> =>
  API.get('/orders').then((res) => res.data as Order[]);
