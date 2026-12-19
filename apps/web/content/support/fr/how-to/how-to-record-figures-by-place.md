# Comment enregistrer un chiffre pour chaque lieu (et obtenir une carte)

Une carte montre les résultats **par lieu**, chaque chiffre doit donc être enregistré pour un lieu. Vous le faites une fois par indicateur en activant **record by place**. Ensuite, le panneau Record et les écrans de saisie demandent un nombre par lieu, additionnent le total pour vous, et la carte a de quoi dessiner.

## L'activer pour un indicateur

1. Ouvrez **Projects → your project → Plan → Results framework** et modifiez l'indicateur (son lien **Edit**).
2. Cochez **Record one figure for each place. The total is added up for you, and the map shows each place.**
3. Enregistrez. DonorDesk suggère le niveau d'enregistrement (par exemple les districts) à partir des lieux que le projet utilise déjà ; vous pouvez le changer. Les indicateurs qui s'additionnent (décomptes) sont ceux qu'il suggère d'activer. Un indicateur **calculé** ne peut pas être enregistré par lieu, car sa valeur est calculée, pas saisie. Un **taux** peut être enregistré par lieu, mais les taux ne sont jamais additionnés (voir ci-dessous).

Si votre projet a été configuré avec l'assistant et que vous avez coché des lieux, l'assistant enregistre déjà chaque décompte par lieu pour vous.

## Saisir les chiffres

1. Cliquez sur **+ Record**, choisissez **A number** et prenez l'indicateur ([Comment enregistrer des données](/support/how-to/record-data)). En dessous, vous voyez une case pour chaque lieu que le projet utilise (les lieux de son plan ou des chiffres qu'il a déjà).
2. Saisissez un chiffre pour chaque lieu qui en a un. Une **case vide est écartée** ; elle n'est jamais comptée comme 0.
3. Pour ajouter un lieu qui n'est pas listé, saisissez son nom ; DonorDesk l'associe à votre liste de lieux et ne devine jamais.
4. Pour un décompte, le **total** est la somme de ce que vous avez saisi. Pour un taux, saisissez vous-même le chiffre global : DonorDesk n'additionne ni ne moyenne jamais les taux entre lieux. Enregistrez comme d'habitude.

Les mêmes lignes sont sur l'écran d'indicateurs du rapport (**Breakdown**, par lieu) et dans le dossier hors ligne pour l'application de terrain.

## Partir d'un lieu à la place

Lorsque vous êtes allé à un endroit et avez plusieurs choses à saisir, partez du lieu :

1. Cliquez sur **+ Record** et choisissez **Everything at a place**.
2. Choisissez le lieu (le dernier utilisé est en haut ; tapez pour chercher). Choisissez le jour : **Today**, **Yesterday** ou **Pick a day**. La période en découle.
3. Vous voyez **Planned here** (vos activités planifiées à ce lieu, ou dans un lieu à l'intérieur, sur cette période : touchez-en une et répondez à **What happened?**) et **Figures for this place** (chaque indicateur mesuré là, avec ce qui est déjà enregistré).
4. Saisissez les chiffres et appuyez sur **Save**. Seules les cases que vous avez modifiées sont envoyées. Chaque chiffre est ajouté à ce lieu seulement : quelqu'un qui saisit un autre lieu en même temps ne vous écrase pas, et le total de l'indicateur est additionné à partir de tous les lieux. Si quelqu'un a changé la même case depuis votre ouverture, rien n'est enregistré et on vous dit de recharger.
5. **Split this figure** (sous une case) permet de ventiler le chiffre du lieu par sexe, tranche d'âge, handicap ou autre groupe. Les groupes doivent s'additionner au chiffre du lieu. Lorsque chaque lieu a la même ventilation, la ventilation à l'échelle du projet est additionnée pour vous.

**Change place** garde le jour, pour que vous puissiez passer de lieu en lieu. Cela fonctionne aussi hors ligne, pour les périodes ouvertes en ce moment, une fois que vous avez de nouveau téléchargé le projet dans l'application de terrain.

## Saisir tous les lieux d'un coup (By place)

Sur l'écran **Inputs → Indicators** d'un rapport, passez de **By indicator** à **By place**. Les lignes sont des lieux, les colonnes les indicateurs mesurés par lieu, et la dernière ligne est le total. Saisissez ou collez un bloc directement depuis Excel ; les cellules grisées sont verrouillées ou non mesurées à ce lieu (—). **Save changes** n'envoie que les cellules modifiées.

**Download Excel** donne la même disposition sous forme de classeur (un onglet par niveau de lieux). Remplissez les cellules grisées, puis **Upload Excel** : le fichier est d'abord vérifié. Si une cellule est fausse, rien n'est importé et chaque problème est listé. Si tout va bien, vous voyez combien de chiffres vont changer ; rien n'est enregistré avant d'appuyer sur **Apply the file**. Une cellule vide laisse le chiffre enregistré tel quel.

## Voir la carte

À côté d'un indicateur enregistré par lieu, le cadre de résultats affiche un lien **Map**. Il ouvre la carte de cet indicateur, en gris avec les noms de lieux, les chiffres et une légende. Voir [Comment voir votre travail sur une carte](/support/how-to/use-the-maps-explorer).

Une **carte vide dit pourquoi** et propose un bouton : par exemple *no places yet* (**Where we work**), *no indicator is recorded by place* (**Record every count by place**, qui l'active pour chaque indicateur de décompte pouvant être enregistré par lieu), *no figures yet*, ou *places to confirm*. Pour garder une carte, **Add to a dashboard** la place sur un tableau de bord à une carte.

## Ce que cela ne fait pas

- Enregistrer par lieu ne change pas la valeur de l'indicateur pour la période : le total est ce qui est enregistré, comme avant.
- Un taux est montré pour le lieu qui l'a rapporté, jamais combiné en total ; une zone au-dessus n'en montre aucun lorsque plusieurs lieux ont rapporté.
- Un lieu que personne n'a rapporté est montré comme **not recorded**, jamais comme zéro.
- Un chiffre vérifié, un indicateur calculé et une période close ne peuvent pas non plus être modifiés depuis un lieu ; la raison est montrée à côté du chiffre.

Voir aussi [Comment choisir les zones où travaille un projet](/support/how-to/choose-where-you-work) et [Comment configurer votre liste de lieux](/support/how-to/set-up-your-places-list).
