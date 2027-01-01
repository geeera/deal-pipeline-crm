import { DAY, type Deal, type StageId } from './model';

type Row = readonly [customer: string, city: string, watts: number, price: number | null, stage: StageId, quiet: number, note: string];

const rows: readonly Row[] = [
  ['Iryna Melnyk', 'Bucha', 5_400, null, 'new', 0, 'Asked on the website for a system with a battery'],
  ['Cafe Zernyna', 'Lviv', 12_000, null, 'new', 1, 'Called back, wants to cover the daytime load'],
  ['Petro Savchuk', 'Obukhiv', 6_500, null, 'new', 5, 'Left a voice message'],
  ['Kindergarten No. 8', 'Irpin', 20_000, 740_000, 'survey', 2, 'Survey booked for Tuesday'],
  ['Oksana Bilyk', 'Brovary', 8_200, null, 'survey', 9, 'Waiting for photos of the roof'],
  ['Farm Dzherelo', 'Uman', 48_000, 1_690_000, 'offer', 1, 'Offer sent with two inverter options'],
  ['Andrii Koval', 'Vyshneve', 7_000, 268_000, 'offer', 8, 'Asked for a discount'],
  ['Hotel Yavir', 'Yaremche', 30_000, 1_120_000, 'offer', 3, 'Owner compares us with another company'],
  ['Maryna Tkach', 'Boiarka', 10_000, 356_000, 'contract', 2, 'Contract is with their lawyer'],
  ['Bakery Kolos', 'Fastiv', 15_000, 548_000, 'contract', 4, 'Advance invoice sent'],
  ['Serhii Lysenko', 'Vasylkiv', 5_000, 189_000, 'won', 3, 'Advance received, crew booked'],
  ['Clinic Aster', 'Bila Tserkva', 25_000, 905_000, 'won', 6, 'Installed and connected'],
];

/** Made-up customers, dated relative to today so that the quiet deals stay quiet. */
export const createSampleDeals = (now: number): Deal[] =>
  rows.map(([customer, city, watts, price, stage, quiet, note], index) => ({
    id: `deal-${index + 1}`, customer, city, watts, price, stage, lostBecause: null,
    activities: [
      { at: now - quiet * DAY - 3_600_000, text: note },
      { at: now - (quiet + 4) * DAY, text: 'Deal created' },
    ],
  }));
