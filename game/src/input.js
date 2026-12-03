// Input: mouse clicks on the map and keyboard keys for build choice, pause and speed.
import { TILE } from "./config.js";

export function bindInput(canvas, handlers) {
  canvas.addEventListener("click", (e) => {
    const r = canvas.getBoundingClientRect();
    const x = Math.floor(((e.clientX - r.left) / r.width) * canvas.width / TILE);
    const y = Math.floor(((e.clientY - r.top) / r.height) * canvas.height / TILE);
    handlers.onTile(x, y);
  });
  canvas.addEventListener("contextmenu", (e) => {
    e.preventDefault();
    handlers.onCancel();
  });
  canvas.addEventListener("mousemove", (e) => {
    const r = canvas.getBoundingClientRect();
    const x = Math.floor(((e.clientX - r.left) / r.width) * canvas.width / TILE);
    const y = Math.floor(((e.clientY - r.top) / r.height) * canvas.height / TILE);
    handlers.onHover(x, y);
  });
  window.addEventListener("keydown", (e) => {
    if (e.key >= "1" && e.key <= "7") handlers.onKey("pick", Number(e.key) - 1);
    else if (e.key === " ") { e.preventDefault(); handlers.onKey("pause"); }
    else if (e.key === "+" || e.key === "=") handlers.onKey("faster");
    else if (e.key === "-") handlers.onKey("slower");
    else if (e.key.toLowerCase() === "r") handlers.onKey("restart");
    else if (e.key === "Escape") handlers.onCancel();
  });
}
