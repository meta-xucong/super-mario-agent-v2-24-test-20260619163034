import { GameEngine } from "./engine.js";

const canvas = document.querySelector("#game");
const engine = new GameEngine(canvas);

window.gameEngine = engine;
engine.start();
