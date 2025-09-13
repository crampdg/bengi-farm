export const todayStr = () => new Date().toISOString().slice(0, 10);
export const clamp = (n: number, a: number, b: number) => Math.max(a, Math.min(b, n));
export function daysBetween(aStr: string, bStr: string) {
  const a = new Date(aStr + "T00:00:00"); const b = new Date(bStr + "T00:00:00");
  return Math.floor((b.getTime() - a.getTime()) / 86400000);
}
export function formatNum(n: number) {
  if (n < 1000) return String(Math.floor(n));
  if (n < 1e6) return (n / 1e3).toFixed(1) + "k";
  if (n < 1e9) return (n / 1e6).toFixed(1) + "M";
  return (n / 1e9).toFixed(1) + "B";
}
