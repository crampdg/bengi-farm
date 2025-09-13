import ModalBase from "./ModalBase";
import { BF_ITEMS } from "../../engine/constants";
import { getSave, mutateSave } from "../../state/store";
import { currentRate, recomputeThroughYesterday, itemCost } from "../../engine/economy";
import { formatNum } from "../../engine/util";

export default class ShopScene extends ModalBase {
  constructor() { super("Shop", "Sha's Shop"); }
  create() {
    super.create();
    const save = getSave();
    let y = 70;

    BF_ITEMS.slice(0, 6).forEach((it) => {
      const owned = save.itemsOwned[it.key] || 0;
      let cost = itemCost(it.key, owned);

      const line = this.add.text(40, y, `${it.name} +${it.lp}/day  Owned:${owned}  Cost:${formatNum(cost)}`, {
        fontFamily: "monospace", fontSize: "10px", color: "#fff"
      });

      const btn = this.add.text(300, y, "[Buy]", { fontFamily: "monospace", fontSize: "10px", color: "#fff" })
        .setInteractive({ useHandCursor: true });

      btn.on("pointerdown", () => {
        const now = new Date(); const today = now.toISOString().slice(0,10);
        const { bankUpToYesterday } = recomputeThroughYesterday(save, today);
        const dayFrac = (now.getTime() - new Date(today+"T00:00:00").getTime()) / 86400000;
        const bank = Math.floor(bankUpToYesterday + currentRate(save) * dayFrac);
        if (bank < cost) return;

        mutateSave(s => {
          s.ledger.push({ date: today, type: "item", key: it.key, amount: 1, cost, ts: Date.now() });
          s.itemsOwned[it.key] = (s.itemsOwned[it.key] || 0) + 1;
        });

        const newOwned = (getSave().itemsOwned[it.key] || 0);
        cost = itemCost(it.key, newOwned);
        line.setText(`${it.name} +${it.lp}/day  Owned:${newOwned}  Cost:${formatNum(cost)}`);
      });

      y += 16;
    });
  }
}
