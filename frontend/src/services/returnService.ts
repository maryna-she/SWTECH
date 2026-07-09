import { API } from './apiClient';

export type ReturnStatus = 'REQUESTED' | 'PENDING' | 'COMPLETED';

export interface ReturnRequest {
  id: string;
  orderItemId: string;
  returnReason: string;
  returnStatus: ReturnStatus;
}

// The backend returns the caller's own returns (filtered by the JWT user).
export const getReturns = (): Promise<ReturnRequest[]> =>
  API.get<ReturnRequest[]>('/returns').then((res) => res.data);

// Backend expects the order item id and reason as query params (no body).
export const requestReturn = (
  orderItemId: string,
  returnReason: string,
): Promise<ReturnRequest> =>
  API.post<ReturnRequest>('/returns', null, {
    params: { orderItemId, returnReason },
  }).then((res) => res.data);
