import { randomBytes } from "crypto";
import type { Product } from "../types";
import type { ProductInput } from "../product-schema";
import type { NewOrder, Order, OrderStatus } from "../order-types";
import type { User } from "../user-types";

export interface Store {
  list(filter?: { status?: "live" | "draft"; category?: string }): Promise<Product[]>;
  get(id: string): Promise<Product | null>;
  getBySlug(slug: string): Promise<Product | null>;
  create(input: ProductInput): Promise<Product>;
  update(id: string, input: ProductInput): Promise<Product | null>;
  remove(id: string): Promise<boolean>;
  /** Atomically takes `qty` from one size. Returns false if there is not enough stock. */
  decrementStock(id: string, size: string, qty: number): Promise<boolean>;
  /** Gives stock back (cancelled order, or rolling back a half-finished order). */
  incrementStock(id: string, size: string, qty: number): Promise<void>;

  createOrder(o: NewOrder): Promise<Order>;
  getOrder(id: string): Promise<Order | null>;
  listOrders(): Promise<Order[]>;
  setOrderStatus(id: string, status: OrderStatus): Promise<Order | null>;
  /** Orders placed by this account (by id, or by the verified email for orders made before logging in). */
  listOrdersByUser(userId: string, email: string): Promise<Order[]>;

  getUser(id: string): Promise<User | null>;
  /** Finds the user by email or creates one. Updates lastLoginAt. */
  upsertUserByEmail(email: string, name?: string): Promise<User>;
  updateUser(id: string, patch: { name?: string; phone?: string }): Promise<User | null>;
}

/** Short readable order number without look-alike characters (no 0/O/1/I). */
export function newOrderNumber() {
  const chars = "23456789ABCDEFGHJKLMNPQRSTUVWXYZ";
  const bytes = randomBytes(6);
  return "SCR-" + Array.from(bytes, (b) => chars[b % chars.length]).join("");
}

export function slugify(name: string) {
  return name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 60) || "product";
}
