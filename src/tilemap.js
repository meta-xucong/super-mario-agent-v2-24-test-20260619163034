export const TILE_SIZE = 32;

export const TILE_TYPES = {
  empty: 0,
  ground: 1,
  brick: 2,
  platform: 3,
  finishPost: 4,
  finishBanner: 5,
  cloud: 6,
};

const LEGEND = {
  ".": TILE_TYPES.empty,
  "#": TILE_TYPES.ground,
  "B": TILE_TYPES.brick,
  "=": TILE_TYPES.platform,
  "|": TILE_TYPES.finishPost,
  "^": TILE_TYPES.finishBanner,
  "~": TILE_TYPES.cloud,
};

const LEVEL_ROWS = [
  "................................................................................",
  "................................................................................",
  "................................................................................",
  "............~~~......................~~~...............................~~~......",
  "................................................................................",
  "...........................................................................^....",
  "...........................................................................|....",
  "...........................................................................|....",
  "......................BBB..................................................|....",
  ".....................................===.............BBB....................|....",
  "..........BBB..............................................................|....",
  ".............................................................===...........|....",
  "...........................................................................|....",
  "..................===............BBB.......................................|....",
  "...........................................................................|....",
  "...........................................................................|....",
  "########################....######################....###########################",
  "########################....######################....###########################",
];

export const LEVEL_1_DESIGN = {
  id: "level-1",
  name: "Sunny Ridge Run",
  tileSize: TILE_SIZE,
  viewport: { width: 960, height: 540 },
  rows: LEVEL_ROWS.length,
  columns: LEVEL_ROWS[0].length,
  goals: [
    "Teach movement, jumping, coin collection, enemy avoidance, and finish-banner victory.",
    "Keep one readable route from spawn to finish with recoverable gaps and visible rewards.",
    "Use only original terrain and character identities while preserving broad retro platformer mechanics.",
  ],
  systems: {
    Engine: "Fixed timestep update loop, requestAnimationFrame scheduling, camera tracking, state machine.",
    Physics: "Gravity, jump impulse, max fall speed, AABB entity resolution, tile collision.",
    Renderer: "Canvas 2D tile and entity drawing at a stable 60 FPS target.",
    Input: "Keyboard action mapping for left, right, jump, pause, and restart.",
    Entity: "Player, basic walking enemy, coin, and finish banner with independent update/render behavior.",
  },
  tileMapSpec: {
    ".": "empty sky",
    "#": "solid grass-and-soil ground",
    B: "solid clay block",
    "=": "solid narrow platform",
    "|": "finish post trigger support",
    "^": "finish banner trigger",
    "~": "non-solid cloud decoration",
  },
  behaviors: {
    player: "Moves horizontally, jumps when grounded, collects coins, bounces on enemies, loses a life on side contact.",
    enemy: "Walks back and forth, reverses at solid walls or ledges, can be defeated by a player stomp.",
    coin: "Adds score and disappears on player overlap.",
    finishBanner: "Completes the level when the player touches the banner or post near the finish.",
  },
  scoring: {
    coin: 100,
    enemy: 200,
    finish: 1000,
    clearCondition: "Reach the finish banner with the player still active.",
  },
  performance: {
    targetFps: 60,
    fixedStepSeconds: 1 / 60,
    maxDeltaSeconds: 0.25,
    culling: "Renderer draws visible tile columns plus a one-tile margin.",
  },
  fileStructure: [
    "index.html",
    "src/main.js",
    "src/engine.js",
    "src/input.js",
    "src/physics.js",
    "src/entities.js",
    "src/renderer.js",
    "src/tilemap.js",
    "tests/static_checks.js",
  ],
  milestones: [
    "Initialize the game engine and Canvas surface.",
    "Implement player movement, jump physics, and tile collision.",
    "Render a TileMap-based first level.",
    "Add coins, score, basic walking enemy AI, and win detection.",
    "Verify Level 1 can be completed from spawn to finish.",
  ],
};

export const LEVEL_1_OBJECTS = {
  player: { x: 96, y: 360 },
  coins: [
    { x: 392, y: 326 },
    { x: 424, y: 326 },
    { x: 456, y: 326 },
    { x: 720, y: 390 },
    { x: 1012, y: 294 },
    { x: 1300, y: 390 },
    { x: 1710, y: 294 },
    { x: 1888, y: 390 },
  ],
  enemies: [
    { x: 570, y: 448, patrolLeft: 510, patrolRight: 730 },
    { x: 1240, y: 448, patrolLeft: 1120, patrolRight: 1440 },
    { x: 1820, y: 448, patrolLeft: 1760, patrolRight: 1990 },
  ],
  finish: { x: 2352, y: 160, width: 44, height: 352 },
};

export class TileMap {
  constructor(rows = LEVEL_ROWS) {
    this.rows = rows.map((row) => row.split("").map((char) => LEGEND[char] ?? TILE_TYPES.empty));
    this.width = this.rows[0].length;
    this.height = this.rows.length;
    this.tileSize = TILE_SIZE;
    this.pixelWidth = this.width * this.tileSize;
    this.pixelHeight = this.height * this.tileSize;
  }

  getTile(col, row) {
    if (row < 0 || row >= this.height || col < 0 || col >= this.width) {
      return TILE_TYPES.empty;
    }
    return this.rows[row][col];
  }

  getTileAtPixel(x, y) {
    return this.getTile(Math.floor(x / this.tileSize), Math.floor(y / this.tileSize));
  }

  isSolidTile(tile) {
    return tile === TILE_TYPES.ground || tile === TILE_TYPES.brick || tile === TILE_TYPES.platform;
  }

  isSolidAtPixel(x, y) {
    return this.isSolidTile(this.getTileAtPixel(x, y));
  }

  isFinishTile(tile) {
    return tile === TILE_TYPES.finishPost || tile === TILE_TYPES.finishBanner;
  }

  overlapsFinish(rect) {
    const startCol = Math.floor(rect.x / this.tileSize);
    const endCol = Math.floor((rect.x + rect.width - 1) / this.tileSize);
    const startRow = Math.floor(rect.y / this.tileSize);
    const endRow = Math.floor((rect.y + rect.height - 1) / this.tileSize);

    for (let row = startRow; row <= endRow; row += 1) {
      for (let col = startCol; col <= endCol; col += 1) {
        if (this.isFinishTile(this.getTile(col, row))) {
          return true;
        }
      }
    }
    return false;
  }
}

export function createLevelOneMap() {
  return new TileMap(LEVEL_ROWS);
}
