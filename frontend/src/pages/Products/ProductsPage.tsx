import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import useLanguage from '../../context/useLanguage';
import HomeHeader from '../Home/HomeHeader';
import { homeDe } from '../Home/home.de';
import { homeEn } from '../Home/home.en';
import ProductCard from './ProductCard';
import ProductFilters, { type ViewMode } from './ProductFilters';
import ProductSidebar from './ProductSidebar';
import {
  filterProducts,
  PRICE_MAX,
  type ProductCategoryFilter,
  type ProductSort,
} from './productCatalogFilters';
import type { ProductCategory } from './products';
import { readCategoriesFromUrl } from './productCategoryUrl';
import { productsDe } from './products.de';
import { productsEn } from './products.en';
import { useProductCatalog } from './useProductCatalog';
import './ProductsPage.css';

const ProductsPage = () => {
  const { language, changeLanguage } = useLanguage();
  const [searchParams, setSearchParams] = useSearchParams();
  const selectedCategories = readCategoriesFromUrl(searchParams.get('category'));
  const query = searchParams.get('q') ?? '';
  const [sort, setSort] = useState<ProductSort>('featured');
  const [priceMax, setPriceMax] = useState(PRICE_MAX);
  const [viewMode, setViewMode] = useState<ViewMode>('grid');

  const { products, isLoading } = useProductCatalog();
  const headerText = language === 'de' ? homeDe : homeEn;
  const text = language === 'de' ? productsDe : productsEn;

  const collectionCounts = useMemo(
    () => ({
      all: products.length,
      hiking: products.filter((p) => p.categories.includes('hiking')).length,
      camping: products.filter((p) => p.categories.includes('camping')).length,
      surfing: products.filter((p) => p.categories.includes('surfing')).length,
      clothing: products.filter((p) => p.categories.includes('clothing')).length,
      footwear: products.filter((p) => p.categories.includes('footwear')).length,
    }),
    [products],
  );

  const visibleProducts = useMemo(
    () => filterProducts(products, { categories: selectedCategories, query, sort, priceMax }, language),
    [selectedCategories, language, products, query, sort, priceMax],
  );

  // 'all' clears the selection; any other category is toggled in/out of the set.
  // Reads from the latest params (functional updater) so rapid successive clicks
  // accumulate correctly instead of racing on a stale render snapshot.
  const toggleCategory = (cat: ProductCategoryFilter) => {
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      const current = readCategoriesFromUrl(prev.get('category'));
      const updated =
        cat === 'all'
          ? []
          : current.includes(cat)
            ? current.filter((c) => c !== cat)
            : [...current, cat];
      if (updated.length === 0) next.delete('category');
      else next.set('category', updated.join(','));
      return next;
    });
  };

  const setQuery = (value: string) => {
    setSearchParams(
      (prev) => {
        const next = new URLSearchParams(prev);
        if (value) next.set('q', value);
        else next.delete('q');
        return next;
      },
      { replace: true },
    );
  };

  const handleReset = () => {
    setSearchParams({});
    setPriceMax(PRICE_MAX);
  };

  return (
    <main className="home-shell products-shell">
      <HomeHeader text={headerText} language={language} onLanguageChange={changeLanguage} />

      <div className="products-layout">
        <div className="products-sidebar-area">
          <ProductSidebar
            text={text}
            activeCategories={selectedCategories}
            counts={collectionCounts}
            priceMax={priceMax}
            onToggleCategory={toggleCategory}
            onPriceMaxChange={setPriceMax}
            onReset={handleReset}
          />
        </div>

        <div className="products-content">
          <ProductFilters
            text={text}
            query={query}
            sort={sort}
            viewMode={viewMode}
            resultCount={visibleProducts.length}
            onQueryChange={setQuery}
            onSortChange={setSort}
            onViewChange={setViewMode}
          />

          {(selectedCategories.length > 0 || priceMax < PRICE_MAX) && (
            <div className="products-chips" role="list" aria-label="Active filters">
              {selectedCategories.map((cat) => (
                <span key={cat} className="products-chip" role="listitem">
                  {text.categories[cat]}
                  <button type="button" onClick={() => toggleCategory(cat)} aria-label="Remove category filter">×</button>
                </span>
              ))}
              {priceMax < PRICE_MAX && (
                <span className="products-chip" role="listitem">
                  {text.priceUpTo(priceMax)}
                  <button type="button" onClick={() => setPriceMax(PRICE_MAX)} aria-label="Remove price filter">×</button>
                </span>
              )}
            </div>
          )}

          {isLoading ? (
            <section className="products-grid" aria-label={text.allProducts} aria-busy="true">
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="product-card product-card--skeleton" aria-hidden="true">
                  <div className="product-card__skeleton-visual" />
                  <div className="product-card__body">
                    <div className="skeleton-line skeleton-line--short" />
                    <div className="skeleton-line skeleton-line--title" />
                    <div className="skeleton-line" />
                    <div className="skeleton-line skeleton-line--short" />
                  </div>
                </div>
              ))}
            </section>
          ) : visibleProducts.length > 0 ? (
            <section className={`products-grid${viewMode === 'list' ? ' products-grid--list' : ''}`} aria-label={text.allProducts}>
              {visibleProducts.map((product) => (
                <ProductCard key={product.id} text={text} language={language} product={product} />
              ))}
            </section>
          ) : (
            <div className="products-empty">
              <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <circle cx="11" cy="11" r="8"/><path d="M21 21l-4.35-4.35"/>
              </svg>
              <p>{text.noResults}</p>
            </div>
          )}
        </div>
      </div>
    </main>
  );
};

export default ProductsPage;
