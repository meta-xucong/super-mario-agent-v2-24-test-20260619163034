import { Coin, FinishBanner, Player, resolvePlayerEnemyCollisions, WalkingEnemy } from "./entities.js";
import { InputController } from "./input.js";
import { Renderer } from "./renderer.js";
import { createLevelOneMap, LEVEL_1_DESIGN, LEVEL_1_OBJECTS } from "./tilemap.js";

const FIXED_STEP = 1 / 60;
const MAX_DELTA = 0.25;
export const GAME_STATES = Object.freeze({
  playing: "playing",
  paused: "paused",
  won: "won",
  gameover: "gameover",
});

export class GameEngine {
  constructor(canvas) {
    this.canvas = canvas;
    this.input = new InputController(window);
    this.tileMap = createLevelOneMap();
    this.renderer = new Renderer(canvas, this.tileMap);
    this.camera = { x: 0, y: 0 };
    this.accumulator = 0;
    this.lastTime = 0;
    this.running = false;
    this.state = GAME_STATES.playing;
    this.score = 0;
    this.coinsCollected = 0;
    this.design = LEVEL_1_DESIGN;
    this.resetLevel();
  }

  resetLevel() {
    this.state = GAME_STATES.playing;
    this.score = 0;
    this.coinsCollected = 0;
    this.player = new Player(LEVEL_1_OBJECTS.player.x, LEVEL_1_OBJECTS.player.y);
    this.enemies = LEVEL_1_OBJECTS.enemies.map(
      (enemy) => new WalkingEnemy(enemy.x, enemy.y, enemy.patrolLeft, enemy.patrolRight),
    );
    this.coins = LEVEL_1_OBJECTS.coins.map((coin) => new Coin(coin.x, coin.y));
    this.totalCoins = this.coins.length;
    this.finish = new FinishBanner(
      LEVEL_1_OBJECTS.finish.x,
      LEVEL_1_OBJECTS.finish.y,
      LEVEL_1_OBJECTS.finish.width,
      LEVEL_1_OBJECTS.finish.height,
    );
    this.camera.x = 0;
    this.camera.y = 0;
  }

  start() {
    if (this.running) {
      return;
    }
    this.running = true;
    this.lastTime = performance.now();
    requestAnimationFrame((time) => this.loop(time));
  }

  loop(time) {
    if (!this.running) {
      return;
    }

    const deltaSeconds = Math.min((time - this.lastTime) / 1000, MAX_DELTA);
    this.lastTime = time;
    this.accumulator += deltaSeconds;

    while (this.accumulator >= FIXED_STEP) {
      this.update(FIXED_STEP);
      this.accumulator -= FIXED_STEP;
    }

    this.renderer.render(this);
    this.input.frameDone();
    requestAnimationFrame((nextTime) => this.loop(nextTime));
  }

  update(dt) {
    if (this.input.wasPressed("restart")) {
      this.resetLevel();
      return;
    }

    if (this.input.wasPressed("pause") && (this.state === GAME_STATES.playing || this.state === GAME_STATES.paused)) {
      this.setState(this.state === GAME_STATES.playing ? GAME_STATES.paused : GAME_STATES.playing);
    }

    if (this.state !== GAME_STATES.playing) {
      return;
    }

    this.player.update(dt, this);
    for (const enemy of this.enemies) {
      enemy.update(dt, this);
    }
    for (const coin of this.coins) {
      coin.update(dt, this);
    }
    resolvePlayerEnemyCollisions(this);
    this.finish.update(dt, this);
    this.updateCamera();
  }

  updateCamera() {
    const viewportWidth = this.renderer.width;
    const targetX = this.player.x - viewportWidth * 0.42;
    const maxX = Math.max(0, this.tileMap.pixelWidth - viewportWidth);
    this.camera.x += (Math.max(0, Math.min(maxX, targetX)) - this.camera.x) * 0.14;
  }

  addScore(points) {
    if (this.state === GAME_STATES.playing) {
      this.score += points;
    }
  }

  setState(nextState) {
    this.state = nextState;
  }
}
