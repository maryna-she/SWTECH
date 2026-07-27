import { useCallback, useEffect, useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import {
  addWishlistItem,
  getWishlist,
  removeWishlistItem,
} from '../services/wishlistService';
import { useAuth } from './useAuth';
import { WishlistContext, type WishlistItem } from './wishlistContextCore';

const WISHLIST_KEY = 'wishlist';

const readStored = (): WishlistItem[] => {
  const stored = localStorage.getItem(WISHLIST_KEY);
  if (!stored) return [];
  try {
    return JSON.parse(stored) as WishlistItem[];
  } catch {
    return [];
  }
};

const persist = (items: WishlistItem[]) => {
  localStorage.setItem(WISHLIST_KEY, JSON.stringify(items));
};

export const WishlistProvider = ({ children }: { children: ReactNode }) => {
  const [items, setItems] = useState<WishlistItem[]>(readStored);
  const { user, isAuthenticated } = useAuth();
  const userId = user?.id;

  const saveItems = useCallback((nextItems: WishlistItem[]) => {
    setItems(nextItems);
    persist(nextItems);
  }, []);

  useEffect(() => {
    if (!isAuthenticated || !userId) {
      return;
    }

    let isMounted = true;

    // On login, merge the guest wishlist into the server wishlist, then use the
    // server as the source of truth. Idempotent, so reloading won't cause issues
    // (existing items simply return 409 and are ignored).
    (async () => {
      try {
        const backendItems = await getWishlist(userId);
        const backendIds = new Set(backendItems.map((item) => item.productId));
        const toPush = readStored().filter((item) => !backendIds.has(item.productId));

        if (toPush.length > 0) {
          await Promise.all(
            toPush.map((item) => addWishlistItem(userId, item.productId).catch(() => undefined)),
          );
          const merged = await getWishlist(userId);
          if (isMounted) saveItems(merged);
        } else if (isMounted) {
          saveItems(backendItems);
        }
      } catch {
        if (isMounted) setItems(readStored());
      }
    })();

    return () => {
      isMounted = false;
    };
  }, [isAuthenticated, saveItems, userId]);

  const localAdd = useCallback((productId: string) => {
    setItems((current) => {
      if (current.some((i) => i.productId === productId)) return current;
      const next = [...current, { productId }];
      persist(next);
      return next;
    });
  }, []);

  const localRemove = useCallback((productId: string) => {
    setItems((current) => {
      const next = current.filter((i) => i.productId !== productId);
      persist(next);
      return next;
    });
  }, []);

  const addItem = useCallback((productId: string) => {
    localAdd(productId);
    if (isAuthenticated && userId) {
      // 409 (already on the wishlist) is a no-op for us — ignore it.
      addWishlistItem(userId, productId).catch(() => undefined);
    }
  }, [isAuthenticated, localAdd, userId]);

  const removeItem = useCallback((productId: string) => {
    localRemove(productId);
    if (isAuthenticated && userId) {
      removeWishlistItem(userId, productId).catch(() => undefined);
    }
  }, [isAuthenticated, localRemove, userId]);

  const toggleItem = useCallback((productId: string) => {
    const exists = items.some((i) => i.productId === productId);
    if (exists) {
      removeItem(productId);
    } else {
      addItem(productId);
    }
  }, [addItem, items, removeItem]);

  const isInWishlist = useCallback(
    (productId: string) => items.some((i) => i.productId === productId),
    [items],
  );

  const clearWishlist = useCallback(() => {
    if (isAuthenticated && userId) {
      Promise.all(items.map((i) => removeWishlistItem(userId, i.productId).catch(() => undefined)))
        .finally(() => saveItems([]));
      return;
    }
    saveItems([]);
  }, [isAuthenticated, items, saveItems, userId]);

  const reconcile = useCallback((validProductIds: string[]) => {
    if (validProductIds.length === 0) {
      return;
    }

    const validSet = new Set(validProductIds);
    setItems((current) => {
      const next = current.filter((i) => validSet.has(i.productId));
      if (next.length === current.length) {
        return current;
      }
      persist(next);
      return next;
    });
  }, []);

  const totalItems = items.length;

  const value = useMemo(
    () => ({ items, totalItems, addItem, removeItem, toggleItem, isInWishlist, clearWishlist, reconcile }),
    [addItem, clearWishlist, isInWishlist, items, reconcile, removeItem, toggleItem, totalItems],
  );

  return <WishlistContext.Provider value={value}>{children}</WishlistContext.Provider>;
};
