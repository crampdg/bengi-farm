import ModalBase from "./ModalBase";
import { BF_HELPERS } from "../../engine/constants";
import { getSave, mutateSave } from "../../state/store";
import { currentRate, recomputeThroughYesterday, helperCost } from "../../engine/economy";
import { formatNum } from "../../engine/util";

export default class HelpersScene extends ModalBase {
  constructor() { super("Helpers", "Logie's Stand"); }
  create() {
    super.create();
    const save = getSave();
    let y = 70;

    BF_HELPERS.slice(0, 6).forEach(h => {
      const has = !!save.helpersUnlocked[h.key];
      const line = this.add.text(40, y, `${h.name} ×${h.start.toFixed(2)}  ${has ? "Unlocked" : "Cost:" + formatNum(helperCost(h.key))}`, {
        fontFamily: "monospace", fontSize: "10px", color: "#fff"
      });

      const btn = this.add.text(300, y, has ? "[✓]" : "[Unlock]", { fontFamily: "monospace", fontSize: "10px", color: "#fff" })
        .setInteractive({ useHandCursor: true });

      btn.on("pointerdown", () => {
        if (getSave().helpersUnlocked[h.key]) return;
        const now = new Date(); const today = now.toISOString().slice(0,10);
        const { bankUpToYesterday } = recomputeThroughYesterday(getSave(), today);
        const dayFrac = (now.getTime() - new Date(today+"T00:00:00").getTime()) / 86400000;
        const bank = Math.floor(bankUpToYesterday + currentRate(getSave()) * dayFrac);
        const cost = helperCost(h.key);
        if (bank < cost) return;

        mutateSave(s => {
          s.ledger.push({ date: today, type: "helper_unlock", key: h.key, cost, ts: Date.now() });
          s.helpersUnlocked[h.key] = true;
        });
        line.setText(`${h.name} ×${h.start.toFixed(2)}  Unlocked`);
        btn.setText("[✓]");
      });

      y += 16;
    });
  }
}
