# Origins — Équilibrage initial (hypothèses non testées)
Cible officielle : premier prestige en 60–120 min de jeu actif, progression tranquille. Les nombres sont un point de départ, non une garantie. Simulation déterministe, dt en secondes, recettes exprimées/minute. Débit effectif = débit de base × travailleurs × (1 + bonus proximité) × (1 + bonus tech) × (1 + bonus héritage) × facteur satisfaction. Pour un bâtiment passif, travailleurs=1. Les recettes sont traitées dans un ordre stable, avec budget de stock disponible; éviter que l'ordre d'affectation change le résultat. Utiliser pas fixe 1 s, même moteur en ligne et hors ligne.
## Population
Départ 5 adultes, capacité 5. Consommation 1 food/adulte/min; eau consommée uniquement par recettes en V0.1. Si nourriture manque, satisfaction 0,5 et croissance suspendue; aucune mort ni perte irréversible. Récolte manuelle toujours possible. Croissance : accumulateur +0,35 habitant/min si nourriture >= 20, capacité libre, satisfaction normale; appliquer bonus de croissance. Chaque seuil 1 ajoute un adulte; plafonner à capacité, ne pas accumuler une réserve de naissances à capacité pleine. Âge et noms individuels en première version purement descriptifs; pas de vieillissement mortel. Affectations globales et individuelles synchronisées.
## Parcours cible
| Minutes | Jalons |
|---|---|
| 0–10 | collecte, silex, feu, outils, savoir |
| 10–25 | cercle oral, eau, fibres, logement |
| 25–45 | agriculture, poterie, chaînes de transformation |
| 45–75 | spécialisation, recherche avancée |
| 75–120 | proto-écriture, monument, prestige |
Coût total savoir T05–T40 : calculer depuis les données; exemple de débit avec 2 chercheurs + foyer = 14/min avant bonus, 4 chercheurs = 26/min. Le joueur doit pouvoir augmenter le débit; calibrer par tests et non par temporisation forcée. Vérifier également croissance : 15 nouveaux habitants à 0,35/min prennent environ 43 min avec capacité et nourriture disponibles.
## Hors connexion
Temps écoulé = clamp(now - lastSavedAt, 0, 28800 s), simuler sans actions manuelles ni événements interactifs nouveaux, avec règles normales et plafonds. Arrêt des recettes sans intrants; sauvegarder immédiatement résultat et timestamp pour éviter le double crédit. Horloge reculée = 0. Test de 0, 8 et 24 h; 24 h doit donner le même résultat que 8 h.
## Biomes et événements (première tranche proposée)
Forêt : +10% wood; plaine : +10% grain; rivière : +10% fishery. Générer chaque carte avec au moins 40 cases constructibles connectées et accès aux ressources sans blocage. Appliquer le bonus biome dans la catégorie proximité avec plafond documenté. Événement toutes les 8–12 minutes actives après T05, au plus un en attente; ignorer sans pénalité. Exemples : voyageurs (accueillir un adulte si place ou recevoir 20 food), découverte de silex (20 flint ou 10 knowledge), pluie (30 water ou +10% grain pendant 5 min), fête (dépenser 20 food pour +10% savoir 5 min ou refuser), artisan itinérant (10 tools ou 20 wood). Les ressources récompensées doivent être débloquées; plafonner gains. Pas de pertes catastrophiques. Étendre à 20 événements après validation.
## Recette de validation
1. Simuler départ sans clics puis parcours manuel minimal : accès T04 sans savoir préalable.
2. Tester affectation, consommation, blocage des recettes, adjacence et stockage.
3. Trois runs actifs : joueur novice, optimisateur, joueur occasionnel; relever temps T04/T16/T40, population, stocks, périodes d'inactivité.
4. Si médiane hors 60–120 min, ajuster coûts et débits de recherche avant d'ajouter du contenu.
5. Tester absence 8 h, sauvegarde ancienne, carte défavorable, prestige et double crédit.
Objectifs 20 événements, 30 succès et 3 biomes : les succès et 15 événements supplémentaires restent à spécifier. Aucun test de gameplay exécuté pour cette proposition.
