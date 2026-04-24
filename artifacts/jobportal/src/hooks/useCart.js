import { useEffect, useState, useCallback } from "react";
import { getCartItems, addToCart, removeFromCart, clearCart, isInCart } from "@/services/cartService.js";

export function useCart(userId) {
  const [ids, setIds] = useState(() => getCartItems(userId));

  useEffect(() => {
    setIds(getCartItems(userId));
    function handler(e) {
      if (!e.detail || e.detail.key === "cart") {
        setIds(getCartItems(userId));
      }
    }
    window.addEventListener("jobportal:storage", handler);
    return () => window.removeEventListener("jobportal:storage", handler);
  }, [userId]);

  const add = useCallback((courseId) => addToCart(userId, courseId), [userId]);
  const remove = useCallback((courseId) => removeFromCart(userId, courseId), [userId]);
  const clear = useCallback(() => clearCart(userId), [userId]);
  const has = useCallback((courseId) => isInCart(userId, courseId), [userId, ids]);

  return { ids, add, remove, clear, has, count: ids.length };
}
