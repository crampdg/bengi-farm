import ModalBase from "./ModalBase";
import { getSave, mutateSave } from "../../state/store";
import { todayStr } from "../../engine/util";

function pad(n: number) { return n < 10 ? "0" + n : "" + n; }
function ymd(y: number, m: number, d: number) { return `${y}-${pad(m+1)}-${pad(d)}`; }

export default class CalendarScene extends ModalBase {
  private year!: number;
  private month!: number; // 0..11
  private selectedDate!: string;
  private selectedGoalId!: string;

  private headerText!: Phaser.GameObjects.Text;
  private gridGroup!: Phaser.GameObjects.Group;
  private infoText!: Phaser.GameObjects.Text;

  constructor() { super("Calendar", "Calendar"); }

  create() {
    super.create();
    const save = getSave();

    // init date + goal
    const t = new Date();
    this.year = t.getFullYear();
    this.month = t.getMonth();
    this.selectedDate = todayStr();
    this.selectedGoalId = save.goals[0]?.id;

    // UI header (month + navigation)
    this.headerText = this.add.text(200, 52, "", { fontFamily: "monospace", fontSize: "12px", color: "#fff" }).setOrigin(0.5);
    const prev = this.add.text(60, 52, "< Prev", { fontFamily: "monospace", fontSize: "10px", color: "#fff" }).setInteractive({ useHandCursor: true });
    prev.on("pointerdown", () => { this.shiftMonth(-1); });

    const next = this.add.text(330, 52, "Next >", { fontFamily: "monospace", fontSize: "10px", color: "#fff" }).setInteractive({ useHandCursor: true });
    next.on("pointerdown", () => { this.shiftMonth(1); });

    // goal picker
    this.add.text(40, 70, "Goal:", { fontFamily: "monospace", fontSize: "10px", color: "#fff" });
    const goalNameText = this.add.text(80, 70, "", { fontFamily: "monospace", fontSize: "10px", color: "#0ff" })
      .setInteractive({ useHandCursor: true });
    const cycleGoal = () => {
      const idx = save.goals.findIndex(g => g.id === this.selectedGoalId);
      const nextIdx = (idx + 1) % save.goals.length;
      this.selectedGoalId = save.goals[nextIdx].id;
      goalNameText.setText(save.goals[nextIdx].name);
      this.renderGrid();
      this.updateInfo();
    };
    goalNameText.on("pointerdown", cycleGoal);

    goalNameText.setText(save.goals.find(g => g.id === this.selectedGoalId)?.name || "—");

    // grid + info
    this.gridGroup = this.add.group();
    this.infoText = this.add.text(40, 208, "", { fontFamily: "monospace", fontSize: "10px", color: "#fff" });

    // adjust buttons
    this.addAdjustButtons();

    this.renderHeader();
    this.renderGrid();
    this.updateInfo();
  }

  private shiftMonth(delta: number) {
    this.month += delta;
    if (this.month < 0) { this.month = 11; this.year--; }
    if (this.month > 11) { this.month = 0; this.year++; }
    this.renderHeader();
    this.renderGrid();
  }

  private renderHeader() {
    const monthNames = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
    this.headerText.setText(`${monthNames[this.month]} ${this.year}`);
  }

  private addAdjustButtons() {
    const add = (x: number, label: string, delta: number) => {
      const t = this.add.text(x, 186, label, { fontFamily: "monospace", fontSize: "10px", color: "#fff" })
        .setInteractive({ useHandCursor: true });
      t.on("pointerdown", () => this.bumpMinutes(delta));
      return t;
    };
    add(40,  "[+30m]", +30);
    add(100, "[+60m]", +60);
    add(160, "[-30m]", -30);
    add(220, "[-60m]", -60);
    add(280, "[Clear Day]", -99999);
  }

  private bumpMinutes(delta: number) {
    const save = getSave();
    const gid = this.selectedGoalId;
    if (!gid) return;
    mutateSave(s => {
      s.recordsByDate[this.selectedDate] = s.recordsByDate[this.selectedDate] || {};
      const cur = s.recordsByDate[this.selectedDate][gid] || 0;
      s.recordsByDate[this.selectedDate][gid] = Math.max(0, delta === -99999 ? 0 : cur + delta);
    });
    this.renderGrid();
    this.updateInfo();
  }

  private renderGrid() {
    // clear old
    this.gridGroup.clear(true, true);

    const first = new Date(this.year, this.month, 1);
    const startCol = (first.getDay() + 6) % 7; // make Monday=0
    const daysInMonth = new Date(this.year, this.month + 1, 0).getDate();
    const save = getSave();

    // headers
    const dow = ["Mo","Tu","We","Th","Fr","Sa","Su"];
    dow.forEach((d, i) => {
      this.gridGroup.add(this.add.text(40 + i*48, 88, d, { fontFamily: "monospace", fontSize: "10px", color: "#aaa" }));
    });

    let day = 1;
    for (let r = 0; r < 6; r++) {
      for (let c = 0; c < 7; c++) {
        const x = 40 + c*48, y = 100 + r*22;
        const cell = this.add.rectangle(x + 18, y + 10, 44, 18, 0x000000, 0.3).setOrigin(0,0);
        (cell as any).setStrokeStyle?.(1, 0xffffff, 0.2);
        this.gridGroup.add(cell);

        const idx = r*7 + c;
        if (idx >= startCol && day <= daysInMonth) {
          const d = day;
          const dateStr = ymd(this.year, this.month, d);
          const rec = save.recordsByDate[dateStr]?.[this.selectedGoalId] || 0;

          const dayText = this.add.text(x + 4, y + 2, String(d), {
            fontFamily: "monospace", fontSize: "10px", color: "#fff"
          });

          const minsText = this.add.text(x + 4, y + 10, rec ? `${rec}m` : "", {
            fontFamily: "monospace", fontSize: "10px", color: rec ? "#0f0" : "#888"
          });

          [cell, dayText, minsText].forEach(go => {
            (go as Phaser.GameObjects.GameObject).setInteractive?.({ useHandCursor: true });
            (go as any).on?.("pointerdown", () => {
              this.selectedDate = dateStr;
              this.updateInfo();
              this.highlightSelection(cell);
            });
          });

          this.gridGroup.addMultiple([dayText, minsText]);
          // auto-select today if visible
          if (dateStr === this.selectedDate) this.highlightSelection(cell);

          day++;
        }
      }
    }
  }

  private highlightSelection(cell: Phaser.GameObjects.Rectangle) {
    // remove old highlights
    this.gridGroup.getChildren().forEach((c: any) => {
      if (c.strokeAlpha !== undefined) c.setStrokeStyle(1, 0xffffff, 0.2);
    });
    cell.setStrokeStyle(1, 0x00ffff, 0.9);
  }

  private updateInfo() {
    const save = getSave();
    const g = save.goals.find(x => x.id === this.selectedGoalId);
    const mins = save.recordsByDate[this.selectedDate]?.[this.selectedGoalId] || 0;
    this.infoText.setText(`Selected: ${this.selectedDate}  |  Goal: ${g?.name || "—"}  |  Minutes: ${mins}`);
  }
}
