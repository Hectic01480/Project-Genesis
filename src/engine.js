export const buildings={farm:{name:"Ferme",icon:"🌾",cost:{wood:10},output:"food"},mill:{name:"Scierie",icon:"🪵",cost:{wood:5,stone:5},output:"wood"},quarry:{name:"Carrière",icon:"⛏️",cost:{wood:10},output:"stone"},house:{name:"Maison",icon:"🏠",cost:{wood:15,stone:5}}};
export function initial(){return {version:1,resources:{food:30,wood:20,stone:10},map:Array.from({length:144},(_,i)=>({terrain:i===78?"grass":Math.random()<.16?"water":Math.random()<.25?"forest":"grass",building:null}))}}
export function build(s,i,id){const b=buildings[id],t=s.map[i];if(!b||!t||t.terrain!=="grass"||t.building||Object.entries(b.cost).some(([k,v])=>s.resources[k]<v))return false;for(const [k,v] of Object.entries(b.cost))s.resources[k]-=v;t.building=id;return true}
export function tick(s,dt){for(const t of s.map){const k=buildings[t.building]?.output;if(k)s.resources[k]+=dt}}
export function capacity(s){return 5+5*s.map.filter(t=>t.building==="house").length}
