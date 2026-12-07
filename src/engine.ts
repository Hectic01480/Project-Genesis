import {
  LOCAL_RESOURCE_IDS, STARTING_BUILDING_IDS, STARTING_RESOURCE_IDS, buildings, resourceCaps, startingResources,
  type Amounts, type BuildingId, type Resource, type Resources,
} from "./catalog.ts";
import {
  BASE_HOUSING, EPSILON, FOOD_PER_ADULT_PER_MINUTE, HUNGRY_MULTIPLIER, advanceGrowth,
  initialPopulation, type Population,
} from "./population.ts";

export { BUILDING_IDS, STARTING_BUILDING_IDS, LOCAL_RESOURCE_IDS, STARTING_RESOURCE_IDS, buildings } from "./catalog.ts";
export type { Amounts, BuildingId, Resource, Resources } from "./catalog.ts";

export const MAP_WIDTH = 12;
export const MAP_SIZE = MAP_WIDTH ** 2;
export type Terrain = "grass" | "water" | "forest";
export type Tile = { terrain: Terrain; building: BuildingId | null; legacyHousing?: true };
export type State = { version: 2; resources: Resources; map: Tile[]; population: Population };

export function initial(random = Math.random): State {
  return {
    version: 2,
    resources: startingResources(),
    map: Array.from({ length: MAP_SIZE }, (_, index): Tile => ({
      terrain: index === 78 ? "grass" : random() < 0.16 ? "water" : random() < 0.25 ? "forest" : "grass",
      building: null,
    })),
    population: initialPopulation(),
  };
}

export function getVisibleResources(_state: State): readonly Resource[] {
  return STARTING_RESOURCE_IDS;
}

export function getCollectableResources(_state: State): readonly Resource[] {
  return STARTING_RESOURCE_IDS;
}

export function getAvailableBuildings(_state: State): readonly BuildingId[] {
  return STARTING_BUILDING_IDS;
}

export function getResourceCapacity(_state: State, resource: Resource): number {
  return resourceCaps[resource];
}

/** Gives at most the free capacity, without discarding stock already over its limit. */
export function gainResource(state: State, resource: Resource, units: number): number {
  if (!Number.isFinite(units) || units < 0) return 0;
  const gain = Math.min(units, Math.max(0, getResourceCapacity(state, resource) - state.resources[resource]));
  state.resources[resource] += gain;
  return gain;
}

/** All costs must be valid and affordable before spending any of them. */
export function trySpend(state: State, cost: Readonly<Amounts>): boolean {
  const values = LOCAL_RESOURCE_IDS.map((id) => [id, cost[id] ?? 0] as const);
  if (values.some(([id, n]) => !Number.isFinite(n) || n < 0 || state.resources[id] + EPSILON < n)) return false;
  for (const [id, n] of values) if (n > 0) state.resources[id] = Math.max(0, state.resources[id] - n);
  return true;
}

export function collect(state: State, resource: Resource): boolean {
  return getCollectableResources(state).includes(resource) && gainResource(state, resource, 1) > 0;
}

export function build(state: State, index: number, id: BuildingId): boolean {
  const tile = state.map[index];
  if (!tile || tile.terrain !== "grass" || tile.building !== null || !getAvailableBuildings(state).includes(id)) return false;
  if (!trySpend(state, buildings[id].cost)) return false;
  tile.building = id;
  return true;
}

export function capacity(state: State): number {
  return state.map.reduce((total, tile) => total + (tile.building === null ? 0
    : (buildings[tile.building].housing ?? 0) + (tile.legacyHousing ? 2 : 0)), BASE_HOUSING);
}

export function slotsAt(state: State, index: number): number {
  const id = state.map[index]?.building;
  return id ? buildings[id].work?.slots ?? 0 : 0;
}

export function workersAt(state: State, index: number): number {
  return state.population.adults.filter((adult) => adult.workplace === index).length;
}

export function assignWorker(state: State, adultId: number, workplace: number | null): boolean {
  const adult = state.population.adults.find(({ id }) => id === adultId);
  if (!adult) return false;
  if (adult.workplace === workplace) return true;
  if (workplace !== null && workersAt(state, workplace) >= slotsAt(state, workplace)) return false;
  adult.workplace = workplace;
  return true;
}

export function changeWorkers(state: State, workplace: number, delta: 1 | -1): boolean {
  const adults = state.population.adults;
  const adult = delta === 1 ? adults.find((person) => person.workplace === null)
    : [...adults].reverse().find((person) => person.workplace === workplace);
  return adult ? assignWorker(state, adult.id, delta === 1 ? workplace : null) : false;
}

/** Run whole one-second steps; browser timing and offline policy belong to the caller. */
export function tick(state: State, seconds = 1): void {
  if (!Number.isSafeInteger(seconds) || seconds < 0) return;
  for (let second = 0; second < seconds; second++) {
    state.population.fed = trySpend(state, { food: FOOD_PER_ADULT_PER_MINUTE * state.population.adults.length / 60 });
    if (!state.population.fed) state.resources.food = 0;
    const satisfaction = state.population.fed ? 1 : HUNGRY_MULTIPLIER;
    const assigned = new Map<number, number>();
    for (const { workplace } of state.population.adults) {
      if (workplace !== null) assigned.set(workplace, (assigned.get(workplace) ?? 0) + 1);
    }
    const outputs: Amounts = {};
    state.map.forEach(({ building }, index) => {
      const count = assigned.get(index);
      if (!building || !count) return;
      const work = buildings[building].work;
      if (!work) return;
      for (const resource of LOCAL_RESOURCE_IDS) {
        const rate = work.outputsPerMinute[resource];
        if (rate) outputs[resource] = (outputs[resource] ?? 0) + (rate * count * satisfaction / 60);
      }
    });
    for (const resource of LOCAL_RESOURCE_IDS) {
      if (outputs[resource]) gainResource(state, resource, outputs[resource]);
    }
    advanceGrowth(state.population, capacity(state), state.resources.food);
  }
}
