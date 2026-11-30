export function calculatePrice({ basePrice, quantity, discountTiers = [], taxPercent = 0 }) {
  const safeQuantity = Math.max(1, Math.floor(Number(quantity) || 1));
  const subtotal = basePrice * safeQuantity;
  const tier = [...discountTiers]
    .sort((a, b) => b.minQuantity - a.minQuantity)
    .find((item) => safeQuantity >= item.minQuantity);
  const discount = tier ? subtotal * (tier.discountPercent / 100) : 0;
  const taxable = subtotal - discount;
  const tax = taxable * (taxPercent / 100);

  return {
    quantity: safeQuantity,
    unitPrice: basePrice,
    subtotal,
    discount,
    tax,
    total: taxable + tax
  };
}
