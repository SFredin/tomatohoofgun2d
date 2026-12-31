import Phaser from "phaser";
import {
  getCurrentStageId,
  getStage,
  setCurrentStageId,
  getNextStageId,
} from "./stages/index.js";
import { stageWaveEdges } from "./stages/stage.js";
import { getScore, addScore, resetScore } from "./score.js";

// Bullet and tomato radii, and the base bounding radius of a normal
// cactus. An enemy's bounding radius is its radius; the bullet-hit
// check uses BULLET_RADIUS + radius and the tomato-touch check uses
// TOMATO_RADIUS + radius.
const BULLET_RADIUS = 8;
const TOMATO_RADIUS = 24;
const BASE_ENEMY_RADIUS = 37;

// Top-down 2D game: a red tomato that moves in four directions with WASD (arrows also work)
// and fires in the direction it is currently moving.

class Main extends Phaser.Scene {
  constructor() {
    super("Main");
  }

  create() {
    const width = this.scale.width;
    const height = this.scale.height;

    // Current Stage (from the Stage manager) provides the stage
    // visuals and the Player's start.
    const stageDef = getStage(getCurrentStageId());
    this.stage = stageDef;
    // Top-down desert stage background (full-screen ground, no sky/horizon), built as a canvas image.
    // Remove any previous stage texture so the scene can re-add it (e.g. after a restart).
    this.textures.removeKey("topDownStage");
    const stageCanvas = stageDef.visuals(width, height);
    this.textures.addCanvas("topDownStage", stageCanvas);
    const stage = this.add.image(0, 0, "topDownStage");
    stage.setOrigin(0, 0); // anchor at the top-left so the stage covers the full canvas
    stage.setDepth(-1); // behind the tomato and its details

    // The player: a red circle (tomato body), at the Stage's start.
    const start = stageDef.playerStart;
    const tomato = this.add.circle(start.x * width, start.y * height, 24, 0xe74c3c);
    this.physics.add.existing(tomato);
    this.player = tomato;
    if (this.player.body) {
      this.player.body.setCollideWorldBounds(true);
    }

    // Simple green stem on top of the tomato (geometric shape placeholder).
    this.stem = this.add.rectangle(tomato.x, tomato.y - 30, 6, 14, 0x27ae60);

    // Simple green leaf on the side of the tomato.
    this.leaf = this.add.rectangle(
      tomato.x + 26,
      tomato.y - 2,
      14,
      6,
      0x2ecc71,
    );

    // Crude gun attached to the tomato (body, barrel, grip).
    // The parts are stored with offsets relative to the tomato anchor;
    // update() rotates and re-positions them around the tomato each frame.
    this.gunParts = this.createGun(start.x * width, start.y * height);
    this.gunAngle = 0; // current gun rotation (radians)

    // Keep the player inside the world.
    this.physics.world.setBounds(0, 0, width, height);

    // Enemies: they enter from the edges of the map and chase the
    // tomato (regular cactuses and bosses).
    this.enemySpeed = 120; // pixels per second
    // Waves: defined by the current Stage (see stageDef.waves).
    this.wave = 0; // index of the current wave
    this.waveStartPending = false; // no next-wave start scheduled yet
    this.spawnWave(this.wave);

    // Score state: each enemy killed gives 100 points.
    // The score is kept in the score module so it survives scene
    // restarts (i.e. when advancing to the next Stage). A full game
    // restart resets it (see restartGame).
    this.score = getScore();
    // Score counter in the bottom-left corner of the game screen.
    // Origin (0, 1) anchors the text's bottom-left corner at (24, height - 24).
    this.scoreText = this.add
      .text(24, height - 24, "Score: " + this.score, {
        color: "#ffffff",
        fontSize: 24,
        fontFamily: "monospace",
      })
      .setOrigin(0, 1)
      .setDepth(5);

    // WASD plus arrow keys, plus SPACE to fire a bullet.
    this.keys = this.input.keyboard.addKeys({
      W: Phaser.Input.Keyboard.KeyCodes.W,
      A: Phaser.Input.Keyboard.KeyCodes.A,
      S: Phaser.Input.Keyboard.KeyCodes.S,
      D: Phaser.Input.Keyboard.KeyCodes.D,
      LEFT: Phaser.Input.Keyboard.KeyCodes.LEFT,
      RIGHT: Phaser.Input.Keyboard.KeyCodes.RIGHT,
      UP: Phaser.Input.Keyboard.KeyCodes.UP,
      DOWN: Phaser.Input.Keyboard.KeyCodes.DOWN,
      SPACE: Phaser.Input.Keyboard.KeyCodes.SPACE,
      R: Phaser.Input.Keyboard.KeyCodes.R,
    });
    // Prevent arrow keys from scrolling the page.
    this.input.keyboard.addCapture([
      Phaser.Input.Keyboard.KeyCodes.LEFT,
      Phaser.Input.Keyboard.KeyCodes.RIGHT,
      Phaser.Input.Keyboard.KeyCodes.UP,
      Phaser.Input.Keyboard.KeyCodes.DOWN,
    ]);

    // Movement settings.
    this.speed = 320; // pixels per second
    this.smooth = 0.25; // how quickly velocity eases toward the target

    // Firing settings.
    this.bulletSpeed = 400; // pixels per second
    this.bullets = []; // active bullet game objects
    this.spaceHeld = false; // tracks the space key state for edge detection
    this.facing = { x: 1, y: 0 }; // current fire direction (defaults to right)

    // Game over state (e.g. the tomato is killed by an enemy).
    this.gameOver = false;
    this.rHeld = false; // tracks the R key state for edge detection

    // Stage-clear dialog state: shown once the whole Stage is cleared.
    this.stageClearDialogVisible = false;

    // Restart button: hidden during play, shown on game over.
    // A dark rectangle is the clickable button; the label and [R] hint
    // are drawn on top of it.
    const btnW = 240;
    const btnH = 96;
    this.restartButton = this.add
      .rectangle(width / 2, height / 2, btnW, btnH, 0x2d2d2d)
      .setOrigin(0.5)
      .setDepth(10)
      .setVisible(false);
    this.restartButton.setStrokeStyle(2, 0xaaaaaa);
    this.restartButton.setInteractive();
    this.restartButton.on("pointerdown", () => this.restartGame());
    this.restartLabel = this.add
      .text(width / 2, height / 2 - 16, "RESTART")
      .setOrigin(0.5)
      .setDepth(11)
      .setStyle({ color: "#ffffff", fontSize: 32, fontFamily: "monospace" });
    this.restartHint = this.add
      .text(width / 2, height / 2 + 34, "[R]", {
        color: "#cccccc",
        fontSize: 18,
        fontFamily: "monospace",
      })
      .setOrigin(0.5)
      .setDepth(11);
    this.restartLabel.setVisible(false);
    this.restartHint.setVisible(false);
  }

  // Creates a very crude gun around the given anchor point.
  // Parts are stored with offsets relative to the anchor; update()
  // rotates them and re-positions them around the tomato each frame
  // so the barrel points along the tomato's facing direction.
  createGun(anchorX, anchorY) {
    const parts = [];
    // Gun body, centered on the tomato.
    const body = this.add.rectangle(anchorX, anchorY, 18, 14, 0x54606d);
    parts.push({ obj: body, ox: 0, oy: 0 });
    // Barrel, to the right of the body (points "forward" before rotation).
    const barrel = this.add.rectangle(anchorX + 26, anchorY, 16, 8, 0x2f3b44);
    parts.push({ obj: barrel, ox: 26, oy: 0 });
    // Grip, below the body.
    const grip = this.add.rectangle(anchorX, anchorY + 14, 8, 16, 0x2f3b44);
    parts.push({ obj: grip, ox: 0, oy: 14 });
    return parts;
  }

  // Instantly reloads the game: restart the scene, which re-runs create()
  // and rebuilds the stage, tomato, enemies and state from scratch.
  // By default the score is reset (a full restart starts a new game).
  // Pass { resetScore: false } to keep the current score, e.g. when
  // advancing to the next Stage.
  restartGame(options = {}) {
    if (options.resetScore !== false) {
      resetScore();
    }
    this.scene.restart();
  }

  // Destroys an enemy (its cactus and cowboy hat parts) and removes it from the list.
  // Each killed enemy is worth 100 points.
  destroyEnemy(enemy) {
    for (const p of enemy.parts) {
      p.obj.destroy();
    }
    const idx = this.enemies.indexOf(enemy);
    if (idx >= 0) {
      this.enemies.splice(idx, 1);
    }
    // Award the kill: 100 points per enemy.
    this.score = addScore(100);
    if (this.scoreText) {
      this.scoreText.setText('Score: ' + this.score);
    }
  }

  // Kills the tomato; the game is over.
  killPlayer() {
    this.gameOver = true;
    if (this.player) {
      this.player.destroy();
    }
    if (this.stem) {
      this.stem.destroy();
    }
    if (this.leaf) {
      this.leaf.destroy();
    }
    if (this.gunParts) {
      for (const p of this.gunParts) {
        p.obj.destroy();
      }
      this.gunParts = null;
    }
    // Show the RESTART button in the middle of the screen.
    this.restartButton.setVisible(true);
    this.restartLabel.setVisible(true);
    this.restartHint.setVisible(true);
  }

  // Shows the stage-clear dialog: a modal that congratulates the
  // player for clearing the Stage. It contains a "Next Stage"
  // button that advances to the next Stage (the scene then
  // restarts from scratch with the next Stage's data).
  showStageClearDialog(stage) {
    if (this.stageClearDialogVisible) {
      return; // already shown
    }
    const width = this.scale.width;
    const height = this.scale.height;
    // "stage-1" -> "Stage 1"
    const stageLabel = stage.id.replace(/^stage-/, "Stage ");

    // Dim backdrop over the whole screen.
    this.add
      .rectangle(0, 0, width, height, 0x000000)
      .setOrigin(0, 0)
      .setDepth(20)
      .setAlpha(0.6);

    // Dialog panel, centered on the screen (same look as the
    // restart button).
    const panelW = 360;
    const panelH = 190;
    this.add
      .rectangle(width / 2, height / 2, panelW, panelH, 0x2d2d2d)
      .setOrigin(0.5)
      .setDepth(21)
      .setStrokeStyle(2, 0xaaaaaa);

    // Title and info texts.
    this.add
      .text(width / 2, height / 2 - 56, "Stage Cleared!", {
        color: "#ffffff",
        fontSize: 44,
        fontFamily: "monospace",
      })
      .setOrigin(0.5)
      .setDepth(22);
    this.add
      .text(
        width / 2,
        height / 2 - 12,
        `${stageLabel} is cleared. The next stage is coming.`,
        {
          color: "#cccccc",
          fontSize: 20,
          fontFamily: "monospace",
        },
      )
      .setOrigin(0.5)
      .setDepth(22);

    // "Next Stage" button: advances to the next Stage (the Stage
    // manager moves the current Stage forward), then restarts
    // the scene from scratch with the next Stage's data.
    const btnW = 240;
    const btnH = 64;
    const button = this.add
      .rectangle(width / 2, height / 2 + 34, btnW, btnH, 0x333333)
      .setOrigin(0.5)
      .setDepth(23)
      .setStrokeStyle(2, 0xaaaaaa);
    button.setInteractive();
    button.on("pointerdown", () => {
      const nextId = getNextStageId();
      if (nextId !== null) {
        setCurrentStageId(nextId);
        // Keep the score when advancing to the next Stage.
        this.restartGame({ resetScore: false });
      }
    });
    this.add
      .text(width / 2, height / 2 + 34, "Next Stage", {
        color: "#ffffff",
        fontSize: 28,
        fontFamily: "monospace",
      })
      .setOrigin(0.5)
      .setDepth(24);

    this.stageClearDialogVisible = true;
  }

  // Spawns all enemies for the given wave. Each wave's enemies enter
  // from the map edges (see stageWaveEdges in stages/stage.js).
  // A Wave entry is either a number (count of regular cacti) or an
  // object describing a boss Wave (e.g. { count: 1, type: "boss", ... }).
  spawnWave(waveIndex) {
    this.enemies = [];
    const wave = this.stage.waves[waveIndex];
    const isBossWave = typeof wave === "object";
    const count = isBossWave ? wave.count : wave;
    for (const side of stageWaveEdges(count)) {
      this.enemies.push(
        isBossWave ? this.createBoss(side, wave) : this.createBandit(side),
      );
    }
  }

  // Returns the spawn position for an enemy entering from the given
  // edge. `scale` is the enemy's visual scale (1 for regular cacti,
  // larger for bosses) so the position keeps the enemy on screen.
  positionFromSide(side, scale = 1) {
    const width = this.scale.width;
    const height = this.scale.height;
    // A cactus's visual top is at y - 72 * scale (the dome) and its
    // visual bottom is at y + 24 * scale (the columns).
    const minY = 72 * scale;
    const maxY = height - 24 * scale;
    if (side === "left") {
      return { x: 0, y: minY + Math.random() * (maxY - minY) };
    }
    if (side === "right") {
      return { x: width, y: minY + Math.random() * (maxY - minY) };
    }
    // On the top/bottom edges the enemy hangs off the edge; keep
    // its horizontal extent (x +/- 16 * scale) inside the world.
    const minX = 16 * scale;
    const maxX = width - minX;
    if (side === "top") {
      return { x: minX + Math.random() * (maxX - minX), y: 0 };
    }
    return { x: minX + Math.random() * (maxX - minX), y: height };
  }

  // Creates the cactus visual parts (three green columns plus a
  // cowboy hat) around the anchor (x, y), scaled by the given scale.
  // Parts are stored with offsets relative to the anchor point.
  createCactusParts(x, y, scale) {
    const parts = [];
    // Three green cactus columns.
    for (let i = -1; i <= 1; i++) {
      const col = this.add.rectangle(
        x + i * 12 * scale,
        y - 20 * scale,
        8 * scale,
        44 * scale,
        0x3e7d3a,
      );
      parts.push({ obj: col, ox: i * 12 * scale, oy: -20 * scale });
    }
    // Cowboy hat: a wide brim and a dome on top of the cactus.
    const brim = this.add.rectangle(
      x,
      y - 48 * scale,
      24 * scale,
      8 * scale,
      0xb5651d,
    );
    parts.push({ obj: brim, ox: 0, oy: -48 * scale });
    const dome = this.add.rectangle(
      x,
      y - 58 * scale,
      12 * scale,
      14 * scale,
      0xb5651d,
    );
    parts.push({ obj: dome, ox: 0, oy: -58 * scale });
    return parts;
  }

  // Creates a bandit cactus at the given map edge and returns its update state.
  // The cactus is drawn as green columns plus a cowboy hat (brown brim and dome).
  // The enemy does not move on its own: update() makes it chase the tomato.
  createBandit(side) {
    const { x, y } = this.positionFromSide(side);
    const parts = this.createCactusParts(x, y, 1);
    return {
      x,
      y,
      parts,
      health: 3,
      speed: this.enemySpeed,
      radius: BASE_ENEMY_RADIUS,
    };
  }

  // Creates a boss (mega-cactus) at the given map edge from its wave
  // entry spec (health, scale, speed). The boss is drawn scaled by
  // spec.scale, needs spec.health hits, and moves at spec.speed.
  createBoss(side, spec) {
    const { x, y } = this.positionFromSide(side, spec.scale);
    const parts = this.createCactusParts(x, y, spec.scale);
    return {
      x,
      y,
      parts,
      health: spec.health,
      speed: spec.speed,
      radius: BASE_ENEMY_RADIUS * spec.scale,
    };
  }

  fire() {
    // Fire a bullet from the tomato's current position, in the current facing direction.
    if (!this.player) return;
    const startX = this.player.x;
    const startY = this.player.y;
    const bullet = this.add.circle(startX, startY, 8, 0xffeb3b);
    this.physics.add.existing(bullet);
    // The bullet travels along the facing vector (normalized for diagonal directions).
    const len = Math.hypot(this.facing.x, this.facing.y) || 1;
    if (bullet.body) {
      bullet.body.setVelocity(
        (this.facing.x / len) * this.bulletSpeed,
        (this.facing.y / len) * this.bulletSpeed,
      );
    }
    this.bullets.push(bullet);
  }

  update() {
    // Restart shortcut: pressing R while the game is over restarts the game.
    if (this.keys.R.isDown && !this.rHeld && this.gameOver) {
      this.restartGame();
    }
    this.rHeld = this.keys.R.isDown;

    // When the current wave's enemies are all gone and there is a
    // next wave within the current Stage, start it waveDelayMs later.
    if (
      !this.gameOver &&
      this.enemies.length === 0 &&
      this.wave < this.stage.waves.length - 1 &&
      !this.waveStartPending
    ) {
      this.waveStartPending = true;
      this.time.delayedCall(this.stage.waveDelayMs, () => {
        this.waveStartPending = false;
        this.wave += 1;
        this.spawnWave(this.wave);
      });
    }

    // The Stage is cleared when its last wave's enemies are all
    // gone: show the stage-clear dialog.
    // showStageClearDialog is idempotent, so later frames are no-ops.
    if (
      !this.gameOver &&
      this.enemies.length === 0 &&
      this.wave === this.stage.waves.length - 1
    ) {
      this.showStageClearDialog(this.stage);
    }

    // Build the desired direction from the pressed keys and remember it as the facing.
    let dx = 0;
    let dy = 0;
    if (this.keys.W.isDown || this.keys.UP.isDown) dy -= 1;
    if (this.keys.S.isDown || this.keys.DOWN.isDown) dy += 1;
    if (this.keys.D.isDown || this.keys.RIGHT.isDown) dx += 1;
    if (this.keys.A.isDown || this.keys.LEFT.isDown) dx -= 1;
    if (dx !== 0 || dy !== 0) {
      this.facing = { x: dx, y: dy };
    } else {
      // No direction key: keep the facing aligned with the tomato's
      // current velocity so the gun shows which way it is heading.
      const body = this.player ? this.player.body : null;
      if (body) {
        if (Math.abs(body.velocity.x) > Math.abs(body.velocity.y)) {
          this.facing = { x: Math.sign(body.velocity.x) || 1, y: 0 };
        } else if (Math.abs(body.velocity.y) > Math.abs(body.velocity.x)) {
          this.facing = { x: 0, y: Math.sign(body.velocity.y) || -1 };
        }
      }
    }

    // Fire while the space key is just pressed.
    if (this.keys.SPACE.isDown && !this.spaceHeld) {
      this.fire();
    }
    this.spaceHeld = this.keys.SPACE.isDown;

    // Clean up bullets that have left the world, and consume bullets
    // that hit an enemy (a regular cactus survives 3 hits, a boss
    // survives its health, then it explodes).
    if (this.bullets.length > 0) {
      this.bullets = this.bullets.filter((b) => {
        const p = b.body ? b.body.position : b.position;
        if (
          p.x <= -100 ||
          p.x >= this.scale.width + 100 ||
          p.y <= -100 ||
          p.y >= this.scale.height + 100
        ) {
          b.destroy();
          return false;
        }
        for (let i = this.enemies.length - 1; i >= 0; i--) {
          const e = this.enemies[i];
          // Bullet radius + the enemy's bounding radius.
          if (
            Math.hypot(p.x - e.x, p.y - e.y) < BULLET_RADIUS + e.radius
          ) {
            b.destroy();
            e.health -= 1;
            if (e.health <= 0) {
              this.destroyEnemy(e);
            }
            return false;
          }
        }
        return true;
      });
    }

    // Enemies touching the tomato kill it.
    // (tomato radius + the enemy's bounding radius)
    if (!this.gameOver && this.player) {
      for (const e of this.enemies) {
        if (
          Math.hypot(this.player.x - e.x, this.player.y - e.y) <
          TOMATO_RADIUS + e.radius
        ) {
          this.killPlayer();
          break;
        }
      }
    }

    // Move the enemies: they home in on the tomato.
    const dt = this.time.delta || 1 / 60;
    for (const enemy of this.enemies) {
      if (this.player && !this.gameOver) {
        // Move the enemy toward the tomato's position.
        const dx = this.player.x - enemy.x;
        const dy = this.player.y - enemy.y;
        const len = Math.hypot(dx, dy) || 1;
        enemy.x += (dx / len) * enemy.speed * dt;
        enemy.y += (dy / len) * enemy.speed * dt;
      }
      // Keep the enemy inside the world bounds.
      if (enemy.x < 0) enemy.x = 0;
      if (enemy.x > this.scale.width) enemy.x = this.scale.width;
      if (enemy.y < 0) enemy.y = 0;
      if (enemy.y > this.scale.height) enemy.y = this.scale.height;
      // Reposition the cactus parts relative to the enemy's anchor point.
      for (const p of enemy.parts) {
        p.obj.setPosition(enemy.x + p.ox, enemy.y + p.oy);
      }
    }

    // Keep the tomato details attached to the player.
    if (this.player && !this.gameOver) {
      this.stem.setPosition(this.player.x, this.player.y - 30);
      this.leaf.setPosition(this.player.x + 26, this.player.y - 2);
    }

    // Rotate and move the gun so it follows the tomato's facing
    // direction: each part's offset is rotated around the tomato
    // anchor and the parts themselves are rotated to match.
    if (this.player && !this.gameOver && this.gunParts) {
      // Target rotation from the facing direction.
      const targetAngle = Math.atan2(this.facing.y, this.facing.x) || 0;
      // Ease the current angle toward the target (smooth turning).
      const dt = this.time.delta || 1 / 60;
      const ease = 1 - Math.exp(-dt * 14);
      this.gunAngle += (targetAngle - this.gunAngle) * ease;
      const cosA = Math.cos(this.gunAngle);
      const sinA = Math.sin(this.gunAngle);
      for (const p of this.gunParts) {
        // Rotate the part's offset around the tomato's anchor.
        const dx = p.ox * cosA - p.oy * sinA;
        const dy = p.ox * sinA + p.oy * cosA;
        p.obj.setPosition(this.player.x + dx, this.player.y + dy);
        p.obj.setRotation(this.gunAngle);
      }
    }

    // Ease the current velocity toward the desired velocity for smooth movement.
    const body = this.player.body;
    if (!body) return;

    const targetVx = dx * this.speed;
    const targetVy = dy * this.speed;

    let vx = body.velocity.x;
    let vy = body.velocity.y;

    // Damp the velocity toward the target.
    vx += (targetVx - vx) * this.smooth;
    vy += (targetVy - vy) * this.smooth;

    // Clamp so the velocity never exceeds the speed in any direction.
    const len = Math.hypot(vx, vy);
    if (len > this.speed) {
      vx = (vx / len) * this.speed;
      vy = (vy / len) * this.speed;
    }

    body.setVelocity(vx, vy);
  }
}

// Title screen: shows the game title and a "Start game" button.
class Title extends Phaser.Scene {
  constructor() {
    super("Title");
  }

  create() {
    const width = this.scale.width;
    const height = this.scale.height;

    // Title text.
    this.add
      .text(width / 2, height / 2 - 60, "Tomato hoof gun")
      .setOrigin(0.5)
      .setStyle({ color: "#ffffff", fontSize: 48, fontFamily: "monospace" });

    // Start game button: a dark rectangle with a label, centered on the screen.
    const btnW = 240;
    const btnH = 80;
    const button = this.add
      .rectangle(width / 2, height / 2, btnW, btnH, 0x2d2d2d)
      .setOrigin(0.5)
      .setDepth(10)
      .setStrokeStyle(2, 0xaaaaaa);
    button.setInteractive();
    button.on("pointerdown", () => this.scene.start("Main"));

    const label = this.add
      .text(width / 2, height / 2, "Start game")
      .setOrigin(0.5)
      .setDepth(11)
      .setStyle({ color: "#ffffff", fontSize: 32, fontFamily: "monospace" });
  }
}

const config = {
  type: Phaser.AUTO,
  width: window.innerWidth,
  height: window.innerHeight,
  scene: [Title, Main],
  physics: {
    default: "arcade",
  },
};

window.Main = Main;

const game = new Phaser.Game(config);
window.game = game;
