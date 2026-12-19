# Comment construire un cadre logique

Le cadre logique (cadre de résultats) est la colonne vertébrale de votre reporting : buts, effets, produits et activités, avec des indicateurs pour les mesurer. Qui peut le modifier : Admin, Project Manager et M&E Officer.

Ouvrez **Projects → your project → Plan → Results framework**.

## Option A : importer depuis Excel ou CSV (le plus rapide)

1. Sur la page **Results framework**, cliquez sur **Download template** et remplissez la feuille **Logframe** (une ligne par élément avec son code, niveau, titre et code parent).
2. Cliquez sur **Import logframe**, puis **Upload Excel/CSV** et choisissez le fichier (XLSX, CSV ou TXT).
3. **Révisez le contenu analysé** affiché à l'écran, puis créez les enregistrements.
4. Les éléments sont créés avec leurs liens parents. Les lignes dont le **code existe déjà sont ignorées**, ré-importer est donc sans risque.
5. Remplissez la feuille **Indicators** et importez-la depuis l'écran d'import des indicateurs (**Import indicators** sur la page Logframe, puis **Upload Excel/CSV**). Par défaut, le code d'un indicateur doit correspondre au code d'un élément du cadre logique de ce projet. Pour mettre **plusieurs indicateurs sous un même élément**, remplissez la colonne facultative **Logframe Code** (dernière colonne du modèle) avec le code de l'élément ; le code propre de l'indicateur peut alors être n'importe quoi d'unique.

## Option B : coller ou dicter votre liste de résultats

Sur le même écran d'import, vous n'avez pas besoin de fichier. Saisissez, collez ou dictez votre liste de résultats dans la zone : une ligne par résultat, commençant par son niveau (**Goal**, **Outcome**, **Output**, **Activity**) ou un code comme *1.1.2*, indentée pour montrer ce qui se trouve sous quoi :

```
Goal: Improved child health in Kisumu County
  Outcome 1: Fewer children under five with diarrhoea
    Output 1.1: 40 water points rehabilitated
      Activity 1.1.1: Train water committees
```

Modifiez le texte si besoin, puis cliquez sur **Create logframe items**. Le même écran (fichier, coller ou dicter) sert à importer des indicateurs, des enregistrements de preuves et des activités.

## Option C : réutiliser le cadre logique d'un autre projet

Lorsque le cadre logique d'un projet est vide et que votre espace de travail a d'autres projets, la page Logframe propose **Reuse another project's logframe**. Choisissez le projet et cliquez sur **Copy logframe and indicators**. La hiérarchie des résultats et les définitions des indicateurs (codes, cibles, unités, fréquence, calcul) sont copiées. **Les valeurs enregistrées, preuves, activités, indicateurs retirés et responsables ne sont pas copiés.** La copie n'est proposée que vers un cadre logique vide, donc rien n'est dupliqué. Vous pouvez aussi le faire lors de la [création d'un projet](/support/how-to/create-a-project).

## Option D : choisir dans la bibliothèque sectorielle

Cliquez sur **Choose from the library** sur la page Logframe pour des résultats et indicateurs prêts à l'emploi pour votre secteur, chacun avec sa définition et la façon dont il est habituellement collecté. Rien n'est ajouté tant que vous n'appuyez pas sur **Add** ; chaque indicateur arrive sans valeur de référence ni cible, et démarre comme **not yet reviewed**. Voir [La bibliothèque sectorielle](/support/getting-started/sector-library).

## Option E : construire à la main

1. Cliquez pour ajouter un élément du cadre logique. Choisissez son **niveau** (Goal, Outcome, Output ou Activity), donnez-lui un **code** et un titre, et choisissez son **parent** avec le sélecteur d'éléments.
2. Ajoutez des éléments enfants sous chaque parent.
3. Ajoutez des indicateurs (voir ci-dessous).

## Ajouter le raisonnement et les hypothèses

Sélectionnez **Edit** sur n'importe quel résultat pour corriger son titre ou sa description, et écrire **pourquoi il mène au résultat au-dessus** et **ce qui doit être vrai** pour qu'il le fasse (ses hypothèses). Lorsque vous ajoutez un résultat, ouvrez **Logic (optional)** pour les écrire aussitôt. Les deux sont facultatifs, et conservés avec chaque version du cadre. Un import Excel ou CSV lit aussi des colonnes facultatives **Assumptions** et **Rationale** lorsque votre feuille en a.

## Le lire comme un cadre de résultats ou un cadre logique

Au-dessus de la hiérarchie, choisissez **Results framework** ou **Logframe**. C'est le même ensemble de résultats et d'indicateurs, montré de deux façons :

- **Results framework** : But, effet et produit avec le raisonnement de chacun, et les noms des indicateurs. Les activités sont omises.
- **Logframe** : chaque niveau avec la valeur de référence, la cible, l'unité, le moyen de vérification, la source de données et la fréquence de chaque indicateur, et les hypothèses.

Une valeur que personne n'a définie s'affiche comme un tiret, jamais comme zéro. **Download Word** et **Download PDF** (pour les personnes qui peuvent exporter) vous donnent le même tableau en fichier.

## Utiliser les mots de votre bailleur

Dans **Settings → Setup → Reporting profile → Results framework wording**, choisissez les termes de votre bailleur (par exemple USAID, FCDO, Union européenne, Nations Unies) ou saisissez les vôtres. Les niveaux, les titres de page et les fichiers téléchargés utilisent alors ces mots. Vos résultats et indicateurs ne changent pas ; seuls les mots à l'écran changent.

## Réorganiser la hiérarchie

La **Logframe hierarchy** est un arbre. Faites glisser un élément pour le réordonner ou déposez-le sous un autre élément pour changer son parent. Il y a aussi un menu **Move to** (y compris « top level ») pour le clavier et le tactile. L'ordre que vous définissez est conservé.

## Ajouter un indicateur

1. Cliquez sur **New indicator** et choisissez l'**élément du cadre logique** qu'il mesure.
2. Saisissez le **nom de l'indicateur** et le type : Number, Percentage, Yes/No, Text, Ratio, Currency ou Custom.
3. Définissez **valeur de référence**, **cible**, **unité** et **fréquence**. Les quatre sont requises pour un indicateur quantitatif avant que le projet puisse être prêt pour le reporting.
4. Ajoutez éventuellement **data source** et **means of verification**.
5. Pour les indicateurs de pourcentage et de ratio, vous êtes conduit à **définir le calcul** (voir ci-dessous).
6. **Record a breakdown** : cochez-le pour saisir les résultats ventilés par sexe, tranche d'âge et handicap. Il est coché pour vous lorsque l'unité compte des personnes (personnes, ménages, enfants, participants…) ; décochez-le si vous n'en avez pas besoin. La grille de valeurs affiche alors un bouton **Breakdown**. Pour les indicateurs Number et Currency, chaque ventilation doit s'additionner au total de la période.

À l'enregistrement, la page confirme où il est allé, par exemple *Indicator saved under Output 2.2*. Vérifiez cette ligne : c'est le moyen le plus rapide de repérer un mauvais parent.

## Définir comment un indicateur est calculé

Ouvrez un indicateur et utilisez **Calculation** :

- **Reporting basis :** *Reported directly (latest value)*, *Sum of period values* (décomptes qui s'additionnent), *Average of values*, *Highest value*, *Lowest value*, ou *Cumulative to date*.
- **Pourcentage / ratio :** choisissez les indicateurs **numerator** et **denominator**. Tant que ce n'est pas défini, ces indicateurs s'affichent « Not calculable » dans les rapports.
- **Direction of progress :** Higher is better, Lower is better, ou Neutral (descriptif seulement).

Les nouveaux brouillons utilisent le calcul enregistré.

## Corriger une erreur sans tout reconstruire

Mauvais parent, faute de frappe dans la cible, ventilation manquante, indicateur devenu inutile ? Ouvrez l'indicateur et utilisez **Edit indicator** : modifiez les champs, **Move indicator** vers un autre élément du cadre logique, ou **Remove indicator** (supprimé s'il n'a pas de valeurs, archivé s'il en a ; les archivés peuvent être restaurés depuis la page Logframe). Voir [Comment corriger, déplacer ou supprimer un indicateur](/support/how-to/fix-or-remove-an-indicator).

## Page de l'indicateur

Chaque page d'indicateur montre une **progress card** (part de la distance de la valeur de référence à la cible, et la dernière ventilation de période), un **historique** des mises à jour et le **verification pipeline**.

## Conseils

- Utilisez des codes courts et stables (OUT-1, OC-2). Ils servent pour les imports.
- Fixez valeurs de référence et cibles avant de saisir des valeurs.
- Le projet n'est pas prêt pour le reporting tant qu'il n'a pas au moins un indicateur et que chaque indicateur quantitatif n'est pas complet. Voir [Comprendre la préparation du rapport](/support/getting-started/report-readiness).
