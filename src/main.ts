import {
  MAP_WIDTH, build, buildings, collect, getAvailableBuildings, getCollectableResources, getVisibleResources, initial, tick,
  type BuildingId, type State,
} from "./engine.ts";
import { LOCAL_RESOURCE_IDS, resourceNames } from "./catalog.ts";
import { LEGACY_SAVE_KEY, parseSave, SAVE_KEY } from "./save.ts";
import { renderAssignments, renderVillageStats } from "./village-ui.ts";

function element(id: string): HTMLElement {
  const node = document.getElementById(id);
  if (!node) throw new Error(`Élément manquant : #${id}`);
  return node;
}

const resourcesPanel = element("resources");
const mapPanel = element("map");
const buildPanel = element("build");
const collectPanel = element("collect");
const villageStats = element("village-stats");
const assignmentsPanel = element("assignments");
const status = element("status");

function load(): { state: State; warning?: string } {
  try {
    const current = localStorage.getItem(SAVE_KEY);
    const old = localStorage.getItem(LEGACY_SAVE_KEY);
    const currentState = parseSave(current);
    if (currentState) return { state: currentState };
    const legacy = parseSave(old);
    if (current !== null || (old !== null && !legacy)) {
      return {
        state: legacy ?? initial(),
        warning: "Sauvegarde illisible. La sauvegarde automatique est en pause.",
      };
    }
    return { state: legacy ?? initial() };
  } catch {
    return { state: initial(), warning: "Stockage local indisponible." };
  }
}

const loaded = load();
let state = loaded.state;
let autosave = loaded.warning === undefined;
let selected: BuildingId = "gatherer";
if (loaded.warning) status.textContent = loaded.warning;

function save(): boolean {
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify(state));
    return true;
  } catch {
    return false;
  }
}

function renderStats(): void {
  resourcesPanel.textContent = getVisibleResources(state)
    .map((id) => `${resourceNames[id]} : ${Math.floor(state.resources[id] + 1e-9)}`)
    .join("  |  ");
  renderVillageStats(state, villageStats);
}

function refreshAssignments(): void {
  renderAssignments(state, assignmentsPanel, refreshAssignments);
  renderStats();
}

function renderMap(): void {
  mapPanel.replaceChildren(...state.map.map((tile, index) => {
    const button = document.createElement("button");
    button.className = tile.terrain;
    button.textContent = tile.building !== null
      ? buildings[tile.building].icon
      : tile.terrain === "forest" ? "🌲" : tile.terrain === "water" ? "≈" : "·";
    const title = tile.building === null ? tile.terrain : buildings[tile.building].name;
    button.title = title;
    button.setAttribute("aria-label", `Case ${index + 1} : ${title}`);
    button.onclick = () => {
      if (!build(state, index, selected)) {
        status.textContent = "Terrain occupé, invalide ou ressources insuffisantes";
        return;
      }
      status.textContent = `${buildings[selected].name} : construction réussie`;
      renderMap();
      refreshAssignments();
    };
    return button;
  }));
}
mapPanel.style.gridTemplateColumns = `repeat(${MAP_WIDTH}, 1fr)`;

function renderCatalog(): void {
  collectPanel.replaceChildren();
  buildPanel.replaceChildren();
  for (const id of getCollectableResources(state)) {
    const button = document.createElement("button");
    button.textContent = "+1 " + resourceNames[id];
    button.onclick = () => {
      if (!collect(state, id)) status.textContent = "Le stock de cette ressource est plein.";
      renderStats();
    };
    collectPanel.append(button);
  }

  for (const id of getAvailableBuildings(state)) {
    const building = buildings[id];
    const button = document.createElement("button");
    const costs = LOCAL_RESOURCE_IDS.flatMap((id) => {
      const amount = building.cost[id];
      return amount === undefined ? [] : [`${amount} ${resourceNames[id]}`];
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
}

element("save").onclick = () => {
  const saved = save();
  if (saved) autosave = true;
  status.textContent = saved ? "Sauvegardé" : "Sauvegarde impossible";
};
element("reset").onclick = () => {
  if (!confirm("Effacer la partie actuelle ?")) return;
  state = initial();
  const saved = save();
  if (saved) autosave = true;
  status.textContent = saved ? "Nouvelle partie" : "Nouvelle partie, sauvegarde impossible";
  selected = "gatherer";
  renderCatalog();
  renderMap();
  refreshAssignments();
};
setInterval(() => {
  const before = state.population.adults.length;
  tick(state, 1);
  if (state.population.adults.length !== before) refreshAssignments();
  else renderStats();
}, 1000);
setInterval(() => { if (autosave) save(); }, 10000);
renderCatalog();
renderMap();
refreshAssignments();
