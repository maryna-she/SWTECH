export interface CheckoutText {
  kicker: string;
  title: string;
  intro: string;

  contactTitle: string;
  emailLabel: string;
  emailPlaceholder: string;

  shippingTitle: string;
  fullNameLabel: string;
  fullNamePlaceholder: string;
  addressLabel: string;
  addressPlaceholder: string;
  cityLabel: string;
  cityPlaceholder: string;
  zipLabel: string;
  zipPlaceholder: string;
  countryLabel: string;
  countryPlaceholder: string;

  paymentTitle: string;
  paymentCard: string;
  paymentPaypal: string;
  paymentInvoice: string;
  cardNumberLabel: string;
  cardNumberPlaceholder: string;
  cardExpiryLabel: string;
  cardExpiryPlaceholder: string;
  cardCvcLabel: string;
  cardCvcPlaceholder: string;

  summaryTitle: string;
  each: string;
  subtotal: string;
  shipping: string;
  freeShipping: string;
  total: string;
  placeOrder: string;
  placingOrder: string;
  secure: string;
  formError: string;
  submitError: string;

  loginRequiredTitle: string;
  loginRequiredText: string;
  goToLogin: string;

  emptyTitle: string;
  emptyText: string;
  backToShop: string;

  confirmedTitle: string;
  confirmedText: (email: string) => string;
  orderNumber: string;
  confirmedTotal: string;
  continueShopping: string;
}

export const checkoutEn: CheckoutText = {
  kicker: 'Checkout',
  title: 'Complete your order',
  intro: 'Enter your shipping and payment details to place the order.',

  contactTitle: 'Contact',
  emailLabel: 'Email',
  emailPlaceholder: 'name@example.com',

  shippingTitle: 'Shipping address',
  fullNameLabel: 'Full name',
  fullNamePlaceholder: 'Jane Doe',
  addressLabel: 'Street and number',
  addressPlaceholder: 'Trailhead Str. 12',
  cityLabel: 'City',
  cityPlaceholder: 'Bremen',
  zipLabel: 'Postal code',
  zipPlaceholder: '28195',
  countryLabel: 'Country',
  countryPlaceholder: 'Germany',

  paymentTitle: 'Payment',
  paymentCard: 'Credit card',
  paymentPaypal: 'PayPal',
  paymentInvoice: 'Invoice',
  cardNumberLabel: 'Card number',
  cardNumberPlaceholder: '1234 5678 9012 3456',
  cardExpiryLabel: 'Expiry',
  cardExpiryPlaceholder: 'MM/YY',
  cardCvcLabel: 'CVC',
  cardCvcPlaceholder: '123',

  summaryTitle: 'Order summary',
  each: 'each',
  subtotal: 'Subtotal',
  shipping: 'Shipping',
  freeShipping: 'Free',
  total: 'Total',
  placeOrder: 'Place order',
  placingOrder: 'Placing order…',
  secure: 'Secure checkout · 30-day returns',
  formError: 'Please fill in all required fields.',
  submitError: 'We could not place your order. Please try again.',

  loginRequiredTitle: 'Please sign in',
  loginRequiredText: 'You need to be signed in to place an order.',
  goToLogin: 'Go to login',

  emptyTitle: 'Your cart is empty',
  emptyText: 'Add some gear before heading to checkout.',
  backToShop: 'Back to products',

  confirmedTitle: 'Order confirmed',
  confirmedText: (email) => `Thank you! A confirmation has been sent to ${email}.`,
  orderNumber: 'Order number',
  confirmedTotal: 'Total paid',
  continueShopping: 'Continue shopping',
};
