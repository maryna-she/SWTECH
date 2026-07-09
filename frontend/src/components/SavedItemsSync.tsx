import { useEffect } from 'react';
import { useCart } from '../context/useCart';
import { useWishlist } from '../context/useWishlist';
import { useProductCatalog } from '../pages/Products/useProductCatalog';

/**
 * Reconciles the cart and wishlist stored in localStorage against the loaded
 * product catalog. Saved product IDs that no longer exist in the catalog
 * (e.g. for guests whose localStorage still holds stale IDs) are dropped, so the
 * header badge count always matches what the cart/wishlist pages can display.
 *
 * For authenticated users the backend already omits orphaned items from its
 * responses, so this mainly keeps guest (localStorage-only) state honest.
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
