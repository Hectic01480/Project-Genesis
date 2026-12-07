import assert from "node:assert/strict";
import { test } from "node:test";
import {
  assignWorker, build, capacity, changeWorkers, collect, gainResource, getAvailableBuildings, getVisibleResources,
  initial, MAP_SIZE, STARTING_RESOURCE_IDS, tick, trySpend, workersAt,
} from "../src/engine.ts";
import { parseSave, SAVE_KEY, LEGACY_SAVE_KEY } from "../src/save.ts";

const meadow = () => initial(() => 0.99);
const closeTo = (actual, expected) => assert.ok(Math.abs(actual - expected) < 1e-8, `${actual} ≠ ${expected}`);
const building = (state, position, id) => assert.equal(build(state, position, id), true);
const newVillage = () => {
  const state = meadow();
  state.resources.wood = 50;
  building(state, 0, "gatherer");
  building(state, 1, "woodcutter");
  building(state, 2, "quarry");
  building(state, 3, "hut");
  return state;
};

test("Origins starts with a 12×12 map, 5 free adults and no unlocked research content", () => {
  const state = initial(() => 0);
  assert.equal(state.map.length, 144);
  assert.equal(state.map[78].terrain, "grass");
  assert.ok(state.map.some((tile) => tile.terrain === "water"));
  assert.deepEqual(getVisibleResources(state), ["food", "wood", "stone"]);
  assert.deepEqual(getAvailableBuildings(state), ["gatherer", "woodcutter", "quarry", "hut"]);
  assert.deepEqual(STARTING_RESOURCE_IDS.map((id) => state.resources[id]), [30, 20, 10]);
  assert.equal(capacity(state), 5);
  assert.deepEqual(state.population.adults.map(({ id, workplace }) => [id, workplace]), [
    [1, null], [2, null], [3, null], [4, null], [5, null],
  ]);
});

test("collect works without workers; locked resources and full stocks do not gain", () => {
  const state = meadow();
  for (const id of STARTING_RESOURCE_IDS) {
    const before = state.resources[id];
    assert.equal(collect(state, id), true);
    assert.equal(state.resources[id], before + 1);
  }
  assert.equal(collect(state, "flint"), false);
  state.resources.wood = 499.5;
  assert.equal(collect(state, "wood"), true);
  assert.equal(state.resources.wood, 500);
  assert.equal(collect(state, "wood"), false);
  state.resources.wood = 510;
  assert.equal(gainResource(state, "wood", 2), 0);
  assert.equal(state.resources.wood, 510);
});

test("four starter buildings charge Origins costs; new housing adds three places", () => {
  for (const [id, wood, stone, housing] of [
    ["gatherer", 10, 0, 5], ["woodcutter", 10, 0, 5], ["quarry", 10, 0, 5], ["hut", 15, 5, 8],
  ]) {
    const state = meadow();
    building(state, 0, id);
    assert.equal(state.map[0].building, id);
    assert.deepEqual(STARTING_RESOURCE_IDS.map((r) => state.resources[r]), [30, 20 - wood, 10 - stone]);
    assert.equal(capacity(state), housing);
  }
});

test("invalid placement and unaffordable or invalid costs leave state unchanged", () => {
  const state = meadow();
  state.map[0].terrain = "water";
  state.map[1].terrain = "forest";
  building(state, 2, "gatherer");
  const before = structuredClone(state);
  for (const index of [-1, 0, 1, 2, 1.5, MAP_SIZE]) assert.equal(build(state, index, "quarry"), false);
  assert.equal(build(state, 3, "unknown"), false);
  assert.equal(build(state, 3, "hut"), false);
  assert.equal(trySpend(state, { wood: 5, stone: 11 }), false);
  assert.equal(trySpend(state, { wood: 5, stone: -1 }), false);
  assert.deepEqual(state, before);
  assert.equal(trySpend(state, { wood: 10, stone: 10 }), true);
  assert.equal(state.resources.wood, 0);
  assert.equal(state.resources.stone, 0);
});

test("global and individual assignments share one worker per adult and two slots per site", () => {
  const state = newVillage();
  assert.equal(changeWorkers(state, 0, 1), true);
  assert.equal(state.population.adults[0].workplace, 0);
  assert.equal(assignWorker(state, 2, 0), true);
  assert.equal(assignWorker(state, 2, 0), true);
  assert.equal(assignWorker(state, 3, 0), false);
  assert.equal(assignWorker(state, 3, 3), false);
  assert.equal(assignWorker(state, 3, MAP_SIZE), false);
  assert.equal(assignWorker(state, 99, 1), false);
  assert.equal(assignWorker(state, 1, 1), true);
  assert.deepEqual([workersAt(state, 0), workersAt(state, 1)], [1, 1]);
  assert.equal(changeWorkers(state, 1, -1), true);
  assert.equal(state.population.adults[0].workplace, null);
  assert.equal(changeWorkers(state, 1, -1), false);
  for (const [adult, site] of [[1, 0], [3, 1], [4, 1], [5, 2]]) assert.equal(assignWorker(state, adult, site), true);
  assert.equal(changeWorkers(state, 2, 1), false);
});

test("sites without workers are idle and each adult consumes one food per minute", () => {
  const state = newVillage();
  const { wood, stone } = state.resources;
  tick(state, 60);
  closeTo(state.resources.food, 25);
  closeTo(state.resources.wood, wood);
  closeTo(state.resources.stone, stone);
  assert.equal(state.population.adults.length, 5);
});

test("one assigned adult produces 12 food or wood, or 10 stone per minute", () => {
  const state = newVillage();
  for (let site = 0; site < 3; site++) assert.equal(changeWorkers(state, site, 1), true);
  const { wood, stone } = state.resources;
  tick(state, 60);
  closeTo(state.resources.food, 37);
  closeTo(state.resources.wood, wood + 12);
  closeTo(state.resources.stone, stone + 10);
});

test("growth pauses at low food, resumes, and does not bank births at the housing cap", () => {
  const state = newVillage();
  state.resources.food = 19;
  tick(state, 10);
  assert.equal(state.population.fed, true);
  assert.equal(state.population.growth, 0);
  state.resources.food = 30;
  changeWorkers(state, 0, 1);
  tick(state, 171);
  assert.equal(state.population.adults.length, 5);
  tick(state);
  assert.equal(state.population.adults.length, 6);
  assert.deepEqual(state.population.adults.at(-1), { id: 6, workplace: null });
  tick(state, 1000);
  assert.equal(state.population.adults.length, 8);
  assert.equal(state.population.growth, 0);
});

test("a missing ration halts growth, halves output and never removes adults", () => {
  const state = newVillage();
  state.resources.food = 0.01;
  state.population.growth = 0.5;
  const { wood } = state.resources;
  changeWorkers(state, 1, 1);
  tick(state, 60);
  assert.equal(state.resources.food, 0);
  assert.equal(state.population.fed, false);
  assert.equal(state.population.growth, 0.5);
  assert.equal(state.population.adults.length, 5);
  closeTo(state.resources.wood, wood + 6);
  for (let i = 0; i < 21; i++) collect(state, "food");
  tick(state);
  assert.equal(state.population.fed, true);
  assert.ok(state.population.growth > 0.5);
});

test("whole-second simulation is deterministic with a capped stock", () => {
  const state = newVillage();
  state.resources.wood = 499;
  changeWorkers(state, 0, 1);
  changeWorkers(state, 1, 1);
  const copy = structuredClone(state);
  tick(state, 80);
  for (let i = 0; i < 80; i++) tick(copy);
  assert.deepEqual(state, copy);
  assert.equal(state.resources.wood, 500);
  tick(state, -1);
  tick(state, 0.5);
  assert.deepEqual(state, copy);
});

test("v1 migration preserves the map, over-cap stock and former housing capacity", () => {
  const map = meadow().map;
  for (const [i, id] of ["farm", "mill", "quarry", "house"].entries()) map[i].building = id;
  map[5].terrain = "water";
  const v1 = JSON.stringify({ version: 1, map, resources: { food: 123.5, wood: 514, stone: 18 } });
  const state = parseSave(v1);
  assert.equal(LEGACY_SAVE_KEY, "genesis-v1");
  assert.equal(SAVE_KEY, "genesis-v2");
  assert.equal(state.version, 2);
  assert.deepEqual(state.map.slice(0, 4).map(({ building }) => building), ["gatherer", "woodcutter", "quarry", "hut"]);
  assert.equal(state.map[5].terrain, "water");
  assert.deepEqual(STARTING_RESOURCE_IDS.map((id) => state.resources[id]), [123.5, 514, 18]);
  assert.equal(capacity(state), 10);
  assert.equal(state.population.adults.every((a) => a.workplace === null), true);
  assert.deepEqual(parseSave(JSON.stringify(state)), state);
});

test("v2 persists growth and occupations and rejects invalid map and workers", () => {
  const state = newVillage();
  changeWorkers(state, 0, 1);
  tick(state, 20);
  assert.deepEqual(parseSave(JSON.stringify(state)), state);
  for (const raw of [null, "{", "null", "[]", "{}"]) assert.equal(parseSave(raw), null);
  for (const mutate of [
    (s) => { s.version = 3; },
    (s) => { s.map.pop(); },
    (s) => { s.map[0] = null; },
    (s) => { s.map[0].terrain = "water"; },
    (s) => { s.map[0].building = "unknown"; },
    (s) => { s.map[0].legacyHousing = true; },
    (s) => { s.resources.wood = -1; },
    (s) => { s.resources.knowledge = "1"; },
    (s) => { s.population.growth = 1; },
    (s) => { s.population.adults[0].workplace = 3; },
    (s) => { s.population.adults[1].id = 1; },
    (s) => { s.population.adults[1].workplace = 0; s.population.adults[2].workplace = 0; },
  ]) {
    const copy = structuredClone(state);
    mutate(copy);
    assert.equal(parseSave(JSON.stringify(copy)), null);
  }
  assert.equal(parseSave(JSON.stringify(state).replace(/"food":[^,]+/, '"food":1e309')), null);
});
