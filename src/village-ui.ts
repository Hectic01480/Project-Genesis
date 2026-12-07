import { buildings, capacity, slotsAt, workersAt, assignWorker, changeWorkers, type State } from "./engine.ts";
import { GROWTH_FOOD_THRESHOLD } from "./population.ts";

export function renderVillageStats(state: State, panel: HTMLElement): void {
  const { adults, fed, growth } = state.population;
  const housing = capacity(state);
  const idle = adults.filter((adult) => adult.workplace === null).length;
  const hint = !fed ? "Pénurie : production à 50 %, croissance en pause."
    : adults.length >= housing ? "Construis un abri pour agrandir le village."
    : state.resources.food < GROWTH_FOOD_THRESHOLD ? "Croissance en pause : il faut 20 nourriture en réserve."
    : `Croissance : ${Math.floor(growth * 100)} % vers un nouvel adulte.`;
  panel.textContent = `${adults.length}/${housing} adultes · ${idle} libres · Ration : ${adults.length} nourriture/min. ${hint}`;
}

export function renderAssignments(state: State, panel: HTMLElement, onChange: () => void): void {
  const sites = state.map.flatMap(({ building }, index) =>
    building && slotsAt(state, index) ? [{ index, name: buildings[building].name }] : []);
  if (sites.length === 0) {
    panel.textContent = "Construis un site de production, puis affecte tes premiers travailleurs.";
    return;
  }
  const hasIdle = state.population.adults.some(({ workplace }) => workplace === null);
  const summary = document.createElement("ul");
  for (const { index, name } of sites) {
    const row = document.createElement("li");
    const workers = workersAt(state, index);
    const text = document.createElement("span");
    text.textContent = `${name} (case ${index + 1}) : ${workers}/${slotsAt(state, index)} `;
    row.append(text);
    for (const delta of [1, -1] as const) {
      const button = document.createElement("button");
      button.type = "button";
      button.textContent = delta === 1 ? "+" : "−";
      button.setAttribute("aria-label", `${delta === 1 ? "Ajouter" : "Retirer"} un travailleur : ${name}, case ${index + 1}`);
      button.disabled = delta === 1 ? !hasIdle || workers >= slotsAt(state, index) : workers === 0;
      button.onclick = () => { if (changeWorkers(state, index, delta)) onChange(); };
      row.append(button);
    }
    summary.append(row);
  }
  const details = document.createElement("details");
  details.open = panel.querySelector("details")?.open ?? false;
  const caption = document.createElement("summary");
  caption.textContent = "Affecter les adultes individuellement";
  details.append(caption);
  const people = document.createElement("ul");
  for (const adult of state.population.adults) {
    const row = document.createElement("li");
    const label = document.createElement("label");
    label.textContent = `Adulte ${adult.id} `;
    const select = document.createElement("select");
    select.append(new Option("Libre", ""));
    for (const { index, name } of sites) {
      const option = new Option(`${name} (case ${index + 1})`, String(index));
      option.disabled = adult.workplace !== index && workersAt(state, index) >= slotsAt(state, index);
      select.append(option);
    }
    select.value = adult.workplace === null ? "" : String(adult.workplace);
    select.onchange = () => {
      const target = select.value === "" ? null : Number(select.value);
      assignWorker(state, adult.id, target);
      onChange();
    };
    label.append(select);
    row.append(label);
    people.append(row);
  }
  details.append(people);
  panel.replaceChildren(summary, details);
}
