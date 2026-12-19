import { MongoClient, type Collection } from "mongodb";
import { randomUUID } from "crypto";
import dns from "dns";

// Same trick as in the Fluke project: set DNS servers once at the very top, so Atlas "mongodb+srv"
// links work even on networks that block SRV lookups (querySrv ECONNREFUSED).
dns.setServers(["8.8.8.8", "1.1.1.1"]);
import type { Product } from "../types";
import type { ProductInput } from "../product-schema";
import { slugify, newOrderNumber, type Store } from "./types";
import type { Order } from "../order-types";
import type { User } from "../user-types";

const g = globalThis as unknown as { _scarMongo?: Promise<Collection<Product>>; _scarMongoOrders?: Promise<Collection<Order>>; _scarMongoUsers?: Promise<Collection<User>> };

// One shared connection for products, orders and users.
// Some networks (college/ISP Wi-Fi, some Windows setups) refuse the DNS "SRV" lookup that
// mongodb+srv:// needs ("querySrv ECONNREFUSED"). Setting DNS_SERVERS=8.8.8.8,1.1.1.1 fixes that.
const gc = globalThis as unknown as { _scarClient?: Promise<MongoClient> };
function getClient(): Promise<MongoClient> {
  if (!gc._scarClient) {
    gc._scarClient = new MongoClient(process.env.MONGODB_URI!, { serverSelectionTimeoutMS: 8000 }).connect().catch((e) => {
      gc._scarClient = undefined; // do not remember a failed attempt; the next request tries again
      throw e;
    });
  }
  return gc._scarClient;
}

function col(): Promise<Collection<Product>> {
  if (!g._scarMongo) {
    g._scarMongo = (async () => {
      const client = await getClient();
      const c = client.db(process.env.MONGODB_DB || "scar").collection<Product>("products");
      await c.createIndex({ id: 1 }, { unique: true });
      await c.createIndex({ slug: 1 }, { unique: true });
      await c.createIndex({ category: 1, status: 1, createdAt: -1 });
      return c;
    })();
  }
  g._scarMongo.catch(() => { g._scarMongo = undefined; });
  return g._scarMongo;
}
function ordersCol(): Promise<Collection<Order>> {
  if (!g._scarMongoOrders) {
    g._scarMongoOrders = (async () => {
      const client = await getClient();
      const c = client.db(process.env.MONGODB_DB || "scar").collection<Order>("orders");
      await c.createIndex({ id: 1 }, { unique: true });
      await c.createIndex({ number: 1 }, { unique: true });
      await c.createIndex({ createdAt: -1 });
      return c;
    })();
  }
  g._scarMongoOrders.catch(() => { g._scarMongoOrders = undefined; });
  return g._scarMongoOrders;
}
function usersCol(): Promise<Collection<User>> {
  if (!g._scarMongoUsers) {
    g._scarMongoUsers = (async () => {
      const client = await getClient();
      const c = client.db(process.env.MONGODB_DB || "scar").collection<User>("users");
      await c.createIndex({ id: 1 }, { unique: true });
      await c.createIndex({ email: 1 }, { unique: true });
      return c;
    })();
  }
  g._scarMongoUsers.catch(() => { g._scarMongoUsers = undefined; });
  return g._scarMongoUsers;
}
const noId = { projection: { _id: 0 } } as const;

export const mongoStore: Store = {
  async list(f) {
    const q: Record<string, string> = {};
    if (f?.status) q.status = f.status;
    if (f?.category) q.category = f.category;
    return (await col()).find(q, noId).sort({ createdAt: -1 }).toArray() as unknown as Product[];
  },
  async get(id) { return (await (await col()).findOne({ id }, noId)) as Product | null; },
  async getBySlug(slug) { return (await (await col()).findOne({ slug }, noId)) as Product | null; },
  async create(input: ProductInput) {
    const id = randomUUID();
    const now = new Date().toISOString();
    const p: Product = { ...(input as Omit<Product, "id" | "slug" | "createdAt" | "updatedAt">), mrp: input.mrp ?? undefined, id, slug: `${slugify(input.name)}-${id.slice(0, 6)}`, createdAt: now, updatedAt: now };
    await (await col()).insertOne({ ...p });
    return p;
  },
  async update(id, input) {
    const set = { ...input, mrp: input.mrp ?? undefined, updatedAt: new Date().toISOString() };
    const r = await (await col()).findOneAndUpdate({ id }, { $set: set as Partial<Product> }, { returnDocument: "after", ...noId });
    return (r as Product | null) ?? null;
  },
  async remove(id) { return (await (await col()).deleteOne({ id })).deletedCount === 1; },
  async decrementStock(id, size, qty) {
    // single atomic update: only succeeds if that size still has enough stock
    const r = await (await col()).updateOne(
      { id, sizes: { $elemMatch: { label: size, stock: { $gte: qty } } } },
      { $inc: { "sizes.$.stock": -qty } },
    );
    return r.modifiedCount === 1;
  },
  async incrementStock(id, size, qty) {
    await (await col()).updateOne({ id, "sizes.label": size }, { $inc: { "sizes.$.stock": qty } });
  },
  async createOrder(o) {
    const now = new Date().toISOString();
    const order: Order = { ...o, id: randomUUID(), number: newOrderNumber(), createdAt: now, updatedAt: now };
    await (await ordersCol()).insertOne({ ...order });
    return order;
  },
  async getOrder(id) { return (await (await ordersCol()).findOne({ id }, noId)) as Order | null; },
  async listOrders() { return (await (await ordersCol()).find({}, noId).sort({ createdAt: -1 }).limit(500).toArray()) as unknown as Order[]; },
  async setOrderStatus(id, status) {
    const r = await (await ordersCol()).findOneAndUpdate({ id }, { $set: { status, updatedAt: new Date().toISOString() } }, { returnDocument: "after", ...noId });
    return (r as Order | null) ?? null;
  },
  async listOrdersByUser(userId, email) {
    return (await (await ordersCol()).find({ $or: [{ userId }, { "customer.email": email }] }, noId).sort({ createdAt: -1 }).limit(200).toArray()) as unknown as Order[];
  },
  async getUser(id) { return (await (await usersCol()).findOne({ id }, noId)) as User | null; },
  async upsertUserByEmail(email, name) {
    const now = new Date().toISOString();
    const c = await usersCol();
    await c.updateOne({ email }, { $set: { lastLoginAt: now }, $setOnInsert: { id: randomUUID(), email, createdAt: now, ...(name ? { name } : {}) } }, { upsert: true });
    return (await c.findOne({ email }, noId)) as User;
  },
  async updateUser(id, patch) {
    const r = await (await usersCol()).findOneAndUpdate({ id }, { $set: patch }, { returnDocument: "after", ...noId });
    return (r as User | null) ?? null;
  },
};
