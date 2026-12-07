import {
  BUILDING_IDS, LOCAL_RESOURCE_IDS, MAP_SIZE, capacity, slotsAt,
  type State, type Terrain, type Tile,
} from "./engine.ts";
import { START_ADULTS, initialPopulation, type Adult } from "./population.ts";
import { startingResources } from "./catalog.ts";

export const SAVE_KEY = "genesis-v2";
export const LEGACY_SAVE_KEY = "genesis-v1";
const legacyBuildings = { farm: "gatherer", mill: "woodcutter", quarry: "quarry", house: "hut" } as const;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}
function isTerrain(value: unknown): value is Terrain {
  return value === "grass" || value === "forest" || value === "water";
}
function isResourceAmount(value: unknown): value is number {
  return typeof value === "number" && Number.isFinite(value) && value >= 0;
}
function decodeTile(raw: unknown, version: 1 | 2): Tile | null {
  if (!isRecord(raw) || !isTerrain(raw.terrain)) return null;
  const { terrain, building, legacyHousing } = raw;
  if (building === null && (version === 1 || legacyHousing === undefined)) return { terrain, building };
  if (terrain !== "grass" || typeof building !== "string") return null;
  if (version === 1) {
    if (!Object.hasOwn(legacyBuildings, building)) return null;
    const mapped = legacyBuildings[building as keyof typeof legacyBuildings];
    return building === "house" ? { terrain, building: mapped, legacyHousing: true } : { terrain, building: mapped };
  }
  const id = BUILDING_IDS.find((item) => item === building);
  if (!id || (legacyHousing !== undefined && (legacyHousing !== true || id !== "hut"))) return null;
  return legacyHousing ? { terrain, building: id, legacyHousing: true } : { terrain, building: id };
}

function loadAdults(state: State, items: unknown): Adult[] | null {
  if (!Array.isArray(items) || items.length < START_ADULTS || items.length > capacity(state)) return null;
  const adults: Adult[] = [];
  const occupation = new Map<number, number>();
  for (const [index, raw] of items.entries()) {
    if (!isRecord(raw) || raw.id !== index + 1) return null;
    const target = raw.workplace;
    if (target !== null) {
      if (typeof target !== "number" || !Number.isInteger(target)) return null;
      const count = (occupation.get(target) ?? 0) + 1;
      if (count > slotsAt(state, target)) return null;
      occupation.set(target, count);
    }
    adults.push({ id: index + 1, workplace: target });
  }
  return adults;
}

/** Decodes current saves or migrates v1 in memory; no writes to the original. */
export function parseSave(raw: string | null): State | null {
  if (raw === null) return null;
  try {
    const data: unknown = JSON.parse(raw);
    if (!isRecord(data) || (data.version !== 1 && data.version !== 2)) return null;
    const { resources, map, version } = data;
    if (!isRecord(resources) || !Array.isArray(map) || map.length !== MAP_SIZE) return null;
    const decoded: Tile[] = [];
    for (const tile of map) {
      const parsed = decodeTile(tile, version);
      if (!parsed) return null;
      decoded.push(parsed);
    }
    const stocks = startingResources();
    for (const id of LOCAL_RESOURCE_IDS) {
      if (version === 1 && id !== "food" && id !== "wood" && id !== "stone") continue;
      const value = resources[id];
      if (!isResourceAmount(value)) return null;
      stocks[id] = value;
    }
    const state: State = { version: 2, resources: stocks, map: decoded, population: initialPopulation() };
    if (version === 1) return state;
    const p = data.population;
    if (!isRecord(p) || typeof p.fed !== "boolean" || !isResourceAmount(p.growth) || p.growth >= 1) return null;
    const adults = loadAdults(state, p.adults);
    if (!adults || (adults.length === capacity(state) && p.growth !== 0)) return null;
    state.population = { adults, growth: p.growth, fed: p.fed };
    return state;
  } catch {
    return null;
  }
}
