# Prestige — Révolution civilisationnelle (proposition)
Décision officielle : Préhistoire -> Antiquité au premier prestige, puis âge suivant à chaque prestige; reset intégral sauf héritage. Pas de prestige intermédiaire dans V0.1 (non validé).
## Conditions proposées
40 technologies acquises, monument construit, population >= 20, nourriture >= 100. Afficher les conditions seulement à partir de T36. Bouton avec récapitulatif et confirmation explicite. Aucun déclenchement automatique.
## Essence
Gain = 5 + floor(population/10) + floor(knowledge restant/200), plafonné à 15 au premier âge. Le savoir restant ne doit pas rendre le farming obligatoire : minimum 7 à 20 habitants. Héritage proposé : points d'essence dépensables pour trois branches, rangs 1–3, coûts 1/2/3 par rang; industrie +5% débit extraction/rang, science +5% savoir/rang, nature +5% croissance/rang. Effets additifs par catégorie; aucune mécanique de bonus n'est définitive avant validation.
## Transaction
Conserver essence disponible, rangs acquis, âge atteint, statistiques historiques et succès permanents (dans héritage). Réinitialiser carte, seed de run, stocks, population, bâtiments, technologies, affectations, événements et temps de run. Créer une sauvegarde de transition atomique avec identifiant de prestige unique; éviter double récompense après rechargement. Tant que l'Antiquité n'est pas jouable, ne pas détruire la partie : écran de fin Origins, aperçu et possibilité de continuer; transition réelle désactivée. Tester double clic, rechargement, ressources négatives et conservation des seuls champs hérités.
