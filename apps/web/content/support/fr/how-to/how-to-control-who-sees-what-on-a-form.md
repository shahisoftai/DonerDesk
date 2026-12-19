# Comment contrôler qui voit quoi dans un formulaire

Cette page s'adresse aux **responsables de projet et administrateurs** qui conçoivent des formulaires. Un formulaire peut limiter les **enregistrements** qu'une personne voit et les **questions** qu'elle voit ou modifie. Rien ici ne change ce que les totaux additionnent : les totaux appliqués aux indicateurs comptent toujours chaque enregistrement accepté. Les administrateurs ne sont jamais soumis à ces règles.

Ouvrez le projet, puis **Data**, puis **Forms**, et ouvrez le formulaire. Les réglages sont en bas de la page du formulaire.

## Qui peut voir quels enregistrements

**Who can see which records** a une phrase par règle, comme « Field officers may see the records they sent themselves ». Sans règle, tous ceux qui peuvent ouvrir le formulaire voient chaque enregistrement. Vous pouvez faire correspondre une question à une valeur définie pour chaque personne (voir **Values for people** ci-dessous), de sorte qu'une règle serve tous les partenaires.

## Qui peut voir ou modifier quelles questions

**Who can see or change which questions** limite les questions par rôle.

1. Choisissez **Add a question rule**.
2. Cochez les rôles. N'en cocher aucun signifie tout le monde.
3. Choisissez **May see** ou **May change**, puis **Every question except…** ou **Only these questions…**, et cochez les questions.
4. Choisissez **Save**.

Ce qu'un rôle ne peut pas voir est omis pour lui partout : le tableau des enregistrements, les fichiers, les graphiques, le jeu de données du formulaire, le téléphone et les messages. Une question calculée construite à partir d'une question masquée est omise aussi. Une question qu'un rôle peut voir mais pas modifier ne lui est pas posée lorsqu'il remplit le formulaire. Un score construit en partie à partir d'une question masquée n'est pas montré à ce rôle.

Si une règle rendait le formulaire impossible à remplir (une question obligatoire que le rôle ne peut pas voir), l'enregistrement le dit. Donnez à la question une réponse de départ, ou laissez le rôle la voir.

## Values for people

**Values for people** définit un nom court et une valeur pour une personne du projet, par exemple `partner` = `Care`. Une règle peut alors ne montrer à chaque personne que les enregistrements dont une réponse correspond à sa propre valeur, et un enregistrement qu'elle ajoute est classé sous sa propre valeur quoi qu'elle saisisse. Une personne sans valeur ne voit rien sous une telle règle.

## Périodes closes

**Closed periods** empêchent l'ajout d'enregistrements pour un mois, une plage de dates ou une réponse. Un enregistrement qui tombe dans une période close est refusé, depuis un formulaire, un lien, un téléphone ou un import, avec le motif que vous avez écrit. Désactivez **Closed now** pour accepter de nouveau des enregistrements. Les enregistrements déjà stockés ne changent pas.

## Quand quelque chose se produit, prévenir quelqu'un

**When something happens, tell someone** envoie un message lorsqu'un enregistrement est envoyé ou révisé, lorsqu'une réponse devient quelque chose, ou un certain nombre de jours avant une date de l'enregistrement. Vous pouvez prévenir la personne qui a envoyé l'enregistrement, tous ceux qui ont un rôle sur le projet, ou une personne. Utilisez `{Question}` dans un message pour citer une réponse. Une question qu'un rôle quelconque ne peut pas voir n'est jamais citée, et rien n'est cité sur un formulaire qui limite qui voit quels enregistrements.

## Trouver les enregistrements en double

**Find duplicate records** liste les enregistrements qui donnent les mêmes réponses aux questions que vous choisissez, sans tenir compte des majuscules, des accents et des espaces. **Merge into the first record** garde le premier et met les autres de côté avec une note ; rien n'est supprimé. Toute personne qui peut réviser des enregistrements peut l'utiliser, sauf une personne dont le rôle masque une question du formulaire.

## Historique d'un enregistrement

**History** à côté d'un enregistrement montre qui l'a envoyé, accepté, renvoyé ou fusionné, et quand. Il ne montre jamais les réponses.
