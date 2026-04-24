import { read, write } from "./storage.js";

const KEY_CART = "cart";
const KEY_ORDERS = "orders";

function allCarts() {
  return read(KEY_CART, {});
}

export function getCartItems(userId) {
  if (!userId) return [];
  return allCarts()[userId] || [];
}

export function addToCart(userId, courseId) {
  if (!userId) throw new Error("Sign in to add courses to your cart");
  const carts = allCarts();
  const list = carts[userId] || [];
  if (list.includes(courseId)) return list;
  const next = [courseId, ...list];
  write(KEY_CART, { ...carts, [userId]: next });
  return next;
}

export function removeFromCart(userId, courseId) {
  const carts = allCarts();
  const list = carts[userId] || [];
  const next = list.filter((id) => id !== courseId);
  write(KEY_CART, { ...carts, [userId]: next });
  return next;
}

export function clearCart(userId) {
  const carts = allCarts();
  delete carts[userId];
  write(KEY_CART, carts);
}

export function isInCart(userId, courseId) {
  return getCartItems(userId).includes(courseId);
}

export function getOrders(userId) {
  if (!userId) return [];
  const all = read(KEY_ORDERS, []);
  return all.filter((o) => o.userId === userId);
}

export function createOrder(userId, items, total, billing) {
  const all = read(KEY_ORDERS, []);
  const order = {
    id: "o_" + Date.now().toString(36),
    userId,
    items,
    total,
    billing,
    placedAt: new Date().toISOString(),
    status: "completed",
  };
  write(KEY_ORDERS, [order, ...all]);
  return order;
}
