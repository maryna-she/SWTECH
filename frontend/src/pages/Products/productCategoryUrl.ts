import type { ProductCategory } from './products';

const productCategories: ProductCategory[] = ['hiking', 'camping', 'surfing', 'clothing', 'footwear'];

/**
 * Parses the comma-separated `category` query param into a list of valid
 * categories, preserving canonical order and dropping anything unknown.
 * An empty list means "all categories".
 */
export const readCategoriesFromUrl = (value: string | null): ProductCategory[] => {
  if (!value) return [];
  const parts = value.split(',');
  return productCategories.filter((cat) => parts.includes(cat));
};
