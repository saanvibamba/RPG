const W = 800, H = 450;

// Save customization here
const playerConfig = {
  gender: "female",     // "female" | "male"
  skin: 0xf1c27d,       // hex colors
  hair: 0x2f2f2f,
  shirt: 0x3a86ff
};

const config = {
  type: Phaser.AUTO,
  width: W,
  height: H,
  backgroundColor: "#1b263b",
  scene: [MenuScene, GameScene]
};

new Phaser.Game(config);

function MenuScene() {
  Phaser.Scene.call(this, { key: "MenuScene" });
}
MenuScene.prototype = Object.create(Phaser.Scene.prototype);
MenuScene.prototype.constructor = MenuScene;

MenuScene.prototype.create = function () {
  this.add.text(24, 20, "Character Creator", uiTitle());

  const hint = this.add.text(24, 55,
    "Choose gender + colors. Then press ENTER to start.",
    uiText()
  );

  // Buttons (text-based, super simple)
  const genderLabel = this.add.text(24, 100, "Gender:", uiText());
  const femaleBtn = makeButton(this, 120, 96, "Female", () => setGender("female"));
  const maleBtn   = makeButton(this, 220, 96, "Male",   () => setGender("male"));

  this.add.text(24, 150, "Skin:", uiText());
  makeButton(this, 120, 146, "Prev", () => cycleColor("skin", -1));
  makeButton(this, 200, 146, "Next", () => cycleColor("skin",  1));

  this.add.text(24, 200, "Hair:", uiText());
  makeButton(this, 120, 196, "Prev", () => cycleColor("hair", -1));
  makeButton(this, 200, 196, "Next", () => cycleColor("hair",  1));

  this.add.text(24, 250, "Shirt:", uiText());
  makeButton(this, 120, 246, "Prev", () => cycleColor("shirt", -1));
  makeButton(this, 200, 246, "Next", () => cycleColor("shirt",  1));

  // Preview character
  const previewTitle = this.add.text(520, 90, "Preview", uiText());
  const preview = new AvatarPreview(this, 590, 230, playerConfig);

  // Update preview when config changes
  this.events.on("configChanged", () => preview.redraw(playerConfig));

  // ENTER to start
  this.input.keyboard.on("keydown-ENTER", () => {
    this.scene.start("GameScene", { playerConfig });
  });

  // Internal helpers
  const skinPalette  = [0xffdbac, 0xf1c27d, 0xe0ac69, 0xc68642, 0x8d5524];
  const hairPalette  = [0x2f2f2f, 0x6f4e37, 0xd4af37, 0xa0522d, 0x8b0000];
  const shirtPalette = [0x3a86ff, 0x8338ec, 0xff006e, 0x06d6a0, 0xffbe0b];

  const palettes = { skin: skinPalette, hair: hairPalette, shirt: shirtPalette };

  function setGender(g) {
    playerConfig.gender = g;
    this.events.emit("configChanged");
  }

  function cycleColor(key, dir) {
    const arr = palettes[key];
    const idx = arr.indexOf(playerConfig[key]);
    const next = (idx + dir + arr.length) % arr.length;
    playerConfig[key] = arr[next];
    this.events.emit("configChanged");
  }

  // Bind correct `this` for helpers
  setGender = setGender.bind(this);
  cycleColor = cycleColor.bind(this);
};

/** ---------------- GAME SCENE ---------------- **/
function GameScene() {
  Phaser.Scene.call(this, { key: "GameScene" });
}
GameScene.prototype = Object.create(Phaser.Scene.prototype);
GameScene.prototype.constructor = GameScene;

GameScene.prototype.init = function (data) {
  this.playerConfig = data.playerConfig || playerConfig;
};

GameScene.prototype.create = function () {
  this.add.text(20, 20, "Game Scene ✅ (WASD / arrows to move)\nESC to go back",
    uiText()
  );

  // Make player avatar with customization
  this.player = new AvatarPreview(this, 100, 200, this.playerConfig, true);

  // Movement
  this.cursors = this.input.keyboard.createCursorKeys();
  this.wasd = this.input.keyboard.addKeys("W,A,S,D");

  this.input.keyboard.on("keydown-ESC", () => {
    this.scene.start("MenuScene");
  });
};

GameScene.prototype.update = function () {
  const speed = 3;

  let vx = 0, vy = 0;
  if (this.cursors.left.isDown || this.wasd.A.isDown) vx = -speed;
  if (this.cursors.right.isDown || this.wasd.D.isDown) vx = speed;
  if (this.cursors.up.isDown || this.wasd.W.isDown) vy = -speed;
  if (this.cursors.down.isDown || this.wasd.S.isDown) vy = speed;

  this.player.container.x += vx;
  this.player.container.y += vy;
};

/** ---------------- AVATAR DRAWING ---------------- **/
function AvatarPreview(scene, x, y, cfg, movable = false) {
  this.scene = scene;
  this.container = scene.add.container(x, y);

  // If movable, give it a subtle shadow and scale
  this.container.setScale(movable ? 1.2 : 1.0);

  this.redraw(cfg);
}

AvatarPreview.prototype.redraw = function (cfg) {
  // Clear old parts
  this.container.removeAll(true);

  // Simple “chibi” body made of shapes
  const g = this.scene.add.graphics();

  // Body
  g.fillStyle(cfg.shirt, 1);
  g.fillRoundedRect(-18, -5, 36, 42, 8);

  // Head (skin)
  g.fillStyle(cfg.skin, 1);
  g.fillCircle(0, -30, 18);

  // Hair
  g.fillStyle(cfg.hair, 1);
  g.fillCircle(0, -38, 18);        // top hair
  g.fillRect(-18, -38, 36, 10);    // fringe

  // Gender indicator (just for now; later you'll use sprites)
  if (cfg.gender === "female") {
    g.lineStyle(3, 0xffc8dd, 1);
    g.strokeCircle(0, -30, 22);
  } else {
    g.lineStyle(3, 0xaad8ff, 1);
    g.strokeRect(-24, -54, 48, 48);
  }

  // Eyes
  g.fillStyle(0x0b0f19, 1);
  g.fillCircle(-6, -32, 2.5);
  g.fillCircle(6, -32, 2.5);

  // Add to container
  this.container.add(g);
};

/** ---------------- UI HELPERS ---------------- **/
function uiTitle() {
  return {
    fontFamily: "system-ui, -apple-system, Segoe UI, Roboto, Arial",
    fontSize: "28px",
    color: "#e0fbfc"
  };
}
function uiText() {
  return {
    fontFamily: "system-ui, -apple-system, Segoe UI, Roboto, Arial",
    fontSize: "16px",
    color: "#e0fbfc",
    wordWrap: { width: 760 }
  };
}

function makeButton(scene, x, y, label, onClick) {
  const btn = scene.add.text(x, y, `[ ${label} ]`, {
    fontFamily: "system-ui, -apple-system, Segoe UI, Roboto, Arial",
    fontSize: "16px",
    color: "#ffd166"
  })
  .setInteractive({ useHandCursor: true })
  .on("pointerdown", onClick);

  return btn;
}
