import { read, write } from "./storage.js";

const KEY_NOTIFS = "notifications";
const KEY_READ = "notifications:read";

const seedNotifications = [
  { id: "n_seed_1", title: "New cohort opens Monday", body: "Full-Stack Bootcamp · 12 seats left.", href: "/courses/c1", at: -2 },
  { id: "n_seed_2", title: "Free Python crash course", body: "Just launched by GeeksforGeeks. Save your spot.", href: "/courses/c14", at: -8 },
  { id: "n_seed_3", title: "Welcome to Connect2Code 👋", body: "Browse 900+ courses across 8 categories.", href: "/courses", at: -24 },
];

function hoursAgo(h) {
  return new Date(Date.now() + h * 60 * 60 * 1000).toISOString();
}

export function listNotifications() {
  const stored = read(KEY_NOTIFS, []);
  const seeded = seedNotifications.map((n) => ({ ...n, at: hoursAgo(n.at) }));
  return [...stored, ...seeded];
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
