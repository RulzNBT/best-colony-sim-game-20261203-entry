// Economy: stock counts, what a finished job adds, and what a colony day costs to keep running.
import { START_RES } from "./config.js";
import { BUILDINGS } from "./buildings.js";

export function workBuilding(stock, key) {
  const b = BUILDINGS[key];
  if (!b?.output || !canAfford(stock, b.input || {})) return false;
  pay(stock, b.input || {});
  addStock(stock, b.output);
  return true;
}

export function makeStock() {
  return { ...START_RES };
}

export function canAfford(stock, cost) {
  return Object.entries(cost).every(([k, v]) => (stock[k] || 0) >= v);
}

export function pay(stock, cost) {
  for (const [k, v] of Object.entries(cost)) stock[k] -= v;
}

// Yield of a finished work step at a tile of this kind.
export function yieldFor(kind) {
  if (kind === "moss") return { moss: 2 };
  if (kind === "lumen") return { lumen: 2 };
  if (kind === "water") return { water: 1 };
  return { stone: 1 };
}

export function addStock(stock, gain) {
  for (const [k, v] of Object.entries(gain)) stock[k] = (stock[k] || 0) + v;
}

// Daily upkeep: each colonist eats grain or moss; the colony needs water to live.
export function dailyUpkeep(stock, colonistCount, dim = false) {
  const needs = { food: colonistCount, water: Math.ceil(colonistCount / 2), lumen: dim ? 5 : 2 };
  const missing = [];
  const food = Math.min(stock.grain || 0, needs.food);
  stock.grain -= food;
  const moss = Math.min(stock.moss || 0, needs.food - food);
  stock.moss -= moss;
  if (food + moss < needs.food) missing.push('food');
  for (const k of ['water', 'lumen']) {
    if ((stock[k] || 0) < needs[k]) missing.push(k);
    stock[k] = Math.max(0, (stock[k] || 0) - needs[k]);
  }
  return { ok: missing.length === 0, missing };
}
