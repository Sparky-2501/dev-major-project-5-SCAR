import { promises as fs } from "fs";
import path from "path";
import { randomUUID } from "crypto";
import type { Product } from "../types";
import type { ProductInput } from "../product-schema";
import { slugify, newOrderNumber, type Store } from "./types";
import type { Order } from "../order-types";
import type { User } from "../user-types";

const FILE = path.join(process.cwd(), "data", "products.json");
const ORDERS = path.join(process.cwd(), "data", "orders.json");
const USERS = path.join(process.cwd(), "data", "users.json");

// one operation at a time, so two requests can never overwrite each other
let queue: Promise<unknown> = Promise.resolve();
function locked<T>(fn: () => Promise<T>): Promise<T> {
  const run = queue.then(fn, fn);
  queue = run.catch(() => undefined);
  return run;
}

async function read(): Promise<Product[]> {
  try { return JSON.parse(await fs.readFile(FILE, "utf8")); } catch { return []; }
}
async function write(items: Product[]) {
  await fs.mkdir(path.dirname(FILE), { recursive: true });
  const tmp = FILE + ".tmp";
  await fs.writeFile(tmp, JSON.stringify(items, null, 2));
  await fs.rename(tmp, FILE);
}
async function readOrders(): Promise<Order[]> {
  try { return JSON.parse(await fs.readFile(ORDERS, "utf8")); } catch { return []; }
}
async function readUsers(): Promise<User[]> {
  try { return JSON.parse(await fs.readFile(USERS, "utf8")); } catch { return []; }
}
async function writeUsers(items: User[]) {
  await fs.mkdir(path.dirname(USERS), { recursive: true });
  const tmp = USERS + ".tmp";
  await fs.writeFile(tmp, JSON.stringify(items, null, 2));
  await fs.rename(tmp, USERS);
}
async function writeOrders(items: Order[]) {
  await fs.mkdir(path.dirname(ORDERS), { recursive: true });
  const tmp = ORDERS + ".tmp";
  await fs.writeFile(tmp, JSON.stringify(items, null, 2));
  await fs.rename(tmp, ORDERS);
}

export const fileStore: Store = {
  async list(f) {
    const all = await read();
    return all
      .filter((p) => (!f?.status || p.status === f.status) && (!f?.category || p.category === f.category))
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  },
  async get(id) { return (await read()).find((p) => p.id === id) ?? null; },
  async getBySlug(slug) { return (await read()).find((p) => p.slug === slug) ?? null; },
  create: (input: ProductInput) => locked(async () => {
    const all = await read();
    const id = randomUUID();
    const now = new Date().toISOString();
    const p: Product = { ...(input as Omit<Product, "id" | "slug" | "createdAt" | "updatedAt">), mrp: input.mrp ?? undefined, id, slug: `${slugify(input.name)}-${id.slice(0, 6)}`, createdAt: now, updatedAt: now };
    all.push(p);
    await write(all);
    return p;
  }),
  update: (id, input) => locked(async () => {
    const all = await read();
    const i = all.findIndex((p) => p.id === id);
    if (i < 0) return null;
    all[i] = { ...all[i], ...(input as Partial<Product>), mrp: input.mrp ?? undefined, updatedAt: new Date().toISOString() };
    await write(all);
    return all[i];
  }),
  remove: (id) => locked(async () => {
    const all = await read();
    const next = all.filter((p) => p.id !== id);
    if (next.length === all.length) return false;
    await write(next);
    return true;
  }),
  decrementStock: (id, size, qty) => locked(async () => {
    const all = await read();
    const s = all.find((p) => p.id === id)?.sizes.find((x) => x.label === size);
    if (!s || s.stock < qty) return false;
    s.stock -= qty;
    await write(all);
    return true;
  }),
  incrementStock: (id, size, qty) => locked(async () => {
    const all = await read();
    const s = all.find((p) => p.id === id)?.sizes.find((x) => x.label === size);
    if (s) { s.stock += qty; await write(all); }
  }),
  createOrder: (o) => locked(async () => {
    const all = await readOrders();
    const now = new Date().toISOString();
    const order: Order = { ...o, id: randomUUID(), number: newOrderNumber(), createdAt: now, updatedAt: now };
    all.push(order);
    await writeOrders(all);
    return order;
  }),
  async getOrder(id) { return (await readOrders()).find((o) => o.id === id) ?? null; },
  async listOrders() { return (await readOrders()).sort((a, b) => b.createdAt.localeCompare(a.createdAt)); },
  setOrderStatus: (id, status) => locked(async () => {
    const all = await readOrders();
    const o = all.find((x) => x.id === id);
    if (!o) return null;
    o.status = status;
    o.updatedAt = new Date().toISOString();
    await writeOrders(all);
    return o;
  }),
  async listOrdersByUser(userId, email) {
    return (await readOrders()).filter((o) => o.userId === userId || o.customer.email.toLowerCase() === email.toLowerCase()).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  },
  async getUser(id) { return (await readUsers()).find((u) => u.id === id) ?? null; },
  upsertUserByEmail: (email, name) => locked(async () => {
    const all = await readUsers();
    const now = new Date().toISOString();
    let u = all.find((x) => x.email === email);
    if (u) { u.lastLoginAt = now; if (name && !u.name) u.name = name; }
    else { u = { id: randomUUID(), email, name, createdAt: now, lastLoginAt: now }; all.push(u); }
    await writeUsers(all);
    return u;
  }),
  updateUser: (id, patch) => locked(async () => {
    const all = await readUsers();
    const u = all.find((x) => x.id === id);
    if (!u) return null;
    if (patch.name !== undefined) u.name = patch.name;
    if (patch.phone !== undefined) u.phone = patch.phone;
    await writeUsers(all);
    return u;
  }),
};
