export const usd = (n: number) => new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(n);
export const num = (n: number) => new Intl.NumberFormat("en-US").format(n);

export const RATE = 7.9;
export const TERMS = [24, 36, 48, 60, 72];
/** Standard loan formula. Everything in whole dollars except the monthly payment, which is rounded up. */
export function loan(price: number, deposit: number, months: number, yearlyRate = RATE) {
  const down = Math.min(Math.max(0, deposit), price);
  const borrowed = price - down;
  const r = yearlyRate / 1200;
  const monthly = borrowed === 0 ? 0 : r === 0 ? borrowed / months : (borrowed * r) / (1 - (1 + r) ** -months);
  const pay = Math.ceil(monthly);
  return { borrowed, monthly: pay, total: down + pay * months, interest: Math.max(0, pay * months - borrowed) };
}
