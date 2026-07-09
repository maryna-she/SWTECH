import type { CartItem } from '../../context/cartContextCore';
import type { Product } from '../Products/products';

export interface CartLine {
  product: Product;
  quantity: number;
  lineTotal: number;
}

export const SHIPPING_PRICE = 8;
export const FREE_SHIPPING_THRESHOLD = 150;

export interface CartSummary {
  subtotal: number;
  shipping: number;
  total: number;
  freeShipping: boolean;
  totalCount: number;
}

export const computeCartSummary = (lines: CartLine[]): CartSummary => {
  const subtotal = lines.reduce((sum, line) => sum + line.lineTotal, 0);
  const totalCount = lines.reduce((sum, line) => sum + line.quantity, 0);
  const freeShipping = subtotal >= FREE_SHIPPING_THRESHOLD;
  const shipping = subtotal > 0 && !freeShipping ? SHIPPING_PRICE : 0;
  const total = subtotal + shipping;
  return { subtotal, shipping, total, freeShipping, totalCount };
};

export const parseEuroPrice = (price: string) => Number(price.replace(/[^\d.]/g, ''));

export const formatEuro = (value: number) =>
  new Intl.NumberFormat('de-DE', {
    style: 'currency',
    currency: 'EUR',
    maximumFractionDigits: 0,
  }).format(value);

export const createCartLines = (items: CartItem[], products: Product[]): CartLine[] =>
  items
    .map((item) => {
      const product = products.find((candidate) => candidate.id === item.productId);
      if (!product) {
        return null;
      }

      return {
        product,
        quantity: item.quantity,
        lineTotal: parseEuroPrice(product.price) * item.quantity,
      };
    })
    .filter((line): line is CartLine => line !== null);
