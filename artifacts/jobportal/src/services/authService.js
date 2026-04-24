import { read, write, remove } from "./storage.js";

const KEY_USERS = "users";
const KEY_CURRENT = "currentUser";

function listUsers() {
  return read(KEY_USERS, []);
}

export function getCurrentUser() {
  return read(KEY_CURRENT, null);
}

export function signup({ name, email, password, role }) {
  const users = listUsers();
  if (users.find((u) => u.email === email)) {
    throw new Error("An account with this email already exists");
  }
  const user = {
    id: "u_" + Date.now().toString(36),
    name,
    email,
    password,
    role: role || "seeker",
    headline: "",
    location: "",
    skills: [],
    experience: [],
    education: [],
    createdAt: new Date().toISOString(),
  };
  write(KEY_USERS, [...users, user]);
  const { password: _pw, ...safe } = user;
  write(KEY_CURRENT, safe);
  return safe;
}

export function login({ email, password }) {
  const users = listUsers();
  const user = users.find((u) => u.email === email && u.password === password);
  if (!user) throw new Error("Invalid email or password");
  const { password: _pw, ...safe } = user;
  write(KEY_CURRENT, safe);
  return safe;
}

export function logout() {
  remove(KEY_CURRENT);
}

export function updateProfile(updates) {
  const current = getCurrentUser();
  if (!current) throw new Error("Not signed in");
  const users = listUsers();
  const idx = users.findIndex((u) => u.id === current.id);
  if (idx === -1) throw new Error("User not found");
  const updated = { ...users[idx], ...updates };
  users[idx] = updated;
  write(KEY_USERS, users);
  const { password: _pw, ...safe } = updated;
  write(KEY_CURRENT, safe);
  return safe;
}
