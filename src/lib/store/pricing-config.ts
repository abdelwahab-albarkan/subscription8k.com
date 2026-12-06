export interface ClientPlanOption {
  durationMonths: 3 | 6 | 12;
  durationLabel: string;
  accounts: 1 | 2 | 3 | 4;
  priceUsd: number;
  badge?: string;
}

export const CLIENT_IPTV_PLANS: ClientPlanOption[] = [
  // 3 MONTHS
  { durationMonths: 3, durationLabel: "3 Months", accounts: 1, priceUsd: 39.99 },
  { durationMonths: 3, durationLabel: "3 Months", accounts: 2, priceUsd: 59.99, badge: "Popular" },
  { durationMonths: 3, durationLabel: "3 Months", accounts: 3, priceUsd: 79.99 },
  { durationMonths: 3, durationLabel: "3 Months", accounts: 4, priceUsd: 99.99 },
  // 6 MONTHS
  { durationMonths: 6, durationLabel: "6 Months", accounts: 1, priceUsd: 56.99 },
  { durationMonths: 6, durationLabel: "6 Months", accounts: 2, priceUsd: 84.99, badge: "Popular" },
  { durationMonths: 6, durationLabel: "6 Months", accounts: 3, priceUsd: 109.99 },
  { durationMonths: 6, durationLabel: "6 Months", accounts: 4, priceUsd: 134.99 },
  // 12 MONTHS
  { durationMonths: 12, durationLabel: "12 Months", accounts: 1, priceUsd: 79.99 },
  { durationMonths: 12, durationLabel: "12 Months", accounts: 2, priceUsd: 119.99, badge: "Best Value" },
  { durationMonths: 12, durationLabel: "12 Months", accounts: 3, priceUsd: 149.99 },
  { durationMonths: 12, durationLabel: "12 Months", accounts: 4, priceUsd: 179.99 },
];

export const RESELLER_OFFER = {
  credits: 10,
  totalMonths: 120,
  totalYears: 10,
  priceUsd: 300.0,
  currency: "USD",
};
