export type OrderStatus = "placed" | "packed" | "shipped" | "delivered" | "cancelled";
export const ORDER_STATUSES: OrderStatus[] = ["placed", "packed", "shipped", "delivered", "cancelled"];

export type OrderItem = {
  productId: string;
  slug: string;
  name: string;
  image: string;
  size: string;
  qty: number;
  price: number; // price per piece at the time of order
};

export type Order = {
  id: string; // long random id used in the confirmation link
  number: string; // short readable number, e.g. SCR-4K7P2Q
  userId?: string; // set when the buyer was logged in
  items: OrderItem[];
  subtotal: number;
  shipping: number;
  total: number;
  customer: { name: string; phone: string; email: string };
  address: { line1: string; line2?: string; city: string; state: string; pincode: string };
  payment: { method: "test"; status: "paid" };
  status: OrderStatus;
  createdAt: string;
  updatedAt: string;
};

export type NewOrder = Omit<Order, "id" | "number" | "createdAt" | "updatedAt">;
