import { Link } from 'react-router-dom';
import { useCart } from '../../context/useCart';
import HomeHeader from '../Home/HomeHeader';
import { homeDe } from '../Home/home.de';
import { homeEn } from '../Home/home.en';
import useLanguage from '../../context/useLanguage';
import ProductVisual from '../Products/ProductVisual';
import { useProductCatalog } from '../Products/useProductCatalog';
import { cartDe } from './cart.de';
import { cartEn } from './cart.en';
import { createCartLines, formatEuro, parseEuroPrice } from './cartTotals';
import './CartPage.css';

const SHIPPING_PRICE = 8;
const FREE_SHIPPING_THRESHOLD = 150;

const TrashIcon = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M3 6h18M8 6V4a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1v2m2 0v14a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V6" />
    <line x1="10" y1="11" x2="10" y2="17" />
    <line x1="14" y1="11" x2="14" y2="17" />
  </svg>
);

const CartPage = () => {
  const { language, changeLanguage } = useLanguage();
  const { items, updateQuantity, removeItem } = useCart();
  const { products } = useProductCatalog();
  const headerText = language === 'de' ? homeDe : homeEn;
  const text = language === 'de' ? cartDe : cartEn;
  const lines = createCartLines(items, products);
  const subtotal = lines.reduce((sum, line) => sum + line.lineTotal, 0);
  const totalCount = lines.reduce((sum, line) => sum + line.quantity, 0);
  const freeShipping = subtotal >= FREE_SHIPPING_THRESHOLD;
  const shipping = subtotal > 0 && !freeShipping ? SHIPPING_PRICE : 0;
  const total = subtotal + shipping;
  const remainingForFree = Math.max(0, FREE_SHIPPING_THRESHOLD - subtotal);
  const progress = Math.min(100, Math.round((subtotal / FREE_SHIPPING_THRESHOLD) * 100));

  return (
    <main className="home-shell cart-shell">
      <HomeHeader
        text={headerText}
        language={language}
        onLanguageChange={changeLanguage}
      />

      <section className="cart-page" aria-labelledby="cart-title">
        <div className="cart-page__header">
          <h1 id="cart-title">{text.title}</h1>
          <p>{text.intro}</p>
        </div>

        {lines.length === 0 ? (
          <div className="cart-empty">
            <svg className="cart-empty__icon" width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <circle cx="9" cy="20" r="1.4" />
              <circle cx="18" cy="20" r="1.4" />
              <path d="M2.5 3.5h2.2l2.3 12.1a1.6 1.6 0 0 0 1.6 1.3h8.7a1.6 1.6 0 0 0 1.6-1.2l1.6-7.7H6.3" />
            </svg>
            <h2>{text.emptyTitle}</h2>
            <p>{text.emptyText}</p>
            <Link to="/products">{text.backToProducts}</Link>
          </div>
        ) : (
          <div className="cart-layout">
            <section className="cart-items" aria-label={text.title}>
              <div className="cart-items__head">
                <span className="cart-items__count">{text.itemCount(totalCount)}</span>
              </div>

              {lines.map(({ product, quantity, lineTotal }) => {
                const unitPrice = parseEuroPrice(product.price);

                return (
                  <article className="cart-item" key={product.id}>
                    <Link
                      to={`/products/${product.id}`}
                      className="cart-item__visual"
                      tabIndex={-1}
                      aria-hidden="true"
                    >
                      <ProductVisual product={product} />
                    </Link>

                    <div className="cart-item__info">
                      <Link to={`/products/${product.id}`} className="cart-item__name-link">
                        <p className="cart-item__name">{product.title[language]}</p>
                      </Link>
                      <span className="cart-item__desc">{product.shortText[language]}</span>
                      <span className="cart-item__unit">
                        {formatEuro(unitPrice)} {text.each}
                      </span>
                    </div>

                    <div className="cart-item__controls">
                      <div className="cart-stepper" role="group" aria-label={text.quantityLabel}>
                        <button
                          type="button"
                          className="cart-stepper__btn"
                          aria-label={text.decrease}
                          disabled={quantity <= 1}
                          onClick={() => updateQuantity(product.id, quantity - 1)}
                        >
                          −
                        </button>
                        <span className="cart-stepper__value" aria-live="polite">
                          {quantity}
                        </span>
                        <button
                          type="button"
                          className="cart-stepper__btn"
                          aria-label={text.increase}
                          onClick={() => updateQuantity(product.id, quantity + 1)}
                        >
                          +
                        </button>
                      </div>

                      <strong className="cart-item__total">{formatEuro(lineTotal)}</strong>

                      <button
                        type="button"
                        className="cart-item__remove"
                        onClick={() => removeItem(product.id)}
                      >
                        <TrashIcon />
                        {text.remove}
                      </button>
                    </div>
                  </article>
                );
              })}
            </section>

            <aside className="cart-summary" aria-label={text.summaryTitle}>
              <h2 className="cart-summary__title">{text.summaryTitle}</h2>

              <dl>
                <div>
                  <dt>{text.subtotal}</dt>
                  <dd>{formatEuro(subtotal)}</dd>
                </div>
                <div>
                  <dt>{text.shipping}</dt>
                  <dd className={shipping === 0 ? 'cart-summary__free' : undefined}>
                    {shipping === 0 ? text.freeShipping : formatEuro(shipping)}
                  </dd>
                </div>
                <div className="cart-summary__total">
                  <dt>{text.total}</dt>
                  <dd>{formatEuro(total)}</dd>
                </div>
              </dl>

              {freeShipping ? (
                <p className="cart-progress__done">{text.freeShippingReached}</p>
              ) : (
                <div className="cart-progress">
                  <div className="cart-progress__track">
                    <span className="cart-progress__fill" style={{ width: `${progress}%` }} />
                  </div>
                  <p>{text.freeShippingHint(formatEuro(remainingForFree))}</p>
                </div>
              )}

              <button type="button" className="cart-summary__checkout">
                {text.checkout}
              </button>
              <p className="cart-summary__secure">{text.secure}</p>
            </aside>
          </div>
        )}
      </section>
    </main>
  );
};

export default CartPage;
