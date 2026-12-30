import { Currency } from './types';

export const USD_EXCHANGE_RATE = Number(process.env.NEXT_PUBLIC_USD_RATE || 93.65);

export function inrToUsd(priceInr: number): number {
  return Math.round((priceInr / USD_EXCHANGE_RATE) * 100) / 100;
}

export function formatPrice(priceInr: number, currency: Currency): string {
  if (currency === 'USD') {
    const usd = inrToUsd(priceInr);
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(usd);
  }

  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(priceInr);
}
