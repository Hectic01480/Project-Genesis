# Architecture

Le prototype reste composé d'une page HTML et de modules TypeScript, servis et compilés par Vite, sans framework d'interface.

- `src/engine.ts` : simulation sans accès au DOM, bâtiments déclaratifs et temps en secondes.
- `src/catalog.ts` et `src/population.ts` : données économiques et règles de croissance.
- `src/save.ts` : lecture des sauvegardes v1 et v2 ; écriture v2 sous `genesis-v2` via l’interface.
- `src/village-ui.ts` : statistiques et affectations du village.
- `src/main.ts` : interface, boucle de production et persistance.
- `test/engine.test.mjs` : tests déterministes du moteur et des sauvegardes avec le runner natif de Node.js.

L'introduction de React, Zustand, Phaser ou IndexedDB est hors périmètre de cette migration. Voir le [contrat moteur #2 / #3](docs/mechanics/ENGINE_API.md) pour les points d’intégration de la recherche.
