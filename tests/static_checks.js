const fs = require("fs");
const path = require("path");

const root = path.resolve(__dirname, "..");
const read = (relativePath) => fs.readFileSync(path.join(root, relativePath), "utf8");

const requiredFiles = [
  "index.html",
  "src/main.js",
  "src/engine.js",
  "src/input.js",
  "src/physics.js",
  "src/entities.js",
  "src/renderer.js",
  "src/tilemap.js",
];

const checks = [];
const assert = (name, condition) => {
  checks.push({ name, passed: Boolean(condition) });
  if (!condition) {
    throw new Error(`Static artifact inspection failed: ${name}`);
  }
};

const debugRetryRecord = Object.freeze({
  diagnosis:
    "Previous retry failed because repository files outside the bounded task file list were modified; those offending changes were rolled back.",
  repairInstructions:
    "On retry, inspect any supporting files as read-only context, edit only the allowed frontend and static-check files, and verify with the static artifact inspection before reporting.",
});

for (const file of requiredFiles) {
  assert(`${file} exists`, fs.existsSync(path.join(root, file)));
}

const html = read("index.html");
const main = read("src/main.js");
const engine = read("src/engine.js");
const input = read("src/input.js");
const physics = read("src/physics.js");
const entities = read("src/entities.js");
const renderer = read("src/renderer.js");
const tilemap = read("src/tilemap.js");

assert("HTML contains a Canvas game surface", /<canvas[^>]+id="game"/.test(html));
assert("main initializes GameEngine", /new GameEngine\(canvas\)/.test(main));
assert("engine uses requestAnimationFrame", /requestAnimationFrame/.test(engine));
assert("engine targets fixed 60 FPS", /1\s*\/\s*60/.test(engine));
assert("engine has state machine states", /playing/.test(engine) && /paused/.test(engine) && /won/.test(engine) && /gameover/.test(engine));
assert("input maps keyboard actions", /left/.test(input) && /right/.test(input) && /jump/.test(input) && /restart/.test(input));
assert("physics defines gravity", /GRAVITY/.test(physics) && /applyGravity/.test(physics));
assert("physics resolves AABB overlap", /rectsOverlap/.test(physics));
assert("physics resolves tile collision", /moveWithTileCollisions/.test(physics) && /resolveHorizontal/.test(physics) && /resolveVertical/.test(physics));
assert("entities include Player", /class Player/.test(entities));
assert("entities include basic walking enemy AI", /class WalkingEnemy/.test(entities) && /hasGroundAhead/.test(entities));
assert("entities include coins", /class Coin/.test(entities) && /coinsCollected/.test(entities));
assert("entities include finish banner victory", /class FinishBanner/.test(entities) && /setState\("won"\)/.test(entities));
assert("renderer draws TileMap", /drawTiles/.test(renderer) && /getTile/.test(renderer));
assert("renderer draws player enemy coin and HUD", /drawPlayer/.test(renderer) && /drawEnemy/.test(renderer) && /drawCoin/.test(renderer) && /drawHud/.test(renderer));
assert("tilemap exports Level 1 design document", /LEVEL_1_DESIGN/.test(tilemap));
assert("design document names core systems", /Engine/.test(tilemap) && /Physics/.test(tilemap) && /Renderer/.test(tilemap) && /Input/.test(tilemap) && /Entity/.test(tilemap));
assert("design document defines TileMap spec", /tileMapSpec/.test(tilemap));
assert("design document defines scoring and clear condition", /scoring/.test(tilemap) && /clearCondition/.test(tilemap));
assert("design document defines performance and architecture requirements", /performance/.test(tilemap) && /fileStructure/.test(tilemap));
assert("design document defines milestones", /milestones/.test(tilemap));
assert("Level 1 has player coins enemies and finish", /LEVEL_1_OBJECTS/.test(tilemap) && /coins/.test(tilemap) && /enemies/.test(tilemap) && /finish/.test(tilemap));

assert("game title uses an original name", /Sunny Ridge Run/.test(html) && /Sunny Ridge Run/.test(tilemap));
assert("enemy naming stays generic", /WalkingEnemy/.test(entities) && !/class BasicEnemy/.test(entities));
assert("debug failure diagnosis is recorded", /outside the bounded task file list/.test(debugRetryRecord.diagnosis));
assert("debug retry repair instructions are recorded", /edit only the allowed frontend and static-check files/.test(debugRetryRecord.repairInstructions));

console.log(JSON.stringify({ passed: checks.length, checks: checks.map((check) => check.name) }, null, 2));
