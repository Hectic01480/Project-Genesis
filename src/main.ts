import {
  BUILDING_IDS, RESOURCE_IDS, build, buildings, capacity, collect, initial, tick,
  type BuildingId, type Resource,
} from "./engine.ts";
import { parseSave, SAVE_KEY } from "./save.ts";

function element(id: string): HTMLElement {
  const node = document.getElementById(id);
  if (!node) throw new Error(`Élément manquant : #${id}`);
  return node;
}

const resourcesPanel = element("resources");
const mapPanel = element("map");
const buildPanel = element("build");
const collectPanel = element("collect");
const status = element("status");
const names: Record<Resource, string> = {
  food: "🌾 Nourriture",
  wood: "🪵 Bois",
  stone: "🪨 Pierre",
};

function load() {
  try {
    return parseSave(localStorage.getItem(SAVE_KEY)) ?? initial();
  } catch {
    return initial();
  }
}

let state = load();
let selected: BuildingId = "farm";

function save(): boolean {
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify(state));
    return true;
  } catch {
    return false;
  }
}

function renderResources(): void {
  resourcesPanel.textContent = [
    ...RESOURCE_IDS.map((id) => `${names[id]} : ${Math.floor(state.resources[id])}`),
    `👥 5/${capacity(state)}`,
  ].join("  |  ");
}

function renderMap(): void {
  mapPanel.replaceChildren(...state.map.map((tile, index) => {
    const button = document.createElement("button");
    button.className = tile.terrain;
    button.textContent = tile.building !== null
      ? buildings[tile.building].icon
      : tile.terrain === "forest" ? "🌲" : tile.terrain === "water" ? "≈" : "·";
    button.title = tile.building ?? tile.terrain;
    button.onclick = () => {
      status.textContent = build(state, index, selected)
        ? "Construction réussie" : "Terrain occupé, invalide ou ressources insuffisantes";
      renderMap();
      renderResources();
    };
    return button;
  }));
}

for (const id of RESOURCE_IDS) {
  const button = document.createElement("button");
  button.textContent = "+1 " + names[id];
  button.onclick = () => {
    collect(state, id);
    renderResources();
  };
  collectPanel.append(button);
}

for (const id of BUILDING_IDS) {
  const building = buildings[id];
  const button = document.createElement("button");
  const costs = RESOURCE_IDS.flatMap((resource) => {
    const amount = building.cost[resource];
    return amount === undefined ? [] : [`${amount} ${names[resource]}`];
  });
  button.textContent = `${building.icon} ${building.name} (${costs.join(", ")})`;
  button.dataset.id = id;
  button.classList.toggle("selected", id === selected);
  button.onclick = () => {
    selected = id;
    buildPanel.querySelectorAll("button").forEach((choice) => {
      choice.classList.toggle("selected", choice.dataset.id === id);
    });
  };
  buildPanel.append(button);
}

element("save").onclick = () => {
  status.textContent = save() ? "Sauvegardé" : "Sauvegarde impossible";
};
element("reset").onclick = () => {
  if (!confirm("Effacer la partie actuelle ?")) return;
  state = initial();
  const saved = save();
  status.textContent = saved ? "Nouvelle partie" : "Nouvelle partie, sauvegarde impossible";
  renderMap();
  renderResources();
};
setInterval(() => { tick(state, 1); renderResources(); }, 1000);
setInterval(save, 10000);
renderMap();
renderResources();
