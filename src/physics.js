export const GRAVITY = 2200;
export const MAX_FALL_SPEED = 980;
export const PLAYER_ACCELERATION = 3000;
export const PLAYER_FRICTION = 2400;
export const PLAYER_MAX_SPEED = 260;
export const PLAYER_JUMP_SPEED = 760;

export function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

export function rectsOverlap(a, b) {
  return (
    a.x < b.x + b.width &&
    a.x + a.width > b.x &&
    a.y < b.y + b.height &&
    a.y + a.height > b.y
  );
}

export function applyGravity(entity, dt) {
  entity.vy = clamp(entity.vy + GRAVITY * dt, -Infinity, MAX_FALL_SPEED);
}

export function moveWithTileCollisions(entity, tileMap, dt) {
  entity.grounded = false;

  entity.x += entity.vx * dt;
  resolveHorizontal(entity, tileMap);

  entity.y += entity.vy * dt;
  resolveVertical(entity, tileMap);
}

function resolveHorizontal(entity, tileMap) {
  const size = tileMap.tileSize;
  const top = Math.floor(entity.y / size);
  const bottom = Math.floor((entity.y + entity.height - 1) / size);

  if (entity.vx > 0) {
    const right = Math.floor((entity.x + entity.width - 1) / size);
    for (let row = top; row <= bottom; row += 1) {
      if (tileMap.isSolidTile(tileMap.getTile(right, row))) {
        entity.x = right * size - entity.width;
        entity.vx = 0;
        entity.hitWall = "right";
        return;
      }
    }
  } else if (entity.vx < 0) {
    const left = Math.floor(entity.x / size);
    for (let row = top; row <= bottom; row += 1) {
      if (tileMap.isSolidTile(tileMap.getTile(left, row))) {
        entity.x = (left + 1) * size;
        entity.vx = 0;
        entity.hitWall = "left";
        return;
      }
    }
  }
  entity.hitWall = null;
}

function resolveVertical(entity, tileMap) {
  const size = tileMap.tileSize;
  const left = Math.floor(entity.x / size);
  const right = Math.floor((entity.x + entity.width - 1) / size);

  if (entity.vy > 0) {
    const bottom = Math.floor((entity.y + entity.height - 1) / size);
    for (let col = left; col <= right; col += 1) {
      if (tileMap.isSolidTile(tileMap.getTile(col, bottom))) {
        entity.y = bottom * size - entity.height;
        entity.vy = 0;
        entity.grounded = true;
        return;
      }
    }
  } else if (entity.vy < 0) {
    const top = Math.floor(entity.y / size);
    for (let col = left; col <= right; col += 1) {
      if (tileMap.isSolidTile(tileMap.getTile(col, top))) {
        entity.y = (top + 1) * size;
        entity.vy = 0;
        return;
      }
    }
  }
}

export function hasGroundAhead(entity, tileMap, direction) {
  const footX = direction > 0 ? entity.x + entity.width + 2 : entity.x - 2;
  const footY = entity.y + entity.height + 4;
  return tileMap.isSolidAtPixel(footX, footY);
}
