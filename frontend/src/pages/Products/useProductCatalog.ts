import { useEffect, useState } from 'react';
import { getProducts } from '../../services/productService';
import { products as staticProducts, type Product } from './products';

export const useProductCatalog = () => {
  const [catalog, setCatalog] = useState<Product[]>(staticProducts);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;

    getProducts()
      .then((backendProducts) => {
        if (!isMounted) return;

        // Merge server-side data into the static product list. Static data drives
        // the display copy, but the backend owns the id (for cart operations) and
        // the real review rating + count.
        const merged = staticProducts.map((staticProduct) => {
          const backendMatch = backendProducts.find(
            (b) => b.title.en === staticProduct.title.en,
          );
          return backendMatch
            ? {
                ...staticProduct,
                id: backendMatch.id,
                rating: backendMatch.rating,
                reviewCount: backendMatch.reviewCount,
              }
            : staticProduct;
        });

        setCatalog(merged);
      })
      .catch(() => {
        /* keep static fallback already in state */
      })
      .finally(() => {
        if (isMounted) setIsLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, []);

  return { products: catalog, isLoading };
};
