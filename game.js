const config = {
  type: Phaser.AUTO,
  width: 800,
  height: 450,
  backgroundColor: "#1b263b",
  scene: { create, update }
};

new Phaser.Game(config);

function create() {
  this.add.text(20, 20, "Booted ✅ Next: character select!", {
    fontFamily: "system-ui, -apple-system, Segoe UI, Roboto, Arial",
    fontSize: "20px",
    color: "#e0fbfc"
  });
}

function update() {}
