import { z } from "zod";
import { catalog, categorySlugs } from "./catalog";

const imageUrl = z.string().refine((u) => u.startsWith("/api/media/") || u.startsWith("https://res.cloudinary.com/"), "Invalid image URL");

export const productInput = z
  .object({
    name: z.string().trim().min(2, "Name is too short").max(120),
    category: z.enum(categorySlugs as [string, ...string[]]),
    subcategory: z.string().trim().min(1, "Pick a subcategory"),
    price: z.number().int("Price must be a whole number").min(1, "Price is required").max(1_000_000),
    mrp: z.number().int().min(1).max(1_000_000).nullish(),
    description: z.string().trim().max(3000).default(""),
    details: z.array(z.string().trim().min(1).max(200)).max(12).default([]),
    sizes: z.array(z.object({ label: z.string().trim().min(1).max(12), stock: z.number().int().min(0).max(100000) })).min(1, "Add at least one size"),
    images: z.array(imageUrl).max(10).default([]),
    tags: z.array(z.string().trim().min(1).max(30)).max(15).default([]),
    status: z.enum(["live", "draft"]).default("draft"),
  })
  .superRefine((v, ctx) => {
    const cat = catalog[v.category as keyof typeof catalog];
    if (!(cat.subs as readonly string[]).includes(v.subcategory)) ctx.addIssue({ code: "custom", path: ["subcategory"], message: "Not valid for this category" });
    if (v.mrp && v.mrp < v.price) ctx.addIssue({ code: "custom", path: ["mrp"], message: "MRP must be at least the price" });
    if (v.status === "live" && v.images.length === 0) ctx.addIssue({ code: "custom", path: ["images"], message: "Add at least one image before going live" });
    const labels = v.sizes.map((s) => s.label.toLowerCase());
    if (new Set(labels).size !== labels.length) ctx.addIssue({ code: "custom", path: ["sizes"], message: "Duplicate size" });
  });

export type ProductInput = z.infer<typeof productInput>;
