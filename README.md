# Project Genesis

City builder incrémental roguelite solo. Lire [AGENTS.md](AGENTS.md) avant de contribuer.

## Lancer le jeu

Avec Node.js 24 LTS :

```sh
npm ci
npm run dev
```

Ouvrir http://localhost:8000. Si tu jouais déjà sur cette adresse, ta sauvegarde locale v1 est conservée. Utiliser le même hôte et le même port que l'ancien serveur : `localhost` et `127.0.0.1` ont des sauvegardes distinctes. Arrêter l'ancien serveur Python avant de lancer Vite sur le même port.

## Vérifier une modification

```sh
npm test
npm run build
npm run preview
```

`npm test` vérifie le moteur et la lecture des sauvegardes. `npm run build` vérifie les types avant de produire `dist/`. `npm run preview` sert cette version localement pour la vérifier dans un navigateur.
