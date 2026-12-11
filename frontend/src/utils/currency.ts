import type { OfferItem, QuoteSettings } from '../types/offer';

export function round2(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

export function getDisplayMultiplier(settings: QuoteSettings): number {
  const vat = settings.vatMode === 'brutto' ? 1.23 : 1;
  const currency = settings.currency === 'EUR' ? settings.eurRate : 1;
  return vat * currency;
}

export function formatMoney(amountNettoPln: number, settings: QuoteSettings): string {
  const converted = round2(amountNettoPln * getDisplayMultiplier(settings));
  const symbol = settings.currency === 'EUR' ? '€' : 'zł';
  return `${converted.toLocaleString('pl-PL', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })} ${symbol}`;
}

export function calculateOfferTotalNetto(
  items: OfferItem[],
  customOrderValue = 0
): number {
  const itemsSum = items.reduce((sum, item) => sum + (item.totalPrice || 0), 0);
  return round2(itemsSum + (customOrderValue || 0));
}