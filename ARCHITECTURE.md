# Architecture

Le prototype reste composé d'une page HTML et de modules TypeScript, servis et compilés par Vite, sans framework d'interface.

- `src/engine.ts` : simulation sans accès au DOM, bâtiments déclaratifs et temps en secondes.
- `src/save.ts` : lecture et validation des sauvegardes v1, toujours sous la clé `genesis-v1` dans le stockage local du navigateur.
- `src/main.ts` : interface, boucle de production et persistance.
- `test/engine.test.mjs` : tests déterministes du moteur et des sauvegardes avec le runner natif de Node.js.

L'introduction de React, Zustand, Phaser ou IndexedDB est hors périmètre de cette migration. La boucle de jeu et les règles de production et de construction restent les mêmes.
