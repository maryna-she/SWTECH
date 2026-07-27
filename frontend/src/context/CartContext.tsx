import { useCallback, useEffect, useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import {
  addCartItem,
  getCart,
  removeCartItem,
  setCartItemQuantity,
} from '../services/cartService';
import { useAuth } from './useAuth';
import { CartContext, type CartItem } from './cartContextCore';

const CART_STORAGE_KEY = 'cart';

const readStoredCart = (): CartItem[] => {
  const stored = localStorage.getItem(CART_STORAGE_KEY);
  if (!stored) {
    return [];
  }

  try {
    return JSON.parse(stored) as CartItem[];
  } catch {
    return [];
  }
};

const persistCart = (items: CartItem[]) => {
  localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
};

export const CartProvider = ({ children }: { children: ReactNode }) => {
  const [items, setItems] = useState<CartItem[]>(readStoredCart);
  const { user, isAuthenticated } = useAuth();
  const userId = user?.id;

  const saveItems = useCallback((nextItems: CartItem[]) => {
    setItems(nextItems);
    persistCart(nextItems);
  }, []);

  useEffect(() => {
    if (!isAuthenticated || !userId) {
      return;
    }

    let isMounted = true;

    // On login, merge the guest cart (localStorage) into the server cart, then use
    // the server as the source of truth. Guest items the server doesn't have yet are
    // pushed up; this is idempotent, so a page reload won't duplicate anything.
    (async () => {
      try {
        const backendItems = await getCart(userId);
        const backendIds = new Set(backendItems.map((item) => item.productId));
        const toPush = readStoredCart().filter(
          (item) => item.quantity > 0 && !backendIds.has(item.productId),
        );

        if (toPush.length > 0) {
          await Promise.all(
            toPush.map((item) => setCartItemQuantity(userId, item.productId, item.quantity)),
          );
          const merged = await getCart(userId);
          if (isMounted) saveItems(merged);
        } else if (isMounted) {
          saveItems(backendItems);
        }
      } catch {
        if (isMounted) setItems(readStoredCart());
      }
    })();

    return () => {
      isMounted = false;
    };
  }, [isAuthenticated, saveItems, userId]);

  const localAddItem = useCallback((productId: string) => {
    setItems((currentItems) => {
      const existing = currentItems.find((item) => item.productId === productId);
      const nextItems = existing
        ? currentItems.map((item) =>
            item.productId === productId ? { ...item, quantity: item.quantity + 1 } : item,
          )
        : [...currentItems, { productId, quantity: 1 }];
      persistCart(nextItems);
      return nextItems;
    });
  }, []);

  const addItem = useCallback((productId: string) => {
    if (isAuthenticated && userId) {
      addCartItem(userId, productId)
        .then(saveItems)
        .catch(() => localAddItem(productId));
      return;
    }

    localAddItem(productId);
  }, [isAuthenticated, localAddItem, saveItems, userId]);

  const updateQuantity = useCallback((productId: string, quantity: number) => {
    const safeQuantity = Math.max(0, Math.floor(quantity));

    if (isAuthenticated && userId) {
      const request = safeQuantity === 0
        ? removeCartItem(userId, productId)
        : setCartItemQuantity(userId, productId, safeQuantity);

      request
        .then(saveItems)
        .catch(() => {
          setItems((currentItems) => {
            const nextItems = safeQuantity === 0
              ? currentItems.filter((item) => item.productId !== productId)
              : currentItems.map((item) =>
                  item.productId === productId ? { ...item, quantity: safeQuantity } : item,
                );
            persistCart(nextItems);
            return nextItems;
          });
        });
      return;
    }

    setItems((currentItems) => {
      const nextItems = safeQuantity === 0
        ? currentItems.filter((item) => item.productId !== productId)
        : currentItems.map((item) =>
            item.productId === productId ? { ...item, quantity: safeQuantity } : item,
          );

      persistCart(nextItems);
      return nextItems;
    });
  }, [isAuthenticated, saveItems, userId]);

  const removeItem = useCallback((productId: string) => {
    if (isAuthenticated && userId) {
      removeCartItem(userId, productId)
        .then(saveItems)
        .catch(() => {
          setItems((currentItems) => {
            const nextItems = currentItems.filter((item) => item.productId !== productId);
            persistCart(nextItems);
            return nextItems;
          });
        });
      return;
    }

    setItems((currentItems) => {
      const nextItems = currentItems.filter((item) => item.productId !== productId);
      persistCart(nextItems);
      return nextItems;
    });
  }, [isAuthenticated, saveItems, userId]);

  const clearCart = useCallback(() => {
    if (isAuthenticated && userId) {
      Promise.all(items.map((item) => removeCartItem(userId, item.productId)))
        .then(() => saveItems([]))
        .catch(() => saveItems([]));
      return;
    }

    saveItems([]);
  }, [isAuthenticated, items, saveItems, userId]);

  const reconcile = useCallback((validProductIds: string[]) => {
    if (validProductIds.length === 0) {
      return;
    }

    const validSet = new Set(validProductIds);
    setItems((currentItems) => {
      const nextItems = currentItems.filter((item) => validSet.has(item.productId));
      if (nextItems.length === currentItems.length) {
        return currentItems;
      }
      persistCart(nextItems);
      return nextItems;
    });
  }, []);

  const totalItems = items.reduce((sum, item) => sum + item.quantity, 0);

  const value = useMemo(
    () => ({ items, totalItems, addItem, updateQuantity, removeItem, clearCart, reconcile }),
    [addItem, clearCart, items, reconcile, removeItem, totalItems, updateQuantity],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
};
