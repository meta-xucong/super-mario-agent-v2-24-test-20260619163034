export class InputController {
  constructor(target = window) {
    this.keys = new Set();
    this.justPressedKeys = new Set();
    this.bindings = {
      left: ["ArrowLeft", "KeyA"],
      right: ["ArrowRight", "KeyD"],
      jump: ["ArrowUp", "KeyW", "Space"],
      restart: ["KeyR", "Enter"],
      pause: ["KeyP", "Escape"],
    };

    target.addEventListener("keydown", (event) => {
      if (this.isGameKey(event.code)) {
        event.preventDefault();
      }
      if (!this.keys.has(event.code)) {
        this.justPressedKeys.add(event.code);
      }
      this.keys.add(event.code);
    });

    target.addEventListener("keyup", (event) => {
      this.keys.delete(event.code);
    });
  }

  isGameKey(code) {
    return Object.values(this.bindings).some((keys) => keys.includes(code));
  }

  isDown(action) {
    const keys = this.bindings[action] || [];
    return keys.some((code) => this.keys.has(code));
  }

  wasPressed(action) {
    const keys = this.bindings[action] || [];
    return keys.some((code) => this.justPressedKeys.has(code));
  }

  frameDone() {
    this.justPressedKeys.clear();
  }
}
