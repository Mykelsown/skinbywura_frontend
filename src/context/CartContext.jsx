import { createContext, useContext, useEffect, useMemo, useRef, useState, useCallback } from "react";
import { useAuth } from "./AuthContext.jsx";
import * as api from "../lib/api.js";

const CartContext = createContext(null);

export function CartProvider({ children }) {
  const { user } = useAuth();
  const [items, setItems] = useState([]);
  const [wishlist, setWishlist] = useState([]);
  const [isCartOpen, setCartOpen] = useState(false);
  // Which list the drawer shows: "bag" or "wishlist".
  const [drawerView, setDrawerView] = useState("bag");
  const [loaded, setLoaded] = useState(false);
  // Saves run one after another so an older request can never overwrite a newer one.
  const saveQueue = useRef(Promise.resolve());
  const latestItems = useRef([]);

  useEffect(() => {
    if (!user) {
      setItems([]);
      setWishlist([]);
      setLoaded(false);
      return;
    }

    let cancelled = false;
    setLoaded(false);

    Promise.all([api.getCart(), api.getWishlist()])
      .then(([cart, wish]) => {
        if (cancelled) return;
        setItems(Array.isArray(cart) ? cart : []);
        setWishlist(Array.isArray(wish) ? wish : []);
        setLoaded(true);
      })
      .catch(() => {
        if (!cancelled) {
          setItems([]);
          setWishlist([]);
          setLoaded(true);
        }
      });

    return () => {
      cancelled = true;
    };
    // Reload only when a different person signs in, not when the same user object is refreshed.
  }, [user?.id]);

  useEffect(() => {
    if (!user || !loaded) return;

    latestItems.current = items;
    saveQueue.current = saveQueue.current
      .then(() => api.saveCart(items))
      .catch(() => {
        /* cart stays in local state; the next change retries */
      });
  }, [items, user, loaded]);

  useEffect(() => {
    if (!user || !loaded) return;

    api.saveWishlist(wishlist).catch(() => {
      /* no-op: wishlist remains optimistic in local state until reload */
    });
  }, [wishlist, user, loaded]);

  const addItem = useCallback((product, qty = 1) => {
    if (!user) {
      window.alert("Please sign in to save your cart.");
      return;
    }

    setItems((prev) => {
      const existing = prev.find((i) => i.id === product.id);
      if (existing) {
        return prev.map((i) =>
          i.id === product.id ? { ...i, qty: i.qty + qty } : i
        );
      }
      return [
        ...prev,
        {
          id: product.id,
          product_id: product.id,
          name: product.name,
          price: product.price,
          image: product.image,
          qty,
        },
      ];
    });
    setDrawerView("bag");
    setCartOpen(true);
  }, [user]);

  const removeItem = useCallback((id) => {
    if (!user) return;
    setItems((prev) => prev.filter((i) => i.id !== id));
  }, [user]);

  const updateQty = useCallback((id, qty) => {
    if (!user) return;
    setItems((prev) =>
      qty <= 0
        ? prev.filter((i) => i.id !== id)
        : prev.map((i) => (i.id === id ? { ...i, qty } : i))
    );
  }, [user]);

  const clearCart = useCallback(() => {
    if (!user) return;
    setItems([]);
  }, [user]);

  // Waits for any pending cart save, saves the latest cart, then creates the order.
  // Without this wait, checkout could read an older cart from the server.
  const placeOrder = useCallback(
    async (details) => {
      await saveQueue.current;
      await api.saveCart(latestItems.current);
      const order = await api.checkout(details);
      setItems([]);
      return order;
    },
    []
  );

  const toggleWishlist = useCallback((product) => {
    if (!user) {
      window.alert("Please sign in to save your wishlist.");
      return;
    }

    setWishlist((prev) => {
      const exists = prev.some((i) => i.id === product.id);
      if (exists) return prev.filter((i) => i.id !== product.id);
      return [
        ...prev,
        {
          id: product.id,
          product_id: product.id,
          name: product.name,
          price: product.price,
          image: product.image,
        },
      ];
    });
  }, [user]);

  const subtotal = useMemo(
    () => items.reduce((sum, i) => sum + i.price * i.qty, 0),
    [items]
  );

  const itemCount = useMemo(
    () => items.reduce((sum, i) => sum + i.qty, 0),
    [items]
  );

  const value = {
    items,
    wishlist,
    subtotal,
    itemCount,
    isCartOpen,
    drawerView,
    setDrawerView,
    addItem,
    removeItem,
    updateQty,
    clearCart,
    placeOrder,
    toggleWishlist,
    openCart: () => {
      setDrawerView("bag");
      setCartOpen(true);
    },
    openWishlist: () => {
      setDrawerView("wishlist");
      setCartOpen(true);
    },
    closeCart: () => setCartOpen(false),
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used within a CartProvider");
  return ctx;
}
