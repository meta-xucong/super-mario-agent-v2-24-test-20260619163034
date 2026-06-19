import {
  applyGravity,
  clamp,
  hasGroundAhead,
  moveWithTileCollisions,
  PLAYER_ACCELERATION,
  PLAYER_FRICTION,
  PLAYER_JUMP_SPEED,
  PLAYER_MAX_SPEED,
  rectsOverlap,
} from "./physics.js";

export class Entity {
  constructor(x, y, width, height) {
    this.x = x;
    this.y = y;
    this.width = width;
    this.height = height;
    this.vx = 0;
    this.vy = 0;
    this.grounded = false;
    this.dead = false;
  }

  get rect() {
    return { x: this.x, y: this.y, width: this.width, height: this.height };
  }
}

export class Player extends Entity {
  constructor(x, y) {
    super(x, y, 26, 30);
    this.spawnX = x;
    this.spawnY = y;
    this.facing = 1;
    this.lives = 3;
    this.invulnerableTimer = 0;
  }

  update(dt, game) {
    const input = game.input;
    const moveLeft = input.isDown("left");
    const moveRight = input.isDown("right");

    if (moveLeft) {
      this.vx -= PLAYER_ACCELERATION * dt;
      this.facing = -1;
    }
    if (moveRight) {
      this.vx += PLAYER_ACCELERATION * dt;
      this.facing = 1;
    }
    if (!moveLeft && !moveRight) {
      const friction = PLAYER_FRICTION * dt;
      if (Math.abs(this.vx) <= friction) {
        this.vx = 0;
      } else {
        this.vx -= Math.sign(this.vx) * friction;
      }
    }

    this.vx = clamp(this.vx, -PLAYER_MAX_SPEED, PLAYER_MAX_SPEED);
    if (input.wasPressed("jump") && this.grounded) {
      this.vy = -PLAYER_JUMP_SPEED;
      this.grounded = false;
    }

    applyGravity(this, dt);
    moveWithTileCollisions(this, game.tileMap, dt);
    this.x = clamp(this.x, 0, game.tileMap.pixelWidth - this.width);

    if (this.invulnerableTimer > 0) {
      this.invulnerableTimer -= dt;
    }

    if (this.y > game.tileMap.pixelHeight + 160) {
      this.takeDamage(game);
    }
  }

  takeDamage(game) {
    if (this.invulnerableTimer > 0 || game.state !== "playing") {
      return;
    }
    this.lives -= 1;
    if (this.lives <= 0) {
      game.setState("gameover");
      return;
    }
    this.x = this.spawnX;
    this.y = this.spawnY;
    this.vx = 0;
    this.vy = 0;
    this.invulnerableTimer = 1.5;
    game.camera.x = 0;
  }
}

export class WalkingEnemy extends Entity {
  constructor(x, y, patrolLeft, patrolRight) {
    super(x, y, 28, 28);
    this.direction = -1;
    this.speed = 78;
    this.patrolLeft = patrolLeft;
    this.patrolRight = patrolRight;
  }

  update(dt, game) {
    if (this.dead) {
      return;
    }

    this.vx = this.direction * this.speed;
    applyGravity(this, dt);
    moveWithTileCollisions(this, game.tileMap, dt);

    const reachedPatrolEdge = this.x < this.patrolLeft || this.x + this.width > this.patrolRight;
    if (this.hitWall || reachedPatrolEdge || !hasGroundAhead(this, game.tileMap, this.direction)) {
      this.direction *= -1;
      this.x = clamp(this.x, this.patrolLeft, this.patrolRight - this.width);
    }
  }
}

export class Coin extends Entity {
  constructor(x, y) {
    super(x, y, 18, 18);
    this.spin = 0;
  }

  update(dt, game) {
    if (this.dead) {
      return;
    }
    this.spin += dt * 9;
    if (rectsOverlap(this.rect, game.player.rect)) {
      this.dead = true;
      game.addScore(100);
      game.coinsCollected += 1;
    }
  }
}

export class FinishBanner extends Entity {
  constructor(x, y, width, height) {
    super(x, y, width, height);
  }

  update(_dt, game) {
    if (game.state === "playing" && (rectsOverlap(this.rect, game.player.rect) || game.tileMap.overlapsFinish(game.player.rect))) {
      game.addScore(1000);
      game.setState("won");
    }
  }
}

export function resolvePlayerEnemyCollisions(game) {
  for (const enemy of game.enemies) {
    if (enemy.dead || !rectsOverlap(game.player.rect, enemy.rect)) {
      continue;
    }

    const playerBottom = game.player.y + game.player.height;
    const enemyTop = enemy.y;
    const fallingOntoEnemy = game.player.vy > 80 && playerBottom - enemyTop < 18;

    if (fallingOntoEnemy) {
      enemy.dead = true;
      game.player.vy = -430;
      game.addScore(200);
    } else {
      game.player.takeDamage(game);
    }
  }
}
