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

        // The backend is the source of truth for what's in the shop. getProducts()
        // already enriches known products with static display copy (images,
        // categories) and falls back to a generic card for admin-created ones,
        // so any product added via the admin panel shows up here too.
        setCatalog(backendProducts);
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
