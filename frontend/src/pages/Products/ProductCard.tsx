import { Link } from 'react-router-dom';
import { useCart } from '../../context/useCart';
import { useWishlist } from '../../context/useWishlist';
import type { Language } from '../../context/useLanguage';
import type { Product } from './products';
import type { ProductText } from './products.en';
import ProductVisual from './ProductVisual';
import HeartIcon from '../../components/icons/HeartIcon';

interface ProductCardProps {
  text: ProductText;
  language: Language;
  product: Product;
}

const ProductCard = ({ text, language, product }: ProductCardProps) => {
  const { addItem } = useCart();
  const { toggleItem, isInWishlist } = useWishlist();
  const saved = isInWishlist(product.id);

  // Rating is the real average from reviews (computed by the backend and shipped
  // with the product list). Show "—" until the product has at least one review.
  const hasReviews = (product.reviewCount ?? 0) > 0;
  const avgRating = hasReviews ? product.rating : null;

  return (
    <article className="product-card">
      <button
        type="button"
        className={`product-card__wishlist-btn${saved ? ' is-saved' : ''}`}
        aria-label={saved ? text.savedToWishlist : text.saveToWishlist}
        onClick={() => toggleItem(product.id)}
      >
        <HeartIcon filled={saved} size={16} />
      </button>
      <Link to={`/products/${product.id}`} className="product-card__visual" tabIndex={-1} aria-hidden="true">
        <ProductVisual product={product} />
        <span className="product-card__cat-badge">
          {product.categories.map((c) => text.categories[c]).join(' · ')}
        </span>
        <span className="product-card__view-hint">{text.viewProduct} →</span>
      </Link>
      <div className="product-card__body">
        <div className="product-card__meta">
          <span className={`product-card__rating${!hasReviews ? ' product-card__rating--empty' : ''}`}>
            ★ {avgRating ?? '—'}
          </span>
        </div>
        <Link to={`/products/${product.id}`} className="product-card__name-link">
          <h2 className="product-card__title">{product.title[language]}</h2>
        </Link>
        <p className="product-card__desc">{product.shortText[language]}</p>
        <div className="product-card__footer">
          <strong className="product-card__price">{product.price}</strong>
          <button
            type="button"
            className="product-card__cart product-card__cart--icon"
            aria-label={text.addToCart}
            onClick={() => addItem(product.id)}
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" aria-hidden="true">
              <line x1="12" y1="5" x2="12" y2="19" />
              <line x1="5" y1="12" x2="19" y2="12" />
            </svg>
          </button>
        </div>
      </div>
    </article>
  );
};

export default ProductCard;
