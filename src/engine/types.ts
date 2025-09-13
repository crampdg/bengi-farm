export type GoalType = "deadline" | "indefinite";
export interface Goal {
  id: string; name: string; type: GoalType; startDate: string;
  dailyMinMinutes: number; deadlineDate?: string; totalHours?: number;
  hoursPerDay?: number; endDate?: string | null; isActive: boolean;
}
export type LedgerEntry =
  | { date: string; type: "item"; key: string; amount: number; cost: number; ts: number }
  | { date: string; type: "helper_unlock"; key: string; cost: number; ts: number }
  | { date: string; type: "prestige"; points: number; ts: number }
  | { date: string; type: "other"; ts: number; note?: string; cost?: number };

export interface SaveState {
  version: number;
  goals: Goal[];
  recordsByDate: Record<string, Record<string, number>>;
  ledger: LedgerEntry[];
  prestige: { points: number; count: number; history: Array<{ ts: number; points: number }>; lastResetTs: number | null };
  itemsOwned: Record<string, number>;
  helpersUnlocked: Record<string, boolean>;
  lastComputedDate: string;
}
