import { API } from './apiClient';

export interface OrderItem {
  id: string;
  productId: string;
  productName: string | null;
  quantity: number;
  unitPrice: number;
  subTotal: number;
}

export interface Order {
  id: string;
  createdAt: string;
  status: string;
  totalPrice: number;
  items: OrderItem[];
}

export const getMyOrders = (): Promise<Order[]> =>
  API.get('/orders/me').then((res) => res.data as Order[]);

export interface CreateOrderItem {
  productId: string;
  quantity: number;
}

// Places a real order in the backend. The customer email must belong to a
// registered user, so the caller passes the authenticated user's email.
export const createOrder = (
  customerEmail: string,
  items: CreateOrderItem[],
): Promise<Order> =>
  API.post('/orders', { customerEmail, items }).then((res) => res.data as Order);
