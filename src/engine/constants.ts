export const BASE_PER_MIN = 40;
export const F_MIN = 1.25;
export const F_GOAL_BASE = 2.5;
export const F_DOUBLE_BASE = 5.0;

export type ItemDef = { key: string; name: string; lp: number; base: number; growth: number };
export const BF_ITEMS: ItemDef[] = [
  { key: "goldfish", name: "Goldfish", lp: 20, base: 100, growth: 1.10 },
  { key: "icecream", name: "Ice cream", lp: 60, base: 400, growth: 1.11 },
  { key: "msg", name: "MSG Crackers", lp: 150, base: 1920, growth: 1.12 },
  { key: "pretz", name: "Pretz", lp: 350, base: 4800, growth: 1.13 },
  { key: "milkis", name: "Milkis", lp: 800, base: 11200, growth: 1.14 },
  { key: "ruffles", name: "Ruffles", lp: 1800, base: 24000, growth: 1.15 },
  { key: "bing", name: "Bing hong cha", lp: 4000, base: 51200, growth: 1.15 },
  { key: "celery", name: "Celery", lp: 9000, base: 140000, growth: 1.16 },
  { key: "boba", name: "Strawberry Milk Foam Boba Tea", lp: 20000, base: 300000, growth: 1.16 },
  { key: "smiski", name: "Smiski", lp: 45000, base: 700000, growth: 1.17 },
  { key: "pillow", name: "Pillow", lp: 100000, base: 1600000, growth: 1.17 },
  { key: "soju", name: "Soju", lp: 220000, base: 4320000, growth: 1.19 },
  { key: "blanket", name: "Blanket", lp: 500000, base: 9600000, growth: 1.19 },
  { key: "blind", name: "Blind Box", lp: 1150000, base: 22800000, growth: 1.21 },
];

export type HelperDef = { key: string; name: string; start: number; unlock: number };
export const BF_HELPERS: HelperDef[] = [
  { key: "babee", name: "Babee", start: 1.20, unlock: 12000 },
  { key: "kirby", name: "Kirby", start: 1.22, unlock: 30000 },
  { key: "bbb", name: "BBB", start: 1.25, unlock: 75000 },
  { key: "xmt", name: "Xiao Man Tou", start: 1.30, unlock: 210000 },
  { key: "beebee", name: "Beebee", start: 1.35, unlock: 600000 },
  { key: "rj", name: "RJ", start: 1.40, unlock: 1800000 },
  { key: "stitch", name: "Stitch", start: 1.50, unlock: 4800000 },
  { key: "hootwl", name: "Hootwl", start: 1.65, unlock: 11500000 },
  { key: "ark", name: "Ark", start: 1.85, unlock: 25000000 },
];
