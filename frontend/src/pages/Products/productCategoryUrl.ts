import type { ProductCategory } from './products';

const productCategories: ProductCategory[] = ['hiking', 'camping', 'surfing', 'clothing', 'footwear'];

export const readCategoryFromUrl = (value: string | null): ProductCategory | 'all' =>
  productCategories.includes(value as ProductCategory)
    ? (value as ProductCategory)
    : 'all';
