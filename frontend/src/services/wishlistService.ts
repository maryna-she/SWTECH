import type { WishlistItem } from '../context/wishlistContextCore';
import { BACKEND_API } from './apiClient';

interface BackendWishlistItem {
  id: string;
  userId: string;
  productId: string;
}

const toItems = (data: BackendWishlistItem[]): WishlistItem[] =>
  data.map((item) => ({ productId: item.productId }));

export const getWishlist = (userId: string): Promise<WishlistItem[]> =>
  BACKEND_API.get<BackendWishlistItem[]>(`/users/${userId}/wishlist`).then((res) => toItems(res.data));

export const addWishlistItem = (userId: string, productId: string): Promise<void> =>
  BACKEND_API.post(`/users/${userId}/wishlist`, null, { params: { productId } }).then(() => undefined);

export const removeWishlistItem = (userId: string, productId: string): Promise<void> =>
  BACKEND_API.delete(`/users/${userId}/wishlist/items/${productId}`).then(() => undefined);
