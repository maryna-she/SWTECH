export interface CartText {
  kicker: string;
  title: string;
  intro: string;
  emptyTitle: string;
  emptyText: string;
  backToProducts: string;
  quantityLabel: string;
  decrease: string;
  increase: string;
  each: string;
  remove: string;
  itemCount: (count: number) => string;
  summaryTitle: string;
  subtotal: string;
  shipping: string;
  freeShipping: string;
  total: string;
  freeShippingHint: (amount: string) => string;
  freeShippingReached: string;
  checkout: string;
  secure: string;
  clear: string;
}

export const cartEn: CartText = {
  kicker: 'Cart',
  title: 'Your trip kit',
  intro: 'Review quantities before checkout.',
  emptyTitle: 'Your cart is empty',
  emptyText: 'Add gear from the shop to prepare your next route.',
  backToProducts: 'Back to products',
  quantityLabel: 'Quantity',
  decrease: 'Decrease quantity',
  increase: 'Increase quantity',
  each: 'each',
  remove: 'Remove',
  itemCount: (count) => `${count} ${count === 1 ? 'item' : 'items'}`,
  summaryTitle: 'Order summary',
  subtotal: 'Subtotal',
  shipping: 'Shipping',
  freeShipping: 'Free',
  total: 'Total',
  freeShippingHint: (amount) => `Add ${amount} more for free shipping.`,
  freeShippingReached: 'You’ve unlocked free shipping.',
  checkout: 'Continue to checkout',
  secure: 'Secure checkout · 30-day returns',
  clear: 'Clear cart',
};
