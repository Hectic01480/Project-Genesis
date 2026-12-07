import {buildings,initial,build,tick,capacity} from "./engine.js";
const key="genesis-v1";let s=initial(),selected="farm";try{const x=JSON.parse(localStorage.getItem(key));if(x?.version===1&&x.map?.length===144&&["food","wood","stone"].every(k=>Number.isFinite(x.resources?.[k])&&x.resources[k]>=0))s=x}catch{}
const $=id=>document.getElementById(id),names={food:"🌾 Nourriture",wood:"🪵 Bois",stone:"🪨 Pierre"};
function save(){try{localStorage.setItem(key,JSON.stringify(s));return true}catch{return false}}
function resources(){$("resources").textContent=Object.entries(s.resources).map(([k,v])=>names[k]+" : "+Math.floor(v)).join("  |  ")+"  |  👥 5/"+capacity(s)}
function map(){$("map").replaceChildren(...s.map.map((t,i)=>{const b=document.createElement("button");b.className=t.terrain;b.textContent=buildings[t.building]?.icon??(t.terrain==="forest"?"🌲":t.terrain==="water"?"≈":"·");b.title=t.building??t.terrain;b.onclick=()=>{$("status").textContent=build(s,i,selected)?"Construction réussie":"Terrain occupé, invalide ou ressources insuffisantes";map();resources()};return b}))}
for(const [k,n] of Object.entries(names)){const b=document.createElement("button");b.textContent="+1 "+n;b.onclick=()=>{s.resources[k]++;resources()};$("collect").append(b)}
for(const [id,b] of Object.entries(buildings)){const el=document.createElement("button");el.textContent=b.icon+" "+b.name+" ("+Object.entries(b.cost).map(([k,v])=>v+" "+names[k]).join(", ")+")";el.dataset.id=id;el.onclick=()=>{selected=id;document.querySelectorAll("#build button").forEach(x=>x.classList.toggle("selected",x.dataset.id===id))};$("build").append(el)}$("build").firstChild.classList.add("selected");
$("save").onclick=()=>{$("status").textContent=save()?"Sauvegardé":"Sauvegarde impossible"};$("reset").onclick=()=>{if(confirm("Effacer la partie actuelle ?")){s=initial();save();map();resources()}};
setInterval(()=>{tick(s,1);resources()},1000);setInterval(save,10000);map();resources();
