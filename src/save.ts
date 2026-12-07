import { BUILDING_IDS, MAP_SIZE, type State, type Tile } from "./engine.ts";

export const SAVE_KEY = "genesis-v1";

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isTile(value: unknown): value is Tile {
  if (!isRecord(value)) return false;
  const { terrain, building } = value;
  if (terrain !== "grass" && terrain !== "forest" && terrain !== "water") return false;
  return building === null || (terrain === "grass" && BUILDING_IDS.some((id) => id === building));
}

export function parseSave(raw: string | null): State | null {
  if (raw === null) return null;
  try {
    const data: unknown = JSON.parse(raw);
    if (!isRecord(data) || data.version !== 1) return null;
    const { resources, map } = data;
    if (!isRecord(resources) || !Array.isArray(map) || map.length !== MAP_SIZE || !map.every(isTile)) {
      return null;
    }
    const { food, wood, stone } = resources;
    const valid = (value: unknown): value is number =>
      typeof value === "number" && Number.isFinite(value) && value >= 0;
    if (!valid(food) || !valid(wood) || !valid(stone)) return null;
    return {
      version: 1,
      resources: { food, wood, stone },
      map: map.map(({ terrain, building }) => ({ terrain, building })),
    };
  } catch {
    return null;
  }
}
