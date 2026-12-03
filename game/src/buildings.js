// Every recipe is performed by a real worker at the structure.
export const BUILDINGS = {
  lantern: { name: 'Lantern Arch', cost: { stone: 5, lumen: 2 }, desc: 'Warm light over the settlement. Decorative; no worker.' },
  mossfarm: { name: 'Moss Terraces', cost: { stone: 4, water: 4 }, input: { water: 2 }, output: { moss: 8 }, job: 'GARDENING', desc: 'Worker: 2 water → 8 moss / cycle.' },
  well: { name: 'Dew Cistern', cost: { stone: 6, water: 2 }, input: {}, output: { water: 9 }, job: 'CONDENSING', desc: 'Worker: condenses 9 water / cycle.' },
  grainvat: { name: 'Supper Kitchen', cost: { stone: 8, moss: 4 }, input: { moss: 3, water: 2 }, output: { grain: 8 }, job: 'COOKING', desc: 'Worker: 3 moss + 2 water → 8 meals.' },
  kiln: { name: 'Lumen Retort', cost: { stone: 10, moss: 6 }, input: { moss: 4 }, output: { lumen: 6 }, job: 'DISTILLING', desc: 'Worker: 4 moss → 6 lumen / cycle.' },
  hall: { name: 'Stonecutters Lodge', cost: { stone: 8, grain: 4 }, input: {}, output: { stone: 5 }, job: 'CUTTING', desc: 'Worker: cuts 5 stone / cycle. Build this first.' },
  wall: { name: 'Paved Crossing', cost: { stone: 3 }, desc: 'Decorative stone paving. Workers can cross it.' },
};
export function buildCost(key) { return BUILDINGS[key]?.cost || {}; }
