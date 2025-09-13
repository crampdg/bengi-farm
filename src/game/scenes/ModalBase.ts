import Phaser from "phaser";

export default class ModalBase extends Phaser.Scene {
  private titleText!: Phaser.GameObjects.Text;
  constructor(key: string, private title: string) { super(key); }

  create() {
    const w = 400, h = 240;
    // dim bg
    this.add.rectangle(w/2, h/2, w, h, 0x000000, 0.6);
    // panel
    const panel = this.add.rectangle(w/2, h/2, w-40, h-40, 0x000000, 0.85);
    panel.setStrokeStyle(1, 0xffffff, 0.8);
    this.titleText = this.add.text(w/2, 22, this.title, {
      fontFamily: "monospace", fontSize: "12px", color: "#ffffff"
    }).setOrigin(0.5, 0.5);

    // close button
    const close = this.add.text(w - 36, 22, "[X]", {
      fontFamily: "monospace", fontSize: "12px", color: "#ffffff"
    }).setInteractive({ useHandCursor: true }).setOrigin(0.5);
    close.on("pointerdown", () => this.scene.stop());
  }
}
