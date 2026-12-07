export const MAP_WIDTH = 12;
export const MAP_SIZE = MAP_WIDTH ** 2;
export const RESOURCE_IDS = ["food", "wood", "stone"] as const;
export type Resource = (typeof RESOURCE_IDS)[number];
export type BuildingId = "farm" | "mill" | "quarry" | "house";
export type Terrain = "grass" | "water" | "forest";
export type Resources = Record<Resource, number>;
export type Tile = { terrain: Terrain; building: BuildingId | null };
export type State = { version: 1; resources: Resources; map: Tile[] };

type Building = {
  name: string;
  icon: string;
  cost: Partial<Resources>;
  output?: Resource;
};

export const BUILDING_IDS = ["farm", "mill", "quarry", "house"] as const;
export const buildings: Record<BuildingId, Building> = {
  farm: { name: "Ferme", icon: "🌾", cost: { wood: 10 }, output: "food" },
  mill: { name: "Scierie", icon: "🪵", cost: { wood: 5, stone: 5 }, output: "wood" },
  quarry: { name: "Carrière", icon: "⛏️", cost: { wood: 10 }, output: "stone" },
  house: { name: "Maison", icon: "🏠", cost: { wood: 15, stone: 5 } },
};

export function initial(random = Math.random): State {
  return {
    version: 1,
    resources: { food: 30, wood: 20, stone: 10 },
    map: Array.from({ length: MAP_SIZE }, (_, index): Tile => ({
      terrain: index === 78 ? "grass" : random() < 0.16 ? "water" : random() < 0.25 ? "forest" : "grass",
      building: null,
    })),
  };
}

export function collect(state: State, resource: Resource): void {
  state.resources[resource] += 1;
}

export function build(state: State, index: number, id: BuildingId): boolean {
  const tile = state.map[index];
  if (!tile || tile.terrain !== "grass" || tile.building !== null || !Object.hasOwn(buildings, id)) {
    return false;
  }

  const { cost } = buildings[id];
  if (RESOURCE_IDS.some((resource) => state.resources[resource] < (cost[resource] ?? 0))) {
    return false;
  }
  for (const resource of RESOURCE_IDS) state.resources[resource] -= cost[resource] ?? 0;
  tile.building = id;
  return true;
}

export function tick(state: State, seconds: number): void {
  for (const tile of state.map) {
    const resource = tile.building === null ? undefined : buildings[tile.building].output;
    if (resource) state.resources[resource] += seconds;
  }
}

export function capacity(state: State): number {
  return 5 + 5 * state.map.filter((tile) => tile.building === "house").length;
}
