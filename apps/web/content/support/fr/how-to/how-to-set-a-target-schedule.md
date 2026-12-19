# Comment définir un calendrier de cibles

> Un calendrier de cibles permet de juger un chiffre mensuel ou trimestriel par rapport à ce qui était dû à ce moment-là, plutôt que seulement par rapport à la cible finale.

## Quand l'utiliser

Utilisez un calendrier lorsque le bailleur attend des progrès par étapes, par exemple 100 en juin et 250 en décembre, et que vous voulez que chaque rapport montre si vous êtes dans les temps pour cette date.

## Ajouter le calendrier

1. Ouvrez l'indicateur (**Plan → Results framework → sélectionnez l'indicateur**) et allez à la section qui modifie ses détails.
2. Sous **Target schedule (optional)**, écrivez une ligne par date sous cette forme :

   ```
   2026-06-30: 100
   2026-12-31: 250
   ```

3. Sélectionnez **Save changes** dans cette section.

Les dates doivent être de vrais jours écrits en AAAA-MM-JJ. Chaque date ne peut apparaître qu'une fois. Si une ligne est illisible, DonorDesk dit laquelle et garde vos autres modifications non enregistrées jusqu'à ce que vous la corrigiez.

## Ce que vous verrez

- Une période est comparée à la dernière cible planifiée datée au plus tard de sa fin. Avant la première date, la cible du projet s'applique.
- Dans le **Data Center**, choisissez **Variance from scheduled target** pour voir l'écart, par exemple `-1 (-20%)`.
- Une période sans valeur enregistrée n'affiche rien. Elle n'est jamais affichée comme zéro.
- Les indicateurs de pourcentage et de ratio n'ont pas d'écart.

## Bon à savoir

- Un calendrier fonctionne avec des cibles cumulatives. Pour un comptage qui s'additionne chaque mois, le calendrier est comparé au total courant.
- Le calendrier fait partie de l'historique du cadre, de sorte que toute modification est enregistrée.
