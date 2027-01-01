const money = new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 });
const compactMoney = new Intl.NumberFormat('en-US', { notation: 'compact', maximumFractionDigits: 2 });
const day = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short' });

export const formatMoney = (amount: number): string => `₴${money.format(amount)}`;
export const formatShortMoney = (amount: number): string => `₴${compactMoney.format(amount)}`;
export const formatDay = (time: number): string => day.format(time);
export const formatPower = (watts: number): string => `${(watts / 1000).toLocaleString('en-US')} kW`;
