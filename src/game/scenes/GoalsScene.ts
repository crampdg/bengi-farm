import ModalBase from "./ModalBase";
import { getSave, mutateSave } from "../../state/store";
import { todayStr } from "../../engine/util";

export default class GoalsScene extends ModalBase {
  constructor() { super("Goals", "Goals & Progress"); }

  create() {
    super.create();
    this.render();
  }

  private render() {
    const save = getSave();
    let y = 66;

    // Add new goal buttons
    const addIndef = this.add.text(40, y, "[Add Indefinite Goal]", { fontFamily: "monospace", fontSize: "10px", color: "#0ff" })
      .setInteractive({ useHandCursor: true });
    addIndef.on("pointerdown", () => this.addIndefinite());
    const addDeadline = this.add.text(220, y, "[Add Deadline Goal]", { fontFamily: "monospace", fontSize: "10px", color: "#0ff" })
      .setInteractive({ useHandCursor: true });
    addDeadline.on("pointerdown", () => this.addDeadline());
    y += 18;

    // List goals
    const today = todayStr();
    for (const g of save.goals) {
      const rec = save.recordsByDate[today]?.[g.id] || 0;
      const status = g.isActive ? "active" : "inactive";
      const line = this.add.text(40, y, `${g.name} (${status}) – today: ${rec}m`, { fontFamily: "monospace", fontSize: "10px", color: "#fff" });

      // Edit
      const edit = this.add.text(280, y, "[Edit]", { fontFamily: "monospace", fontSize: "10px", color: "#fff" })
        .setInteractive({ useHandCursor: true });
      edit.on("pointerdown", () => this.editGoal(g.id));

      // Toggle active
      const toggle = this.add.text(330, y, g.isActive ? "[Deactivate]" : "[Activate]", {
        fontFamily: "monospace", fontSize: "10px", color: "#fff"
      }).setInteractive({ useHandCursor: true });
      toggle.on("pointerdown", () => {
        mutateSave(s => {
          const gg = s.goals.find(x => x.id === g.id)!; gg.isActive = !gg.isActive;
        });
        this.scene.restart();
      });

      y += 16;
    }
  }

  private addIndefinite() {
    const name = window.prompt("Goal name?", "New Goal");
    if (!name) return;
    const hpday = Number(window.prompt("Hours per day (e.g. 1.5)?", "1")) || 0;
    const min = Number(window.prompt("Daily minimum minutes (e.g. 30)?", "30")) || 0;
    mutateSave(s => {
      s.goals.push({
        id: "g" + Math.random().toString(36).slice(2, 8),
        name, type: "indefinite", startDate: todayStr(),
        dailyMinMinutes: min, hoursPerDay: hpday, endDate: null, isActive: true
      });
    });
    this.scene.restart();
  }

  private addDeadline() {
    const name = window.prompt("Goal name?", "Deadline Goal");
    if (!name) return;
    const totalH = Number(window.prompt("Total hours needed (e.g. 20)?", "20")) || 0;
    const deadline = window.prompt("Deadline (YYYY-MM-DD)?", todayStr());
    const min = Number(window.prompt("Daily minimum minutes (e.g. 30)?", "30")) || 0;
    mutateSave(s => {
      s.goals.push({
        id: "g" + Math.random().toString(36).slice(2, 8),
        name, type: "deadline", startDate: todayStr(),
        totalHours: totalH, deadlineDate: deadline || todayStr(),
        dailyMinMinutes: min, isActive: true
      });
    });
    this.scene.restart();
  }

  private editGoal(goalId: string) {
    const save = getSave();
    const g = save.goals.find(x => x.id === goalId)!;
    const newName = window.prompt("Name", g.name) || g.name;
    const newMin = Number(window.prompt("Daily min minutes", String(g.dailyMinMinutes))) || g.dailyMinMinutes;
    if (g.type === "indefinite") {
      const newHpD = Number(window.prompt("Hours per day", String(g.hoursPerDay || 0))) || (g.hoursPerDay || 0);
      mutateSave(s => {
        const gg = s.goals.find(x => x.id === goalId)!;
        gg.name = newName; gg.dailyMinMinutes = newMin; gg.hoursPerDay = newHpD;
      });
    } else {
      const newTotal = Number(window.prompt("Total hours", String(g.totalHours || 0))) || (g.totalHours || 0);
      const newDeadline = window.prompt("Deadline (YYYY-MM-DD)", g.deadlineDate || "") || (g.deadlineDate || "");
      mutateSave(s => {
        const gg = s.goals.find(x => x.id === goalId)!;
        gg.name = newName; gg.dailyMinMinutes = newMin; gg.totalHours = newTotal; gg.deadlineDate = newDeadline;
      });
    }
    this.scene.restart();
  }
}
