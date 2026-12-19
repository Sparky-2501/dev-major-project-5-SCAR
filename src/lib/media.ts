/**
 * ONE place for every image / video on the site.
 * To replace a placeholder: drop your file in /public/media (or use a Cloudinary URL)
 * and change the path below. Nothing else needs editing.
 */
export const media = {
  // Optional hero video. Leave `src` as "" to use the slideshow only.
  heroVideo: { src: "", poster: "/media/hero-1.jpg" },

  heroSlides: [
    { src: "/media/hero-1.jpg", alt: "Warm gold light on dark leather" },
    { src: "/media/hero-2.jpg", alt: "Cool blue night street" },
    { src: "/media/hero-3.jpg", alt: "Amber evening tones" },
    { src: "/media/hero-4.jpg", alt: "Soft ivory studio light" },
  ],

  story: [
    {
      src: "/media/story-1.webp",
      kicker: "01 — Confidence",
      title: "Dress like you mean it.",
      text: "Good clothes don't shout. They stand quietly behind you while you walk in.",
    },
    {
      src: "/media/story-2.webp",
      kicker: "02 — Craft",
      title: "Details you can feel.",
      text: "Heavier fabrics, cleaner stitching, honest fits. Fewer pieces, chosen with care.",
    },
    {
      src: "/media/story-3.webp",
      kicker: "03 — Respect",
      title: "Men deserve fine things too.",
      text: "Taking care of how you look is not vanity. It is self-respect, and it is allowed.",
    },
    {
      src: "/media/story-4.webp",
      kicker: "04 — Scar",
      title: "Wear your story.",
      text: "Every mark is earned. Scar is made for the man who is still becoming himself.",
    },
  ],

  categories: [
    { slug: "upperwear", name: "Upperwear", blurb: "T-shirts · Shirts · Kurtas", src: "/media/cat-upperwear.webp" },
    { slug: "lowerwear", name: "Lowerwear", blurb: "Trackpants · Joggers · Chinos", src: "/media/cat-lowerwear.webp" },
    { slug: "accessories", name: "Accessories", blurb: "Watches · Chains · Bracelets", src: "/media/cat-accessories.webp" },
  ],

  logo: { onLight: "/brand/scar-lion-dark.png", onDark: "/brand/scar-lion-light.png" },
} as const;
