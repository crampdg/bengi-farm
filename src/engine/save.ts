import { SaveState, Goal } from "./types";
import { todayStr } from "./util";

const SAVE_KEY = "bengis_farm_save_v1";

export function newSave(): SaveState {
  const goals: Goal[] = [
    { id: "g1", name: "MAcc Study", type: "indefinite", startDate: todayStr(), dailyMinMinutes: 30, hoursPerDay: 2, endDate: null, isActive: true },
  ];
  return {
    version: 1, goals, recordsByDate: {}, ledger: [],
    prestige: { points: 0, count: 0, history: [], lastResetTs: null },
    itemsOwned: {}, helpersUnlocked: {}, lastComputedDate: todayStr(),
  };
}

export function loadSave(): SaveState {
  try { const raw = localStorage.getItem(SAVE_KEY); return raw ? (JSON.parse(raw) as SaveState) : newSave(); }
  catch { return newSave(); }
}

export function writeSave(s: SaveState) { localStorage.setItem(SAVE_KEY, JSON.stringify(s)); }
