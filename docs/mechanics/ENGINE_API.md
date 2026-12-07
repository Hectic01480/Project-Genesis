# Contrat moteur — jonction des tickets #2 et #3

Le moteur est mutable, déterministe et sans DOM. L’interface et la sauvegarde restent des adaptateurs. Chaque fonction de commande retourne un booléen de succès ou une quantité réellement créditée. Les actions acceptées ne passent ni par le DOM ni par `localStorage`.

## État et catalogue

- `src/engine.ts` : `State { version, resources, map, population }`. La carte reste en 12×12. Les cases sont indexées de 0 à 143 ; les libellés de l’interface commencent à 1. Aucun champ de technologies n’est ajouté en #2.
- `src/catalog.ts` : IDs stables des 14 ressources locales, coûts en `Amounts`, plafonds, bâtiments et métiers. Seules nourriture, bois et pierre sont récoltables et visibles dans #2. Les stocks locaux avancés commencent à zéro. L’essence ne doit pas entrer dans les stocks locaux.
- `getVisibleResources(state)`, `getCollectableResources(state)`, `getAvailableBuildings(state)` et `collect(state, resource)` sont les points de branchement pour les déblocages du #3. Le catalogue garde les mêmes IDs que la spécification. Distinguer une ressource visible d’une ressource récoltable à la main.
- `capacity(state)`, `slotsAt(state, index)`, `workersAt(state, index)`, `assignWorker(state, id, index | null)` et `changeWorkers(state, index, ±1)` sont l’interface population. Affecter par case, jamais par simple chaîne métier : deux sites d’un même métier restent distincts. L’identifiant adulte est conservé dans la sauvegarde et le 0 est un index de case valide.

## Économie et simulation

- `trySpend(state, costs)` valide puis débite tous les coûts, ou n’en débite aucun. La recherche doit vérifier ses prérequis, débiter puis enregistrer le déblocage une seule fois.
- `gainResource(state, id, units)` retourne la quantité effectivement créditée. Tant qu’un stock dépasse son plafond, il est conservé mais ne peut plus augmenter. `getResourceCapacity` permet d’étendre les plafonds.
- `tick(state, seconds = 1)` répète des pas entiers d’une seconde. Les débits de catalogue restent en unités/minute/travailleur. La ration est évaluée sur le stock en début de pas. En pénurie, le reliquat de nourriture est consommé, la production est divisée par deux et la croissance est suspendue. La production est créditée en fin de pas ; le seuil de croissance utilise ce stock final. Pas de décès ni de réserve de naissances à capacité pleine.
- Pour #3 : étendre cette boucle plutôt que créer un deuxième minuteur pour le savoir. Un foyer passif aura un débit explicite sans travailleur. Les recettes à intrants devront répartir un budget stable après la ration, vérifier tous les intrants et sorties avant débit, et créditer les sorties en fin de pas. Des règles de bonus sont à brancher dans la production, pas dans l’interface.

## Sauvegarde et partage des fichiers

- `src/save.ts` lit v1 et v2. Les anciennes maisons gardent +5 logement ; les nouveaux abris donnent +3. Les bâtiments v1 sont convertis sur place. Les cinq adultes importés sont libres : aucun métier n’est imposé. La clé `genesis-v1` est conservée comme sauvegarde d’origine ; le nouveau jeu écrit sous `genesis-v2`.
- #2 possède les règles de population dans `src/population.ts` et leurs contrôles dans `src/village-ui.ts`. #3 peut isoler les règles de technologie dans `src/research.ts` puis rebaser les petits raccordements à `engine.ts`, `catalog.ts`, `save.ts` et `main.ts` après revue de #2. Ajouter un test de migration avant de faire évoluer le schéma.
- #2 ne livre ni déblocages, ni recettes à intrants, ni hors-ligne, ni prestige, ni agrandissement de la carte. La boucle jouable est collecte → production avec travailleurs → logement → croissance.
