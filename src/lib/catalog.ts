export const catalog = {
  upperwear: { label: "Upperwear", subs: ["T-shirts", "Shirts", "Kurtas"], sizes: ["S", "M", "L", "XL", "XXL"] },
  lowerwear: { label: "Lowerwear", subs: ["Trackpants", "Joggers", "Chinos", "Jeans"], sizes: ["S", "M", "L", "XL", "XXL"] },
  accessories: { label: "Accessories", subs: ["Watches", "Necklaces", "Bracelets", "Wallets", "Belts"], sizes: ["One size"] },
} as const;

export type CategorySlug = keyof typeof catalog;
export const categorySlugs = Object.keys(catalog) as CategorySlug[];
