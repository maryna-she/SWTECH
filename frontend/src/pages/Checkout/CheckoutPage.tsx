import { useState } from 'react';
import type { FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { useCart } from '../../context/useCart';
import { useAuth } from '../../context/useAuth';
import useLanguage from '../../context/useLanguage';
import HomeHeader from '../Home/HomeHeader';
import { homeDe } from '../Home/home.de';
import { homeEn } from '../Home/home.en';
import ProductVisual from '../Products/ProductVisual';
import { useProductCatalog } from '../Products/useProductCatalog';
import {
  createCartLines,
  computeCartSummary,
  formatEuro,
  parseEuroPrice,
} from '../Cart/cartTotals';
import { createOrder } from '../../services/orderService';
import { checkoutDe } from './checkout.de';
import { checkoutEn } from './checkout.en';
import './CheckoutPage.css';

type PaymentMethod = 'card' | 'paypal' | 'invoice';

interface PlacedOrder {
  id: string;
  email: string;
  total: number;
}

const CheckoutPage = () => {
  const { language, changeLanguage } = useLanguage();
  const { items, clearCart } = useCart();
  const { user, isAuthenticated } = useAuth();
  const { products } = useProductCatalog();

  const headerText = language === 'de' ? homeDe : homeEn;
  const text = language === 'de' ? checkoutDe : checkoutEn;

  const [email, setEmail] = useState(user?.email ?? '');
  const [fullName, setFullName] = useState(user?.name ?? '');
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('');
  const [zip, setZip] = useState('');
  const [country, setCountry] = useState('');
  const [payment, setPayment] = useState<PaymentMethod>('card');
  const [cardNumber, setCardNumber] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvc, setCardCvc] = useState('');
  const [showErrors, setShowErrors] = useState(false);
  const [placed, setPlaced] = useState<PlacedOrder | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState(false);

  const lines = createCartLines(items, products);
  const { subtotal, shipping, total } = computeCartSummary(lines);

  const missing = (value: string) => showErrors && !value.trim();

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();

    if (!user?.email) {
      return;
    }

    const requiredValues = [email, fullName, address, city, zip, country];
    if (payment === 'card') {
      requiredValues.push(cardNumber, cardExpiry, cardCvc);
    }

    if (requiredValues.some((value) => !value.trim())) {
      setShowErrors(true);
      return;
    }

    setSubmitError(false);
    setSubmitting(true);
    try {
      const order = await createOrder(
        user.email,
        items.map((item) => ({ productId: item.productId, quantity: item.quantity })),
      );
      setPlaced({ id: String(order.id), email: user.email, total: order.totalPrice });
      clearCart();
      window.scrollTo({ top: 0, left: 0 });
    } catch {
      setSubmitError(true);
    } finally {
      setSubmitting(false);
    }
  };

  // ── Confirmation ──────────────────────────
  if (placed) {
    return (
      <main className="home-shell checkout-shell">
        <HomeHeader text={headerText} language={language} onLanguageChange={changeLanguage} />
        <section className="checkout-page">
          <div className="checkout-confirmed">
            <div className="checkout-confirmed__icon" aria-hidden="true">
              <svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                <path d="M20 6 9 17l-5-5" />
              </svg>
            </div>
            <h1>{text.confirmedTitle}</h1>
            <p className="checkout-confirmed__text">{text.confirmedText(placed.email)}</p>
            <dl className="checkout-confirmed__meta">
              <div>
                <dt>{text.orderNumber}</dt>
                <dd>{placed.id}</dd>
              </div>
              <div>
                <dt>{text.confirmedTotal}</dt>
                <dd>{formatEuro(placed.total)}</dd>
              </div>
            </dl>
            <Link to="/products" className="checkout-confirmed__cta">
              {text.continueShopping}
            </Link>
          </div>
        </section>
      </main>
    );
  }

  // ── Login required ────────────────────────
  if (!isAuthenticated) {
    return (
      <main className="home-shell checkout-shell">
        <HomeHeader text={headerText} language={language} onLanguageChange={changeLanguage} />
        <section className="checkout-page">
          <div className="checkout-empty">
            <h1>{text.loginRequiredTitle}</h1>
            <p>{text.loginRequiredText}</p>
            <Link to="/login" className="checkout-empty__cta">{text.goToLogin}</Link>
          </div>
        </section>
      </main>
    );
  }

  // ── Empty cart ────────────────────────────
  if (lines.length === 0) {
    return (
      <main className="home-shell checkout-shell">
        <HomeHeader text={headerText} language={language} onLanguageChange={changeLanguage} />
        <section className="checkout-page">
          <div className="checkout-empty">
            <h1>{text.emptyTitle}</h1>
            <p>{text.emptyText}</p>
            <Link to="/products" className="checkout-empty__cta">{text.backToShop}</Link>
          </div>
        </section>
      </main>
    );
  }

  // ── Checkout form ─────────────────────────
  return (
    <main className="home-shell checkout-shell">
      <HomeHeader text={headerText} language={language} onLanguageChange={changeLanguage} />

      <section className="checkout-page" aria-labelledby="checkout-title">
        <div className="checkout-page__header">
          <p className="home-kicker">{text.kicker}</p>
          <h1 id="checkout-title">{text.title}</h1>
          <p>{text.intro}</p>
        </div>

        <form className="checkout-layout" onSubmit={handleSubmit} noValidate>
          <div className="checkout-form">
            {/* Contact */}
            <fieldset className="checkout-fieldset">
              <legend>{text.contactTitle}</legend>
              <label className="checkout-field">
                <span>{text.emailLabel} *</span>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder={text.emailPlaceholder}
                  className={missing(email) ? 'is-invalid' : undefined}
                  autoComplete="email"
                />
              </label>
            </fieldset>

            {/* Shipping */}
            <fieldset className="checkout-fieldset">
              <legend>{text.shippingTitle}</legend>
              <label className="checkout-field">
                <span>{text.fullNameLabel} *</span>
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder={text.fullNamePlaceholder}
                  className={missing(fullName) ? 'is-invalid' : undefined}
                  autoComplete="name"
                />
              </label>
              <label className="checkout-field">
                <span>{text.addressLabel} *</span>
                <input
                  type="text"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder={text.addressPlaceholder}
                  className={missing(address) ? 'is-invalid' : undefined}
                  autoComplete="street-address"
                />
              </label>
              <div className="checkout-field-row">
                <label className="checkout-field">
                  <span>{text.zipLabel} *</span>
                  <input
                    type="text"
                    value={zip}
                    onChange={(e) => setZip(e.target.value)}
                    placeholder={text.zipPlaceholder}
                    className={missing(zip) ? 'is-invalid' : undefined}
                    autoComplete="postal-code"
                  />
                </label>
                <label className="checkout-field">
                  <span>{text.cityLabel} *</span>
                  <input
                    type="text"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder={text.cityPlaceholder}
                    className={missing(city) ? 'is-invalid' : undefined}
                    autoComplete="address-level2"
                  />
                </label>
              </div>
              <label className="checkout-field">
                <span>{text.countryLabel} *</span>
                <input
                  type="text"
                  value={country}
                  onChange={(e) => setCountry(e.target.value)}
                  placeholder={text.countryPlaceholder}
                  className={missing(country) ? 'is-invalid' : undefined}
                  autoComplete="country-name"
                />
              </label>
            </fieldset>

            {/* Payment */}
            <fieldset className="checkout-fieldset">
              <legend>{text.paymentTitle}</legend>
              <div className="checkout-pay-options" role="radiogroup" aria-label={text.paymentTitle}>
                {(['card', 'paypal', 'invoice'] as PaymentMethod[]).map((method) => {
                  const label =
                    method === 'card' ? text.paymentCard : method === 'paypal' ? text.paymentPaypal : text.paymentInvoice;
                  return (
                    <button
                      key={method}
                      type="button"
                      role="radio"
                      aria-checked={payment === method}
                      className={`checkout-pay-option${payment === method ? ' is-active' : ''}`}
                      onClick={() => setPayment(method)}
                    >
                      <span className="checkout-pay-option__dot" />
                      {label}
                    </button>
                  );
                })}
              </div>

              {payment === 'card' && (
                <div className="checkout-card-fields">
                  <label className="checkout-field">
                    <span>{text.cardNumberLabel} *</span>
                    <input
                      type="text"
                      inputMode="numeric"
                      value={cardNumber}
                      onChange={(e) => setCardNumber(e.target.value)}
                      placeholder={text.cardNumberPlaceholder}
                      className={missing(cardNumber) ? 'is-invalid' : undefined}
                      autoComplete="cc-number"
                    />
                  </label>
                  <div className="checkout-field-row">
                    <label className="checkout-field">
                      <span>{text.cardExpiryLabel} *</span>
                      <input
                        type="text"
                        value={cardExpiry}
                        onChange={(e) => setCardExpiry(e.target.value)}
                        placeholder={text.cardExpiryPlaceholder}
                        className={missing(cardExpiry) ? 'is-invalid' : undefined}
                        autoComplete="cc-exp"
                      />
                    </label>
                    <label className="checkout-field">
                      <span>{text.cardCvcLabel} *</span>
                      <input
                        type="text"
                        inputMode="numeric"
                        value={cardCvc}
                        onChange={(e) => setCardCvc(e.target.value)}
                        placeholder={text.cardCvcPlaceholder}
                        className={missing(cardCvc) ? 'is-invalid' : undefined}
                        autoComplete="cc-csc"
                      />
                    </label>
                  </div>
                </div>
              )}
            </fieldset>

            {showErrors && <p className="checkout-form-error" aria-live="polite">{text.formError}</p>}
          </div>

          {/* Summary */}
          <aside className="checkout-summary" aria-label={text.summaryTitle}>
            <h2 className="checkout-summary__title">{text.summaryTitle}</h2>

            <ul className="checkout-summary__items">
              {lines.map(({ product, quantity, lineTotal }) => (
                <li key={product.id} className="checkout-summary__item">
                  <span className="checkout-summary__thumb">
                    <span className="checkout-summary__qty">{quantity}</span>
                    <ProductVisual product={product} />
                  </span>
                  <span className="checkout-summary__info">
                    <span className="checkout-summary__name">{product.title[language]}</span>
                    <span className="checkout-summary__unit">
                      {formatEuro(parseEuroPrice(product.price))} {text.each}
                    </span>
                  </span>
                  <strong className="checkout-summary__line">{formatEuro(lineTotal)}</strong>
                </li>
              ))}
            </ul>

            <dl className="checkout-summary__totals">
              <div>
                <dt>{text.subtotal}</dt>
                <dd>{formatEuro(subtotal)}</dd>
              </div>
              <div>
                <dt>{text.shipping}</dt>
                <dd className={shipping === 0 ? 'checkout-summary__free' : undefined}>
                  {shipping === 0 ? text.freeShipping : formatEuro(shipping)}
                </dd>
              </div>
              <div className="checkout-summary__grand">
                <dt>{text.total}</dt>
                <dd>{formatEuro(total)}</dd>
              </div>
            </dl>

            <button type="submit" className="checkout-place-order" disabled={submitting}>
              {submitting ? text.placingOrder : text.placeOrder}
            </button>
            {submitError && (
              <p className="checkout-form-error" aria-live="polite">{text.submitError}</p>
            )}
            <p className="checkout-summary__secure">{text.secure}</p>
          </aside>
        </form>
      </section>
    </main>
  );
};

export default CheckoutPage;
