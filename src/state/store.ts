import { SaveState } from "../engine/types";
import { loadSave, writeSave } from "../engine/save";

let _save: SaveState = loadSave();

export function getSave() { return _save; }
export function setSave(s: SaveState) { _save = s; writeSave(_save); }
export function mutateSave(mut: (s: SaveState) => void) { mut(_save); writeSave(_save); }
