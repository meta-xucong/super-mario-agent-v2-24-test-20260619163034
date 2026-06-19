import { TILE_TYPES } from "./tilemap.js";

export class Renderer {
  constructor(canvas, tileMap) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d");
    this.tileMap = tileMap;
    this.width = canvas.width;
    this.height = canvas.height;
    this.colors = {
      skyTop: "#6fb7ff",
      skyBottom: "#d7f3ff",
      ground: "#557a36",
      soil: "#8d5b35",
      brick: "#b7643e",
      platform: "#726c46",
      post: "#43594f",
      banner: "#e85d5d",
      cloud: "#f8fbff",
      player: "#2b65d9",
      playerAccent: "#ffd166",
      enemy: "#734f2f",
      coin: "#f6c945",
      text: "#102030",
    };
  }

  resizeForDisplay() {
    const ratio = window.devicePixelRatio || 1;
    const rect = this.canvas.getBoundingClientRect();
    const nextWidth = Math.floor(rect.width * ratio);
    const nextHeight = Math.floor(rect.height * ratio);
    if (this.canvas.width !== nextWidth || this.canvas.height !== nextHeight) {
      this.canvas.width = nextWidth;
      this.canvas.height = nextHeight;
      this.width = nextWidth;
      this.height = nextHeight;
    }
  }

  render(game) {
    this.resizeForDisplay();
    const ctx = this.ctx;
    ctx.save();
    ctx.imageSmoothingEnabled = false;
    this.drawSky(ctx);
    ctx.translate(-Math.floor(game.camera.x), -Math.floor(game.camera.y));
    this.drawTiles(ctx, game.camera);
    this.drawEntities(ctx, game);
    ctx.restore();
    this.drawHud(ctx, game);
  }

  drawSky(ctx) {
    const gradient = ctx.createLinearGradient(0, 0, 0, this.height);
    gradient.addColorStop(0, this.colors.skyTop);
    gradient.addColorStop(1, this.colors.skyBottom);
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, this.width, this.height);
  }

  drawTiles(ctx, camera) {
    const size = this.tileMap.tileSize;
    const startCol = Math.max(0, Math.floor(camera.x / size) - 1);
    const endCol = Math.min(this.tileMap.width - 1, Math.ceil((camera.x + this.width) / size) + 1);

    for (let row = 0; row < this.tileMap.height; row += 1) {
      for (let col = startCol; col <= endCol; col += 1) {
        const tile = this.tileMap.getTile(col, row);
        if (tile === TILE_TYPES.empty) {
          continue;
        }
        const x = col * size;
        const y = row * size;
        this.drawTile(ctx, tile, x, y, size);
      }
    }
  }

  drawTile(ctx, tile, x, y, size) {
    if (tile === TILE_TYPES.cloud) {
      ctx.fillStyle = this.colors.cloud;
      ctx.beginPath();
      ctx.ellipse(x + 12, y + 20, 15, 8, 0, 0, Math.PI * 2);
      ctx.ellipse(x + 25, y + 17, 18, 10, 0, 0, Math.PI * 2);
      ctx.fill();
      return;
    }

    if (tile === TILE_TYPES.ground) {
      ctx.fillStyle = this.colors.ground;
      ctx.fillRect(x, y, size, 9);
      ctx.fillStyle = this.colors.soil;
      ctx.fillRect(x, y + 9, size, size - 9);
      ctx.fillStyle = "rgba(255,255,255,0.12)";
      ctx.fillRect(x + 3, y + 13, 8, 3);
      return;
    }

    if (tile === TILE_TYPES.brick || tile === TILE_TYPES.platform) {
      ctx.fillStyle = tile === TILE_TYPES.brick ? this.colors.brick : this.colors.platform;
      ctx.fillRect(x + 1, y + 1, size - 2, size - 2);
      ctx.strokeStyle = "rgba(0,0,0,0.22)";
      ctx.strokeRect(x + 1.5, y + 1.5, size - 3, size - 3);
      return;
    }

    if (tile === TILE_TYPES.finishPost) {
      ctx.fillStyle = this.colors.post;
      ctx.fillRect(x + size * 0.42, y, size * 0.18, size);
      return;
    }

    if (tile === TILE_TYPES.finishBanner) {
      ctx.fillStyle = this.colors.post;
      ctx.fillRect(x + size * 0.42, y, size * 0.18, size);
      ctx.fillStyle = this.colors.banner;
      ctx.beginPath();
      ctx.moveTo(x + size * 0.56, y + 4);
      ctx.lineTo(x + size * 1.3, y + 14);
      ctx.lineTo(x + size * 0.56, y + 25);
      ctx.closePath();
      ctx.fill();
    }
  }

  drawEntities(ctx, game) {
    for (const coin of game.coins) {
      if (!coin.dead) {
        this.drawCoin(ctx, coin);
      }
    }
    for (const enemy of game.enemies) {
      if (!enemy.dead) {
        this.drawEnemy(ctx, enemy);
      }
    }
    this.drawPlayer(ctx, game.player);
  }

  drawPlayer(ctx, player) {
    if (player.invulnerableTimer > 0 && Math.floor(player.invulnerableTimer * 12) % 2 === 0) {
      return;
    }
    ctx.fillStyle = this.colors.player;
    ctx.fillRect(player.x + 3, player.y + 8, player.width - 6, player.height - 8);
    ctx.fillStyle = this.colors.playerAccent;
    ctx.fillRect(player.x + 6, player.y, player.width - 12, 12);
    ctx.fillStyle = "#19314f";
    const eyeX = player.facing > 0 ? player.x + 18 : player.x + 7;
    ctx.fillRect(eyeX, player.y + 4, 3, 3);
  }

  drawEnemy(ctx, enemy) {
    ctx.fillStyle = this.colors.enemy;
    ctx.fillRect(enemy.x + 2, enemy.y + 8, enemy.width - 4, enemy.height - 8);
    ctx.fillStyle = "#3b2819";
    ctx.fillRect(enemy.x + 7, enemy.y + 4, 5, 5);
    ctx.fillRect(enemy.x + 17, enemy.y + 4, 5, 5);
    ctx.fillRect(enemy.x + 4, enemy.y + 24, 8, 4);
    ctx.fillRect(enemy.x + 16, enemy.y + 24, 8, 4);
  }

  drawCoin(ctx, coin) {
    const scale = 0.65 + Math.abs(Math.sin(coin.spin)) * 0.35;
    ctx.fillStyle = this.colors.coin;
    ctx.beginPath();
    ctx.ellipse(coin.x + coin.width / 2, coin.y + coin.height / 2, coin.width * scale * 0.45, coin.height * 0.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#986f12";
    ctx.stroke();
  }

  drawHud(ctx, game) {
    ctx.fillStyle = "rgba(255,255,255,0.78)";
    ctx.fillRect(16, 14, 360, 44);
    ctx.fillStyle = this.colors.text;
    ctx.font = "700 18px system-ui, sans-serif";
    ctx.fillText(`Score ${game.score}`, 30, 42);
    ctx.fillText(`Coins ${game.coinsCollected}/${game.totalCoins}`, 152, 42);
    ctx.fillText(`Lives ${game.player.lives}`, 286, 42);

    if (game.state !== "playing") {
      const message = game.state === "won" ? "Level clear" : game.state === "paused" ? "Paused" : "Try again";
      ctx.fillStyle = "rgba(16,32,48,0.72)";
      ctx.fillRect(0, 0, this.width, this.height);
      ctx.fillStyle = "#ffffff";
      ctx.textAlign = "center";
      ctx.font = "800 42px system-ui, sans-serif";
      ctx.fillText(message, this.width / 2, this.height / 2 - 12);
      ctx.font = "600 18px system-ui, sans-serif";
      ctx.fillText("Press R or Enter to restart", this.width / 2, this.height / 2 + 30);
      ctx.textAlign = "left";
    }
  }
}
