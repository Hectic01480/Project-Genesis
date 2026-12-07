# Origins — Bâtiments et métiers (proposition)
Carte 32×32 cible, conserver 12×12 tant que migration non achevée. Une case par bâtiment, terrain constructible herbe; proximité orthogonale (4 voisins), terrain naturel conservé. Coûts uniques; taux par minute par travailleur sauf mention passive. Slots = maximum de travailleurs. Production nulle sans travailleur. Démolition gratuite sans remboursement, interdite si elle détruit le dernier foyer (le joueur peut le déplacer ultérieurement). Les maisons ne produisent pas. Aucun bâtiment indispensable ne nécessite un terrain rare.
| ID | Nom | Tech | Coût | Slots/métier | Recette/min ou effet |
|---|---|---|---|---|---|
| hut | Abri | départ | 15 wood, 5 stone | 0 | +3 logement |
| gatherer | Cueilleur | départ | 10 wood | 2 gatherer | +12 food |
| woodcutter | Bûcheron | départ | 10 wood | 2 lumberjack | +12 wood |
| quarry | Carrière | départ | 10 wood | 2 miner | +10 stone |
| flint_pit | Silex | T01 | 15 wood, 10 stone | 2 miner | +6 flint |
| hearth | Foyer | T02 | 20 stone, 10 wood | 0 | +2 knowledge/min passif, unique; T04 rend le savoir visible |
| workshop | Atelier | T03 | 25 wood, 10 stone | 2 artisan | 4 wood + 4 flint -> 2 tools |
| storyteller | Cercle oral | T05 | 20 wood, 5 tools | 2 scholar | +6 knowledge |
| well | Puits | T06 | 30 stone, 10 wood | 2 water_carrier | +20 water |
| fiber_patch | Fibrairie | T07 | 15 wood | 2 gatherer | +8 fiber |
| ropewalk | Corderie | T08 | 20 wood, 5 tools | 2 artisan | 6 fiber -> 2 rope |
| hunter | Camp de chasse | T09 | 20 wood, 5 tools | 2 hunter | +8 food, +3 hide |
| clay_pit | Argilière | T10 | 20 wood, 5 tools | 2 miner | +8 clay |
| kitchen | Cuisine | T11 | 30 stone, 5 pottery | 2 cook | 6 grain + 2 water -> 15 food |
| stockpile | Réserve | T12 | 40 wood, 10 stone | 0 | +200 à chaque stock local plafonné |
| lodge | Longue maison | T13 | 60 wood, 15 rope | 0 | +8 logement |
| kiln | Four | T14 | 40 stone, 20 wood | 2 artisan | 4 clay + 2 wood -> 2 pottery |
| fishery | Pêcherie | T15 | 30 wood, 10 rope | 2 hunter | +15 food |
| field | Champ | T16 | 30 wood, 5 tools | 2 farmer | 4 water -> 12 grain |
| pen | Enclos | T17 | 40 wood, 10 rope | 2 farmer | 4 grain + 2 water -> 10 food, 2 hide |
| granary | Grenier | T18 | 30 wood, 15 pottery | 0 | +500 food et grain |
| tannery | Tannerie | T19 | 30 wood, 10 tools | 2 artisan | 2 hide -> +2 knowledge (artisanat expérimental) |
| clinic | Hutte de soin | T20 | 40 wood, 10 pottery | 1 healer | +10% croissance si occupée, unique |
| brickworks | Briqueterie | T22 | 50 stone, 20 pottery | 2 artisan | 4 clay + 2 wood -> 3 brick |
| monument | Monument | T40 | 200 stone, 100 brick, 50 tools | 0 | condition prestige, unique |
10 métiers : gatherer, lumberjack, miner, artisan, scholar, water_carrier, hunter, cook, farmer, healer. Affectation individuelle ou globale; un habitant adulte = un slot maximum. Les traits individuels (productif, apprenti, sociable) sont cosmétiques en première itération, puis bonus à valider. Les bâtiments existants du prototype restent compatibles via migration explicite (farm, mill, quarry, house). Pas de suppression silencieuse de sauvegarde.
## Adjacence
Bûcheron +10% par forêt voisine, carrière/silex +10% par roche si disponible, pêche +15% par eau, champ +10% par puits, atelier +10% par foyer; plafond +40% total par bâtiment. Roche naturelle facultative. Afficher le bonus avant placement. Aucun bonus négatif. Multiplicateur de recette appliqué aux intrants et extrants.
