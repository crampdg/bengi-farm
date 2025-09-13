import Phaser from "phaser";
import { getSave } from "../../state/store";
import { currentRate, recomputeThroughYesterday } from "../../engine/economy";
import { formatNum } from "../../engine/util";

export default class FarmScene extends Phaser.Scene {
  private flame!: Phaser.GameObjects.Rectangle;
  private rateText!: Phaser.GameObjects.Text;
  private bankText!: Phaser.GameObjects.Text;
  private streakText!: Phaser.GameObjects.Text;

  constructor(){ super("Farm"); }

  create() {
    // island
    const g = this.add.graphics();
    g.fillStyle(0x76c442, 1).fillRoundedRect(40, 120, 320, 40, 8);
    g.fillStyle(0x7a4d2a, 1).fillRoundedRect(60, 150, 280, 50, 8);

    // bengi + campfire
    const bengi = this.add.rectangle(180, 155, 16, 16, 0x2b2e83).setOrigin(0.5);
    this.add.rectangle(bengi.x - 3, bengi.y - 8, 4, 4, 0xffffff).setOrigin(0.5);
    const base = this.add.rectangle(220, 162, 10, 4, 0x603813).setOrigin(0.5);
    this.flame = this.add.rectangle(base.x, base.y - 6, 6, 6, 0xff9933).setOrigin(0.5);
    this.tweens.add({ targets: this.flame, y: base.y - 7, duration: 400, yoyo: true, repeat: -1 });

    this.add.text(200, 8, "Bengi's Farm", { fontFamily: "monospace", fontSize: "8px", color: "#ffffff" }).setOrigin(0.5, 0);
    
    
    // under the title + UI texts in create()
    const saveBtn = this.add.text(10, 8, "[Save/Load]", { fontFamily: "monospace", fontSize: "8px", color: "#ffffff" })
      .setInteractive({ useHandCursor: true });
    saveBtn.on("pointerdown", () => this.scene.launch("SaveLoad"));

    // UI
    this.rateText = this.add.text(200, 18, "Rate: ...", { fontFamily: "monospace", fontSize: "8px", color: "#ffffff" }).setOrigin(0.5, 0);
    this.bankText = this.add.text(200, 28, "Bank: ...", { fontFamily: "monospace", fontSize: "8px", color: "#ffffff" }).setOrigin(0.5, 0);
    this.streakText = this.add.text(200, 38, "Streak: ...", { fontFamily: "monospace", fontSize: "8px", color: "#ffffff" }).setOrigin(0.5, 0);

    // corner buttons
    this.makeCornerButton(40, 20, "Calendar", "Calendar");
    this.makeCornerButton(360, 20, "Goals", "Goals");
    this.makeCornerButton(54, 220, "Sha's Shop", "Shop");
    this.makeCornerButton(346, 220, "Logie's Stand", "Helpers");

    // tick UI every 500ms
    this.time.addEvent({ delay: 500, loop: true, callback: () => this.updateUiTick() });
    this.updateUiTick();

    // --- keyboard shortcuts ---
    this.input.keyboard?.on("keydown-S", () => this.scene.launch("SaveLoad"));
    this.input.keyboard?.on("keydown-L", () => this.scene.launch("SaveLoad"));
    this.input.keyboard?.on("keydown-C", () => this.scene.launch("Calendar"));
    this.input.keyboard?.on("keydown-G", () => this.scene.launch("Goals"));

  }

  private makeCornerButton(x: number, y: number, label: string, sceneKey: string) {
    const border = this.add.rectangle(x, y, 80, 16).setOrigin(0.5);
    (border as any).setStrokeStyle?.(1, 0xffffff, 0.8);
    this.add.rectangle(x, y, 80, 16, 0x000000, 0.35).setOrigin(0.5);
    this.add.text(x, y - 6, label, { fontFamily: "monospace", fontSize: "8px", color: "#ffffff" }).setOrigin(0.5, 0);
    this.add.zone(x, y, 80, 16).setOrigin(0.5).setInteractive({ useHandCursor: true }).on("pointerdown", () => this.scene.launch(sceneKey));
  }

  private updateUiTick() {
    const save = getSave();
    const now = new Date();
    const today = now.toISOString().slice(0, 10);
    const { bankUpToYesterday, streak } = recomputeThroughYesterday(save, today);

    const msSinceMidnight = now.getTime() - new Date(today + "T00:00:00").getTime();
    const dayFrac = msSinceMidnight / 86400000;
    const rate = currentRate(save);
    const spendsToday = save.ledger.filter(e => (e as any).date === today).reduce((a, e: any) => a + (e.cost || 0), 0);
    const bank = Math.max(0, Math.floor(bankUpToYesterday + rate * dayFrac - spendsToday));

    this.rateText.setText(`Rate: ${formatNum(rate)} LP/day`);
    this.bankText.setText(`Bank: ${formatNum(bank)} LP`);
    this.streakText.setText(`Streak: ${streak}`);

    // campfire by streak
    const tier = streak === 0 ? 0 : streak <= 3 ? 1 : streak <= 7 ? 2 : 3;
    const colors = [0x444444, 0xffa040, 0xffcc33, 0xffee77];
    this.flame.fillColor = colors[tier];
    this.flame.width = 6 + tier * 2;
    this.flame.height = 6 + tier * 2;
  }
}
