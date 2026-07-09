import { API } from './apiClient';

/**
 * A product review as used across the UI. Mirrors the backend model but renames
 * `comment` → `text` and `createdAt` → `date` to match the existing components.
 */
export interface Review {
  id: string;
  productId: string;
  userId?: string;
  author: string;
  authorAvatar?: string | null;
  rating: number;
  title?: string;
  text: string;
  photos?: string[];
  date: string;
}

interface BackendReview {
  id: string;
  productId: string;
  userId: string;
  authorName: string | null;
  authorAvatar: string | null;
  rating: number;
  title: string | null;
  comment: string;
  photos: string[] | null;
  createdAt: string;
}

const toReview = (b: BackendReview): Review => ({
  id: b.id,
  productId: b.productId,
  userId: b.userId,
  author: b.authorName ?? 'Roamly customer',
  authorAvatar: b.authorAvatar ?? null,
  rating: b.rating,
  title: b.title ?? undefined,
  text: b.comment,
  photos: b.photos && b.photos.length > 0 ? b.photos : undefined,
  date: b.createdAt,
});

// Public endpoint — works for guests too. A high page size fetches every review
// so the component can paginate/sort them client-side as before.
export const getProductReviews = (productId: string): Promise<Review[]> =>
  API.get<BackendReview[]>(`/reviews/product/${productId}`, { params: { pageSize: 100 } })
    .then((res) => res.data.map(toReview));

export interface NewReviewInput {
  userId: string;
  productId: string;
  authorName: string;
  rating: number;
  title?: string;
  text: string;
  photos?: string[];
}

// Requires authentication; the backend allows one review per user per product.
export const createReview = (input: NewReviewInput): Promise<Review> =>
  API.post<BackendReview>('/reviews', {
    userId: input.userId,
    productId: input.productId,
    authorName: input.authorName,
    rating: input.rating,
    title: input.title ?? null,
    comment: input.text,
    photos: input.photos ?? [],
  }).then((res) => toReview(res.data));

export interface UpdateReviewInput {
  rating: number;
  title?: string;
  text: string;
  photos?: string[];
}

export const updateReview = (id: string, input: UpdateReviewInput): Promise<Review> =>
  API.put<BackendReview>(`/reviews/${id}`, {
    rating: input.rating,
    title: input.title ?? null,
    comment: input.text,
    photos: input.photos ?? [],
  }).then((res) => toReview(res.data));

export const deleteReview = (id: string): Promise<void> =>
  API.delete(`/reviews/${id}`).then(() => undefined);
