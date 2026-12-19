import { z } from "zod";
import { INDIAN_STATES } from "./india";

export const customerSchema = z.object({
  name: z.string().trim().min(2, "Enter your full name").max(80),
  phone: z.string().trim().transform((v) => v.replace(/[\s-]/g, "").replace(/^(\+91|0)/, "")).pipe(z.string().regex(/^[6-9]\d{9}$/, "Enter a valid 10-digit mobile number")),
  email: z.string().trim().toLowerCase().email("Enter a valid email").max(120),
});

export const addressSchema = z.object({
  line1: z.string().trim().min(5, "Enter your house / street address").max(120),
  line2: z.string().trim().max(120).optional().default(""),
  city: z.string().trim().min(2, "Enter your city").max(60),
  state: z.enum(INDIAN_STATES as unknown as [string, ...string[]], { message: "Choose your state" }),
  pincode: z.string().trim().regex(/^[1-9]\d{5}$/, "Enter a valid 6-digit pincode"),
});

export const checkoutInput = z.object({
  customer: customerSchema,
  address: addressSchema,
  items: z.array(z.object({ productId: z.string().min(1).max(64), size: z.string().min(1).max(12), qty: z.number().int().min(1).max(10) })).min(1, "Your cart is empty").max(20),
  payment: z.literal("test"),
});
export type CheckoutInput = z.infer<typeof checkoutInput>;
