import type { CheckoutText } from './checkout.en';

export const checkoutDe: CheckoutText = {
  kicker: 'Kasse',
  title: 'Bestellung abschließen',
  intro: 'Gib deine Liefer- und Zahlungsdaten ein, um die Bestellung aufzugeben.',

  contactTitle: 'Kontakt',
  emailLabel: 'E-Mail',
  emailPlaceholder: 'name@beispiel.de',

  shippingTitle: 'Lieferadresse',
  fullNameLabel: 'Vollständiger Name',
  fullNamePlaceholder: 'Erika Mustermann',
  addressLabel: 'Straße und Hausnummer',
  addressPlaceholder: 'Trailhead Str. 12',
  cityLabel: 'Stadt',
  cityPlaceholder: 'Bremen',
  zipLabel: 'Postleitzahl',
  zipPlaceholder: '28195',
  countryLabel: 'Land',
  countryPlaceholder: 'Deutschland',

  paymentTitle: 'Zahlung',
  paymentCard: 'Kreditkarte',
  paymentPaypal: 'PayPal',
  paymentInvoice: 'Rechnung',
  cardNumberLabel: 'Kartennummer',
  cardNumberPlaceholder: '1234 5678 9012 3456',
  cardExpiryLabel: 'Gültig bis',
  cardExpiryPlaceholder: 'MM/JJ',
  cardCvcLabel: 'CVC',
  cardCvcPlaceholder: '123',

  summaryTitle: 'Bestellübersicht',
  each: 'pro Stück',
  subtotal: 'Zwischensumme',
  shipping: 'Versand',
  freeShipping: 'Kostenlos',
  total: 'Gesamt',
  placeOrder: 'Bestellung aufgeben',
  secure: 'Sicherer Checkout · 30 Tage Rückgabe',
  formError: 'Bitte fülle alle Pflichtfelder aus.',

  emptyTitle: 'Dein Warenkorb ist leer',
  emptyText: 'Füge Ausrüstung hinzu, bevor du zur Kasse gehst.',
  backToShop: 'Zurück zu Produkten',

  confirmedTitle: 'Bestellung bestätigt',
  confirmedText: (email) => `Vielen Dank! Eine Bestätigung wurde an ${email} gesendet.`,
  orderNumber: 'Bestellnummer',
  confirmedTotal: 'Bezahlter Betrag',
  continueShopping: 'Weiter einkaufen',
};
