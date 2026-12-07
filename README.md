# Project Genesis

City builder incrémental roguelite solo. Lire [AGENTS.md](AGENTS.md) avant de contribuer.

## Lancer le jeu

Avec Node.js 24 LTS :

```sh
npm ci
npm run dev
```

Ouvrir http://localhost:8000. Si tu jouais déjà sur cette adresse, ta sauvegarde locale v1 est importée sans écraser l’original. Utiliser le même hôte et le même port que l'ancien serveur : `localhost` et `127.0.0.1` ont des sauvegardes distinctes. Arrêter l'ancien serveur Python avant de lancer Vite sur le même port.

## Jouer à la première boucle Origins

- Construis un cueilleur, puis affecte-lui un adulte dans **Village et métiers**. Les bâtiments ne produisent rien sans travailleur.
- Construis un bûcheron ou ramasse du bois à la main. Place ensuite un abri pour passer de 5 à 8 places.
- Garde au moins 20 nourriture en réserve et attends environ 2 min 52 s à partir de zéro croissance pour accueillir un adulte. Tu peux ensuite l’affecter comme les autres.
- Une pénurie réduit temporairement la production et suspend la croissance, sans perdre d’habitant. La collecte manuelle reste disponible.

## Vérifier une modification

```sh
npm test
npm run build
npm run preview
```

`npm test` vérifie le moteur et la lecture des sauvegardes. `npm run build` vérifie les types avant de produire `dist/`. `npm run preview` sert cette version localement pour la vérifier dans un navigateur.
