// Colonists: named people with needs, a current job and a position. They walk, work and eat.
import { EAT_EVERY, WORK_TICKS, MOVE_TICKS } from "./config.js";
import { passable, tileAt } from "./world.js";

const NAMES = ["Wren", "Oda", "Kestrel", "Bram", "Lio", "Nessa", "Tarek", "Ivy", "Corran", "Maz"];

export function makeColonists(world, rng, count) {
  const out = [];
  for (let i = 0; i < count; i++) {
    out.push({
      id: i,
      name: NAMES[i % NAMES.length],
      x: 12 + i * 2,
      y: 8 + (i % 2),
      path: [],
      task: "idle",
      nextTask: null,
      progress: 0,
      target: null,
      hunger: 0,
      eatTimer: 0,
    });
  }
  return out;
}

// Breadth-first path finder over passable tiles. Returns a list of {x,y} steps, or null.
export function findPath(world, sx, sy, tx, ty) {
  const key = (x, y) => y * world.w + x;
  const prev = new Map([[key(sx, sy), null]]);
  const queue = [[sx, sy]];
  const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  let head = 0;
  while (head < queue.length) {
    const [cx, cy] = queue[head++];
    if (cx === tx && cy === ty) break;
    for (const [dx, dy] of dirs) {
      const nx = cx + dx, ny = cy + dy;
      const k = key(nx, ny);
      if (prev.has(k)) continue;
      if (!passable(world, nx, ny) && !(nx === tx && ny === ty)) continue;
      prev.set(k, key(cx, cy));
      queue.push([nx, ny]);
    }
  }
  if (!prev.has(key(tx, ty))) return null;
  const steps = [];
  let k = key(tx, ty);
  while (k !== key(sx, sy)) {
    steps.push({ x: k % world.w, y: Math.floor(k / world.w) });
    k = prev.get(k);
  }
  return steps.reverse();
}

// Give a colonist a route to a destination, then a follow-up task when it arrives.
export function assignWalk(world, c, dest, nextTask) {
  if (c.x === dest.x && c.y === dest.y) {
    c.path = [];
    c.task = nextTask;
    c.target = dest;
    c.progress = 0;
    return true;
  }
  const path = findPath(world, c.x, c.y, dest.x, dest.y);
  if (!path) return false;
  c.path = path;
  c.task = "walk";
  c.nextTask = nextTask;
  c.target = dest;
  return true;
}

// Advance one colonist by one tick. Returns an event object when a job finishes.
export function stepColonist(world, c, tick) {
  c.hunger += 1;
  if (c.task === "walk") {
    if (tick % MOVE_TICKS === 0 && c.path.length) {
      const n = c.path.shift();
      c.x = n.x;
      c.y = n.y;
    }
    if (!c.path.length) {
      c.task = c.nextTask || "idle";
      c.progress = 0;
    }
    return null;
  }
  if (c.task === "work") {
    c.progress += 1;
    if (c.progress >= WORK_TICKS) {
      c.progress = 0;
      c.task = "idle";
      return { type: "done", who: c.name, kind: c.target.kind, x: c.target.x, y: c.target.y };
    }
    return null;
  }
  if (c.task === "eat") {
    c.eatTimer += 1;
    if (c.eatTimer >= 20) {
      c.eatTimer = 0;
      c.hunger = 0;
      c.task = "idle";
      return { type: "ate", who: c.name };
    }
    return null;
  }
  // Idle colonists get hungry; at the threshold they go eat.
  if (c.hunger >= EAT_EVERY) {
    c.task = "eat";
    c.eatTimer = 0;
  }
  return null;
}

export function tileOf(world, c) {
  return tileAt(world, c.x, c.y);
}
