export const STARTING_RESOURCE_IDS = ["food", "wood", "stone"] as const;
export const LOCAL_RESOURCE_IDS = [
  ...STARTING_RESOURCE_IDS, "flint", "fiber", "water", "clay", "tools",
  "rope", "hide", "pottery", "grain", "brick", "knowledge",
] as const;
export type Resource = (typeof LOCAL_RESOURCE_IDS)[number];
export type Resources = Record<Resource, number>;
export type Amounts = Partial<Resources>;

export const resourceNames: Record<Resource, string> = {
  food: "🌾 Nourriture", wood: "🪵 Bois", stone: "🪨 Pierre",
  flint: "Silex", fiber: "Fibres", water: "Eau", clay: "Argile", tools: "Outils",
  rope: "Corde", hide: "Peaux", pottery: "Poterie", grain: "Céréales",
  brick: "Briques", knowledge: "Savoir",
};
export const resourceCaps: Readonly<Record<Resource, number>> = {
  food: 500, wood: 500, stone: 500, flint: 300, fiber: 300, water: 500, clay: 300, tools: 200,
  rope: 200, hide: 200, pottery: 200, grain: 500, brick: 300, knowledge: Infinity,
};
export function startingResources(): Resources {
  return {
    food: 30, wood: 20, stone: 10, flint: 0, fiber: 0, water: 0, clay: 0, tools: 0,
    rope: 0, hide: 0, pottery: 0, grain: 0, brick: 0, knowledge: 0,
  };
}

export const STARTING_BUILDING_IDS = ["gatherer", "woodcutter", "quarry", "hut"] as const;
export const BUILDING_IDS = [...STARTING_BUILDING_IDS] as const;
export type BuildingId = (typeof BUILDING_IDS)[number];
export type Job = "gatherer" | "lumberjack" | "miner";
type Building = {
  name: string;
  icon: string;
  cost: Readonly<Amounts>;
  housing?: number;
  work?: { job: Job; slots: number; outputsPerMinute: Readonly<Amounts> };
};
export const buildings: Readonly<Record<BuildingId, Building>> = {
  gatherer: { name: "Cueilleur", icon: "🌾", cost: { wood: 10 }, work: { job: "gatherer", slots: 2, outputsPerMinute: { food: 12 } } },
  woodcutter: { name: "Bûcheron", icon: "🪵", cost: { wood: 10 }, work: { job: "lumberjack", slots: 2, outputsPerMinute: { wood: 12 } } },
  quarry: { name: "Carrière", icon: "⛏️", cost: { wood: 10 }, work: { job: "miner", slots: 2, outputsPerMinute: { stone: 10 } } },
  hut: { name: "Abri", icon: "🏠", cost: { wood: 15, stone: 5 }, housing: 3 },
};
