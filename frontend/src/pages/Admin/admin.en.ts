import type { ProductCategory } from '../Products/products';

export interface AdminText {
  kicker: string;
  title: string;
  intro: string;

  loading: string;
  loadError: string;
  empty: string;

  newProduct: string;
  editProduct: string;

  nameEnLabel: string;
  nameDeLabel: string;
  descriptionEnLabel: string;
  descriptionDeLabel: string;
  priceLabel: string;
  stockLabel: string;
  categoriesLabel: string;
  imagesLabel: string;
  imagesHint: string;
  specsEnLabel: string;
  specsDeLabel: string;
  specsHint: string;

  save: string;
  saving: string;
  cancel: string;
  create: string;
  edit: string;
  saveError: string;
  validationError: string;

  deleteLabel: string;
  confirmDelete: (name: string) => string;
  deleteError: string;
  deleteInUseError: string;

  colName: string;
  colPrice: string;
  colStock: string;
  colRating: string;
  colActions: string;
  updateStock: string;

  categoryNames: Record<ProductCategory, string>;
}

export const adminEn: AdminText = {
  kicker: 'Admin',
  title: 'Product management',
  intro: 'Create products with translations, categories, photos and specifications.',

  loading: 'Loading products…',
  loadError: 'Could not load products.',
  empty: 'No products yet. Create the first one.',

  newProduct: 'New product',
  editProduct: 'Edit product',

  nameEnLabel: 'Name (English)',
  nameDeLabel: 'Name (German)',
  descriptionEnLabel: 'Description (English)',
  descriptionDeLabel: 'Description (German)',
  priceLabel: 'Price (€)',
  stockLabel: 'Stock',
  categoriesLabel: 'Categories',
  imagesLabel: 'Photo URLs',
  imagesHint: 'One image URL per line.',
  specsEnLabel: 'Specifications (English)',
  specsDeLabel: 'Specifications (German)',
  specsHint: 'One entry per line.',

  save: 'Save',
  saving: 'Saving…',
  cancel: 'Cancel',
  create: 'Create',
  edit: 'Edit',
  saveError: 'Could not save. Please try again.',
  validationError: 'Please fill in an English name, a price greater than 0, and stock of 0 or more.',

  deleteLabel: 'Delete',
  confirmDelete: (name) => `Delete "${name}"? This cannot be undone.`,
  deleteError: 'Could not delete the product.',
  deleteInUseError: 'This product cannot be deleted because it is used in existing orders.',

  colName: 'Product',
  colPrice: 'Price',
  colStock: 'Stock',
  colRating: 'Rating',
  colActions: 'Actions',
  updateStock: 'Set',

  categoryNames: {
    hiking: 'Hiking',
    camping: 'Camping',
    surfing: 'Surfing',
    clothing: 'Clothing',
    footwear: 'Footwear',
  },
};
