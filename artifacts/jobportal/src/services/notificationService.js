import { read, write } from "./storage.js";

const KEY_NOTIFS = "notifications";
const KEY_READ = "notifications:read";

export function listNotifications() {
  return read(KEY_NOTIFS, []);
}

export function unreadCount() {
  const seenIds = new Set(read(KEY_READ, []));
  return listNotifications().filter((n) => !seenIds.has(n.id)).length;
}

export function markAllRead() {
  const ids = listNotifications().map((n) => n.id);
  write(KEY_READ, ids);
}

export function isRead(id) {
  return new Set(read(KEY_READ, [])).has(id);
}

export function pushNotification({ title, body, href }) {
  const all = read(KEY_NOTIFS, []);
  const n = {
    id: "n_" + Date.now().toString(36),
    title,
    body,
    href: href || "/",
    at: new Date().toISOString(),
  };
  write(KEY_NOTIFS, [n, ...all]);
  return n;
}
