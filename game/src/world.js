// The map: tiles, what stands on each one, and terrain generation. No drawing here.
import { MAP_W, MAP_H } from "./config.js";
import { makeRng, pick } from "./random.js";

export const T = { ROCK: "rock", MOSS: "moss", LUMEN: "lumen", WATER: "water", FLOOR: "floor" };

export function makeWorld(seed) {
  const rng = makeRng(seed);
  const tiles = [];
  for (let y = 0; y < MAP_H; y++) {
    const row = [];
    for (let x = 0; x < MAP_W; x++) {
      let kind = T.FLOOR;
      const edge = ((x-16)/14.8)**2 + ((y-9)/7.6)**2 > 1 + (rng()-.5)*.12;
      if (edge || ((x < 9 || x > 24) && rng() < .07)) kind = T.ROCK;
      row.push({ kind, building: null, yield: 0 });
    }
    tiles.push(row);
  }
  // A pool of water and two veins of moss and lumen near the middle, so the start is readable.
  scatter(tiles, rng, T.WATER, 5, 16, 6);
  scatter(tiles, rng, T.MOSS, 9, 5, 5);
  scatter(tiles, rng, T.LUMEN, 4, 25, 4);
  // Clear a small landing zone where the colony starts.
  for (let y = 7; y <= 10; y++) for (let x = 12; x <= 19; x++) {
    if (tiles[y][x].kind === T.ROCK) tiles[y][x].kind = T.FLOOR;
  }
  for (let y = 0; y < MAP_H; y++) for (let x = 0; x < MAP_W; x++) {
    const t = tiles[y][x];
    if (t.kind === T.MOSS || t.kind === T.LUMEN) t.yield = 12;
  }
  return { tiles, w: MAP_W, h: MAP_H, rng };
}

function scatter(tiles, rng, kind, count, cx, radius) {
  for (let i = 0; i < count; i++) {
    const x = Math.max(1, Math.min(MAP_W - 2, cx + Math.floor((rng() - 0.5) * radius * 2)));
    const y = Math.max(1, Math.min(MAP_H - 2, Math.floor(rng() * (MAP_H - 2)) + 1));
    tiles[y][x].kind = kind;
  }
}

export function inBounds(world, x, y) {
  return x >= 0 && y >= 0 && x < world.w && y < world.h;
}

export function tileAt(world, x, y) {
  return inBounds(world, x, y) ? world.tiles[y][x] : null;
}

export function passable(world, x, y) {
  const t = tileAt(world, x, y);
  return !!t && t.kind !== T.ROCK && t.kind !== T.WATER ;
}
