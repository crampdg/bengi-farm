import ModalBase from "./ModalBase";
import { getSave, setSave } from "../../state/store";

export default class SaveLoadScene extends ModalBase {
  constructor() { super("SaveLoad", "Save / Load"); }

  create() {
    super.create();

    // Export
    const exportBtn = this.add.text(200, 120, "[Export JSON]", {
      fontFamily: "monospace", fontSize: "12px", color: "#fff"
    }).setOrigin(0.5).setInteractive({ useHandCursor: true });

    exportBtn.on("pointerdown", () => {
      const blob = new Blob([JSON.stringify(getSave(), null, 2)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a"); a.href = url; a.download = "bengis_farm_save.json"; a.click();
      URL.revokeObjectURL(url);
    });

    // Import
    const importBtn = this.add.text(200, 150, "[Import JSON]", {
      fontFamily: "monospace", fontSize: "12px", color: "#fff"
    }).setOrigin(0.5).setInteractive({ useHandCursor: true });

    importBtn.on("pointerdown", () => {
      const input = document.createElement("input");
      input.type = "file"; input.accept = "application/json";
      input.onchange = () => {
        const file = input.files?.[0]; if (!file) return;
        const reader = new FileReader();
        reader.onload = () => {
          try {
            const data = JSON.parse(String(reader.result));
            setSave(data);
            this.add.text(200, 180, "Imported ✓", { fontFamily: "monospace", fontSize: "10px", color: "#0f0" }).setOrigin(0.5);
          } catch {
            this.add.text(200, 180, "Import failed", { fontFamily: "monospace", fontSize: "10px", color: "#f66" }).setOrigin(0.5);
          }
        };
        reader.readAsText(file);
      };
      input.click();
    });
  }
}
