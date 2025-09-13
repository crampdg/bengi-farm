// src/main.ts
import Phaser from "phaser";

import FarmScene from "./game/scenes/FarmScene";
import CalendarScene from "./game/scenes/CalendarScene";
import GoalsScene from "./game/scenes/GoalsScene";
import ShopScene from "./game/scenes/ShopScene";
import HelpersScene from "./game/scenes/HelpersScene";
import SaveLoadScene from "./game/scenes/SaveLoadScene";

const config: Phaser.Types.Core.GameConfig = {
  type: Phaser.AUTO,
  parent: "app",
  width: 400,
  height: 240,
  backgroundColor: "#8dd0ff",
  render: { pixelArt: true, antialias: false, roundPixels: true },
  scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.NO_CENTER },
  input: { keyboard: true }, // optional: quiets TS about keyboard
  scene: [FarmScene, CalendarScene, GoalsScene, ShopScene, HelpersScene, SaveLoadScene],
  physics: { default: "arcade" },
};

new Phaser.Game(config);

if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker
      .register("/service-worker.js")
      .catch((err) => console.error("SW reg failed:", err));
  });
}
