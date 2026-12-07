export const START_ADULTS = 5;
export const BASE_HOUSING = 5;
export const FOOD_PER_ADULT_PER_MINUTE = 1;
export const GROWTH_PER_MINUTE = 0.35;
export const GROWTH_FOOD_THRESHOLD = 20;
export const HUNGRY_MULTIPLIER = 0.5;
export const EPSILON = 1e-9;

export type Adult = { id: number; workplace: number | null };
export type Population = { adults: Adult[]; growth: number; fed: boolean };
export function initialPopulation(): Population {
  return {
    adults: Array.from({ length: START_ADULTS }, (_, index) => ({ id: index + 1, workplace: null })),
    growth: 0,
    fed: true,
  };
}

export function advanceGrowth(population: Population, housing: number, food: number): void {
  if (population.adults.length >= housing) {
    population.growth = 0;
    return;
  }
  if (!population.fed || food + EPSILON < GROWTH_FOOD_THRESHOLD) return;
  population.growth += GROWTH_PER_MINUTE / 60;
  if (population.growth + EPSILON >= 1) {
    population.adults.push({ id: population.adults.length + 1, workplace: null });
    population.growth = population.adults.length >= housing ? 0 : Math.max(0, population.growth - 1);
  }
}
