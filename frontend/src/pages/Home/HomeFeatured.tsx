import type { Language } from '../../context/useLanguage';
import type { HomeText } from './home.en';
import type { Product } from '../Products/products';
import { findCatalogProduct } from '../Products/products';
import { productsEn } from '../Products/products.en';
import { productsDe } from '../Products/products.de';
import ProductCard from '../Products/ProductCard';

interface HomeFeaturedProps {
  language: Language;
  homeText: HomeText;
  products: Product[];
}

const featuredIds = ['trailhead-pack-38', 'ultralight-tent-2p', 'funshape-62'];

const HomeFeatured = ({ language, homeText, products }: HomeFeaturedProps) => {
  const text = language === 'de' ? productsDe : productsEn;
  const featured = featuredIds
    .map((id) => findCatalogProduct(products, id))
    .filter((product): product is Product => Boolean(product));

  return (
    <section className="home-featured" aria-labelledby="home-featured-title">
      <div className="home-featured__header home-section-heading">
        <p>{homeText.featuredKicker}</p>
        <h2 id="home-featured-title">{homeText.featuredTitle}</h2>
      </div>

      <div className="products-grid">
        {featured.map((product) => (
          <ProductCard key={product.id} text={text} language={language} product={product} />
        ))}
      </div>
    </section>
  );
};

export default HomeFeatured;
