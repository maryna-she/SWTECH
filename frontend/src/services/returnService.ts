import { BACKEND_API } from './apiClient';

export type ReturnStatus = 'REQUESTED' | 'PENDING' | 'COMPLETED';

export interface ReturnRequest {
  id: number;
  shopOrder: { id: number };
  orderItem: { id: number };
  returnReason: string;
  returnStatus: ReturnStatus;
}

// The backend exposes a flat /returns collection (no "my returns" filter),
// so callers filter the result down to their own order items themselves.
export const getReturns = (): Promise<ReturnRequest[]> =>
  BACKEND_API.get<ReturnRequest[]>('/returns').then((res) => res.data);

export const requestReturn = (
  orderId: number,
  orderItemId: number,
  returnReason: string,
): Promise<ReturnRequest> =>
  BACKEND_API.post<ReturnRequest>('/returns', {
    shopOrder: { id: orderId },
    orderItem: { id: orderItemId },
    returnReason,
    returnStatus: 'REQUESTED',
  }).then((res) => res.data);
