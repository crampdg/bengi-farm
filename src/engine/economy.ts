import { SaveState, Goal } from "./types";
import { BASE_PER_MIN, F_MIN, F_GOAL_BASE, F_DOUBLE_BASE, BF_HELPERS, BF_ITEMS } from "./constants";
import { daysBetween, todayStr } from "./util";

export const prestigeMultiplier = (p: SaveState["prestige"]) => 1 + 0.02 * (p?.points || 0);

export const currentMultiplicative = (save: SaveState) =>
  BF_HELPERS.reduce((m, h) => (save.helpersUnlocked?.[h.key] ? m * h.start : m), 1);

export const currentFlat = (save: SaveState) =>
  BF_ITEMS.reduce((sum, it) => sum + (save.itemsOwned?.[it.key] || 0) * it.lp, 1000); // base 1000

export const currentRate = (save: SaveState) =>
  currentFlat(save) * currentMultiplicative(save) * prestigeMultiplier(save.prestige);

export const itemCost = (key: string, owned: number) => {
  const it = BF_ITEMS.find(i => i.key === key)!;
  return Math.floor(it.base * Math.pow(it.growth, owned));
};
export const helperCost = (key: string) => BF_HELPERS.find(h => h.key === key)!.unlock;

export function requiredMinutesForDate(goal: Goal, date: string): number {
  if (!goal.isActive) return 0;
  if (goal.type === "indefinite") return Math.floor((goal.hoursPerDay || 0) * 60);
  const daysLeft = Math.max(1, daysBetween(date, goal.deadlineDate!));
  const remainingHours = Math.max(0, goal.totalHours || 0);
  return Math.ceil((remainingHours * 60) / daysLeft);
}

export function dailyBonusForGoal(goal: Goal, date: string, mins: number): number {
  const d = goal.dailyMinMinutes || 0;
  const r = requiredMinutesForDate(goal, date) || 0;
  const minuteValue = BASE_PER_MIN * (mins || 0);
  let tierMult = 1.0;
  if (mins >= d) tierMult *= F_MIN;
  if (r > 0) {
    const ratio = mins / r;
    if (ratio >= 2.0) tierMult *= F_DOUBLE_BASE * (r / 60);
    else if (ratio >= 1.0) tierMult *= F_GOAL_BASE * (r / 60);
  }
  return minuteValue * tierMult;
}

export function dailyBonusAllGoals(save: SaveState, date: string): number {
  const rec = save.recordsByDate?.[date] || {};
  return save.goals.reduce((acc, g) => acc + dailyBonusForGoal(g, date, rec[g.id] || 0), 0);
}

function anyGoalMetMin(save: SaveState, date: string): boolean {
  const rec = save.recordsByDate?.[date] || {};
  return save.goals.some(g => (rec[g.id] || 0) >= (g.dailyMinMinutes || 0));
}

// deterministic recompute of bonuses through yesterday
export function recomputeThroughYesterday(save: SaveState, today: string = todayStr()) {
  const start = save.lastComputedDate || today;
  const days = Math.max(0, daysBetween(start, today));
  let bank = 0, streak = 0;
  for (let i = 0; i < days; i++) {
    const d = new Date(start + "T00:00:00"); d.setDate(d.getDate() + i);
    const dd = d.toISOString().slice(0, 10);
    bank += dailyBonusAllGoals(save, dd);
    streak = anyGoalMetMin(save, dd) ? (streak + 1) : 0;
  }
  return { bankUpToYesterday: bank, streak };
}
