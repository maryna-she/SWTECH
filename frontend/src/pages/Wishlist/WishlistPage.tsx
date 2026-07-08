import { Link } from 'react-router-dom';
import { useAuth } from '../../context/useAuth';
import { useWishlist } from '../../context/useWishlist';
import { useCart } from '../../context/useCart';
import useLanguage from '../../context/useLanguage';
import HomeHeader from '../Home/HomeHeader';
import { homeDe } from '../Home/home.de';
import { homeEn } from '../Home/home.en';
import ProductVisual from '../Products/ProductVisual';
import HeartIcon from '../../components/icons/HeartIcon';
import { useProductCatalog } from '../Products/useProductCatalog';
import { wishlistDe } from './wishlist.de';
import { wishlistEn } from './wishlist.en';
import './WishlistPage.css';

const WishlistPage = () => {
  const { isAuthenticated } = useAuth();
  const { language, changeLanguage } = useLanguage();
  const { items, removeItem } = useWishlist();
  const { addItem: addToCart } = useCart();
  const { products } = useProductCatalog();
  const headerText = language === 'de' ? homeDe : homeEn;
  const text = language === 'de' ? wishlistDe : wishlistEn;

  const savedProducts = items
    .map(({ productId }) => products.find((p) => p.id === productId))
    .filter(Boolean) as NonNullable<(typeof products)[number]>[];

  return (
    <main className="home-shell wishlist-shell">
      <HomeHeader
        text={headerText}
        language={language}
        onLanguageChange={changeLanguage}
      />

      <section className="wishlist-page" aria-labelledby="wishlist-title">
        <div className="wishlist-page__header">
          <h1 id="wishlist-title">{text.title}</h1>
          <p>{text.intro}</p>
        </div>

        {!isAuthenticated && (
          <div className="wishlist-banner" role="status">
            <div className="wishlist-banner__body">
              <strong>{text.bannerTitle}</strong>
              <p>{text.bannerText}</p>
            </div>
            <div className="wishlist-banner__actions">
              <Link to="/register" className="wishlist-banner__register">
                {text.bannerRegister}
              </Link>
              <span className="wishlist-banner__login-row">
                {text.bannerLoginPrefix}{' '}
                <Link to="/login" className="wishlist-banner__login">
                  {text.bannerLogin}
                </Link>
              </span>
            </div>
          </div>
        )}

        {savedProducts.length === 0 ? (
          <div className="wishlist-empty">
            <svg className="wishlist-empty__icon" width="40" height="40" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <path d="M12 21.593c-5.63-5.539-11-10.297-11-14.402 0-3.791 3.068-5.191 5.281-5.191 1.312 0 4.151.501 5.719 4.457 1.59-3.968 4.464-4.447 5.726-4.447 2.54 0 5.274 1.621 5.274 5.181 0 4.069-5.136 8.625-11 14.402z" />
            </svg>
            <h2>{text.emptyTitle}</h2>
            <p>{text.emptyText}</p>
            <Link to="/products">{text.backToProducts}</Link>
          </div>
        ) : (
          <>
            <div className="wishlist-toolbar">
              <span className="wishlist-count">{text.itemCount(savedProducts.length)}</span>
            </div>

            <ul className="wishlist-grid" aria-label={text.kicker}>
              {savedProducts.map((product) => (
                <li className="wishlist-card" key={product.id}>
                  <button
                    type="button"
                    className="wishlist-card__remove"
                    aria-label={text.remove}
                    onClick={() => removeItem(product.id)}
                  >
                    <HeartIcon filled size={16} />
                  </button>

                  <Link
                    to={`/products/${product.id}`}
                    className="wishlist-card__visual"
                    tabIndex={-1}
                    aria-hidden="true"
                  >
                    <ProductVisual product={product} />
                  </Link>

                  <div className="wishlist-card__body">
                    <Link to={`/products/${product.id}`} className="wishlist-card__name-link">
                      <p className="wishlist-card__title">{product.title[language]}</p>
                    </Link>
                    <p className="wishlist-card__desc">{product.shortText[language]}</p>
                    <div className="wishlist-card__footer">
                      <strong className="wishlist-card__price">{product.price}</strong>
                      <button
                        type="button"
                        className="wishlist-card__cart"
                        onClick={() => { addToCart(product.id); removeItem(product.id); }}
                      >
                        {text.addToCart}
                      </button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          </>
        )}
      </section>
    </main>
  );
};

export default WishlistPage;
