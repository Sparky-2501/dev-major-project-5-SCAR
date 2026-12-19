/** Same rule is used by the cart (display) and the server (the real price). */
export const FREE_SHIPPING_ABOVE = 1999;
export const SHIPPING_FEE = 99;
export const shippingFor = (subtotal: number) => (subtotal === 0 || subtotal >= FREE_SHIPPING_ABOVE ? 0 : SHIPPING_FEE);
