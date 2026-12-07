# Origins — Ressources (proposition v0.1)
Toutes les quantités sont des unités abstraites. IDs stables en anglais, labels FR. Stock initial : food 30, wood 20, stone 10, autres 0. Récolte manuelle +1 par action pour food, wood, stone; flint après T01, clay après T10, fiber après T07. Les actions manuelles restent possibles sans travailleurs. Pas de vente ni de monnaie à cet âge.
| ID | Nom | Déblocage | Usage | Capacité de base |
|---|---|---|---|---:|
| food | Nourriture | départ | habitants, recherche | 500 |
| wood | Bois | départ | bâtiments, feu, outils | 500 |
| stone | Pierre | départ | bâtiments, outils | 500 |
| flint | Silex | T01 | outils | 300 |
| fiber | Fibres | T07 | corde, vêtements | 300 |
| water | Eau | T06 | cuisine, agriculture | 500 |
| clay | Argile | T10 | poterie, briques | 300 |
| tools | Outils | T03 | recherche, bâtiments | 200 |
| rope | Corde | T08 | bâtiments, pêche | 200 |
| hide | Peaux | T09 | vêtements, élevage | 200 |
| pottery | Poterie | T14 | stockage, recherche | 200 |
| grain | Céréales | T16 | nourriture | 500 |
| brick | Briques | T22 | construction | 300 |
| knowledge | Savoir | T04 | technologies | illimité |
| essence | Essence | prestige | héritage | illimité |
Les 14 premières ressources sont locales; essence permanente. Masquer les ressources non débloquées. Ne jamais rendre un stock négatif. Les bâtiments de stockage augmentent les plafonds sans perte lors d'une réduction de capacité (bloquer la production excédentaire). Les recettes consomment seulement si intrants et espace de sortie sont disponibles; appliquer un facteur de débit commun à tous les intrants et extrants. Voir BUILDINGS.md. Les recettes manuelles : 2 wood + 2 flint -> 1 tools (T03); 3 fiber -> 1 rope (T08); 2 clay + 1 wood -> 1 pottery (T14). Pas de récolte manuelle de savoir : le foyer fournit le premier savoir.
