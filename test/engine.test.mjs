import assert from "node:assert/strict";
import { test } from "node:test";
import { build, capacity, collect, initial, MAP_SIZE, RESOURCE_IDS, tick } from "../src/engine.ts";
import { parseSave, SAVE_KEY } from "../src/save.ts";

const meadow = () => initial(() => 0.99);

test("initial state has a 12×12 map, starting stock and capacity", () => {
  const state = initial(() => 0);
  assert.equal(state.map.length, 144);
  assert.equal(state.map[78].terrain, "grass");
  assert.ok(state.map.filter((tile) => tile.terrain === "water").length > 0);
  assert.deepEqual(state.resources, { food: 30, wood: 20, stone: 10 });
  assert.equal(capacity(state), 5);
});

test("collect adds exactly one unit of the chosen resource", () => {
  for (const id of RESOURCE_IDS) {
    const state = meadow();
    const before = { ...state.resources };
    collect(state, id);
    assert.deepEqual(state.resources, { ...before, [id]: before[id] + 1 });
  }
});

test("all four buildings charge their exact costs", () => {
  for (const [id, wood, stone] of [
    ["farm", 10, 0], ["mill", 5, 5], ["quarry", 10, 0], ["house", 15, 5],
  ]) {
    const state = meadow();
    assert.equal(build(state, 0, id), true);
    assert.equal(state.map[0].building, id);
    assert.deepEqual(state.resources, { food: 30, wood: 20 - wood, stone: 10 - stone });
  }
});

test("invalid placements leave state unchanged", () => {
  const state = meadow();
  state.map[0].terrain = "water";
  state.map[1].terrain = "forest";
  assert.equal(build(state, 2, "farm"), true);
  const before = structuredClone(state);
  assert.equal(build(state, 3, "unknown"), false);
  assert.deepEqual(state, before);
  for (const index of [-1, 0, 1, 2, 1.5, MAP_SIZE]) {
    assert.equal(build(state, index, "quarry"), false);
    assert.deepEqual(state, before);
  }
});

test("build checks every resource before spending and accepts exact stock", () => {
  const state = meadow();
  state.resources = { food: 30, wood: 5, stone: 4 };
  const before = structuredClone(state);
  assert.equal(build(state, 0, "mill"), false);
  assert.deepEqual(state, before);
  collect(state, "stone");
  assert.equal(build(state, 0, "mill"), true);
  assert.deepEqual(state.resources, { food: 30, wood: 0, stone: 0 });
});

test("tick accumulates production for each building and leaves empty plots idle", () => {
  const state = meadow();
  const idle = structuredClone(state);
  tick(state, 1);
  assert.deepEqual(state, idle);
  state.resources.wood = 50;
  for (const [i, id] of ["farm", "farm", "mill", "quarry", "house"].entries()) {
    assert.equal(build(state, i, id), true);
  }
  const { food, wood, stone } = state.resources;
  tick(state, 2.5);
  assert.deepEqual(state.resources, { food: food + 5, wood: wood + 2.5, stone: stone + 2.5 });
  assert.equal(capacity(state), 10);
});

test("save v1 retains the original key, stocks, buildings and fractional production", () => {
  const original = meadow();
  build(original, 78, "farm");
  tick(original, 0.5);
  assert.equal(SAVE_KEY, "genesis-v1");
  assert.deepEqual(parseSave(JSON.stringify(original)), original);
});

test("absent or invalid saves safely fall back", () => {
  for (const raw of [null, "{", "null", "[]", "{}"]) assert.equal(parseSave(raw), null);
  const valid = meadow();
  for (const invalid of [
    { ...valid, version: 2 },
    { ...valid, map: valid.map.slice(1) },
    { ...valid, resources: { ...valid.resources, stone: -1 } },
    { ...valid, resources: { ...valid.resources, wood: "20" } },
    { ...valid, map: [null, ...valid.map.slice(1)] },
    { ...valid, map: [{ terrain: "grass", building: "unknown" }, ...valid.map.slice(1)] },
    { ...valid, map: [{ terrain: "water", building: "farm" }, ...valid.map.slice(1)] },
  ]) assert.equal(parseSave(JSON.stringify(invalid)), null);
});

test("non-finite storage values are rejected and extra fields are discarded", () => {
  const valid = meadow();
  const raw = JSON.stringify(valid).replace('"food":30', '"food":1e309');
  assert.equal(parseSave(raw), null);
  const enriched = { ...valid, resources: { ...valid.resources, unknown: 12 }, ignored: 1 };
  assert.deepEqual(parseSave(JSON.stringify(enriched)), valid);
});
