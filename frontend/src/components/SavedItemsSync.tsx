import { useEffect } from 'react';
import { useCart } from '../context/useCart';
import { useWishlist } from '../context/useWishlist';
import { useProductCatalog } from '../pages/Products/useProductCatalog';

/**
 * Reconciles the cart and wishlist stored in localStorage against the loaded
 * product catalog. Saved product IDs that no longer exist in the catalog
 * (e.g. after the backend regenerated product IDs) are dropped, so the header
 * badge count always matches what the cart/wishlist pages can actually display.
 */
const SavedItemsSync = () => {
  const { products, isLoading } = useProductCatalog();
  const { reconcile: reconcileCart } = useCart();
  const { reconcile: reconcileWishlist } = useWishlist();

  useEffect(() => {
    if (isLoading) {
      return;
    }

    const validIds = products.map((product) => product.id);
    reconcileCart(validIds);
    reconcileWishlist(validIds);
  }, [isLoading, products, reconcileCart, reconcileWishlist]);

  return null;
};

export default SavedItemsSync;
