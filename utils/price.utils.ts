export function parsePriceToCents(displayedPrice: string): number {
  const match = /^\$(\d+)\.(\d{2})$/.exec(displayedPrice.trim());
  if (!match) {
    throw new Error(`Invalid monetary value: "${displayedPrice}"`);
  }

  const cents = Number(match[1]) * 100 + Number(match[2]);
  if (!Number.isSafeInteger(cents)) {
    throw new Error(`Monetary value is outside the safe integer range: "${displayedPrice}"`);
  }

  return cents;
}
