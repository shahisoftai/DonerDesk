# Comment créer une période de rapport

Une **période de rapport** est un cycle de rapport d'un projet : par exemple « Q3 2026 progress report ». Elle contient les valeurs d'indicateurs, activités, preuves, récit, brouillon et exports de la période.

## Avant de commencer

Le projet doit être **Ready** sur sa page **Settings → Setup** (dossier d'espace de travail, modèle de bailleur révisé, indicateurs avec valeur de référence/cible/unité/fréquence, et profil de reporting). Jusque-là, la création d'une période est bloquée et la page **Settings → Setup** vous dit ce qui manque. Les projets terminés ou archivés ne peuvent pas recevoir de nouvelles périodes.

## Étapes

1. Ouvrez **Projects → project → Reports** et cliquez sur **Create reporting period**. La page s'appelle **New report** ; pour le rapport de clôture, utilisez son bouton **Final (closing) report** ([comment](/support/how-to/create-the-closing-report)).
2. Lisez le panneau **What you can create** en haut : il montre quels types de rapport sont disponibles maintenant et, pour les autres, pourquoi et que faire à la place. Puis choisissez le **Report type** : Monthly, Quarterly, Semi-annual, Annual, Final, Activity, Situation ou Custom. Les rapports Activity, Situation et Custom demandent ce qu'ils couvrent : **Activity** — cochez les activités dont parle le rapport ; **Situation** — l'événement, la date « as of », éventuellement la date de début de l'événement (le rapport couvre alors cette fenêtre), le lieu, le résumé, les chiffres de la population affectée (qui, chiffre, source, date ; une ligne à moitié remplie est signalée, pas supprimée) et les besoins principaux (un par ligne, 200 caractères chacun) ; **Custom** — un titre et un objectif facultatif. Ces rapports peuvent se situer à l'intérieur d'une période Monthly ou Quarterly.
3. Vérifiez le **Donor template**. Il est déjà choisi pour vous : un modèle approuvé écrit pour exactement ce type de rapport, sinon le modèle par défaut de votre projet, sinon la structure intégrée. Le choix indique **· default for this type**. Changez-le, ou choisissez **Built-in structure (no template)** ; votre choix est conservé. Les modèles non approuvés sont marqués « not approved yet ». Le modèle est épinglé à la période (vous pouvez le changer plus tard, voir [Comment changer le modèle d'un rapport](/support/how-to/change-a-reports-template)).
4. **Start date** et **End date** sont suggérées à partir du type de rapport et des dates du projet. Chaque nouvelle période est enchaînée après la précédente et tronquée à la date de fin du projet. Ajustez si le bailleur utilise d'autres dates limites.
5. **Donor deadline** est calculée à partir du réglage d'échéance du modèle lorsqu'il en a un. Ajoutez une **Internal review deadline** (facultative) antérieure à celle du bailleur.
6. Enregistrez.

Les périodes régulières (Monthly à Annual et Final) ne doivent pas se chevaucher et doivent tenir dans les dates du projet. Un rapport **Final** clôt le cycle : créez-le pour la période de clôture (par exemple le dernier mois), pas sur des périodes qui existent déjà ; le [rapport de clôture](/support/how-to/create-the-closing-report) guidé le fait pour vous. Pour un rapport ponctuel sur des dates qui ont déjà des périodes, utilisez un rapport **Custom**.

## Créer tout le calendrier en un clic

Pour un projet qui rapporte **chaque mois ou chaque trimestre**, la page Reporting affiche **Set up the whole reporting calendar**, par exemple *5 periods: Mar 2026 – Jul 2026. The last one (Aug 2026) is the closing report, created from its own steps.* Cliquez sur **Create all 5 periods**, ou **Create just the next one** pour n'ajouter que la prochaine période (par exemple celle de ce mois) et laisser le reste pour plus tard. Les périodes sont créées l'une après l'autre avec les mêmes contrôles que ci-dessus, chacune avec son échéance de bailleur. Si l'une est refusée, vous voyez laquelle et pourquoi, et les autres sont quand même créées. Relancer ne crée jamais de doublons.

Le dernier bloc du projet n'est pas créé ici : il appartient au [rapport de clôture](/support/how-to/create-the-closing-report). **Auto-create reporting periods** (un réglage du profil de reporting, activé par défaut) suit la même règle : il crée chaque période régulière une fois son mois écoulé et ne crée jamais le dernier bloc, afin que le rapport de clôture puisse encore être démarré.

## Après la création

L'espace de travail de la période s'ouvre sur **Ready to write this report**. Il liste trois éléments à vérifier, chacun avec un bouton : **Indicator values** (**Review data** ou **Enter data**), **Story answers** (**Answer now**) et **Evidence** (**Add more**). Quand vous êtes prêt, cliquez sur **Generate report**. Chaque élément montre son degré de complétude (par exemple *24 of 33 verified*), et vous pouvez générer avant que tout soit vert : les chiffres non vérifiés sont marqués dans le rapport. Voir [Comprendre le flux de reporting](/support/getting-started/reporting-workflow).

## Annuler une période, la restaurer, ou en faire le rapport final

Sur **Reports**, chaque période propose ce qu'elle peut faire, pour les personnes qui peuvent modifier le projet :

- **Cancel period** : retire une période du calendrier lorsqu'elle a été créée par erreur. Rien n'est supprimé : ses données restent, et elle ne bloque plus les dates, le rapport de clôture ou les comparaisons. Les périodes annulées sont listées en bas de la page. Une période avec un rapport approuvé ou exporté ne peut pas être annulée ; rouvrez d'abord le rapport s'il a été approuvé par erreur.
- **Restore period** : remet une période annulée, sauf si une autre période couvre maintenant ses dates.
- **Make this the final report** : affiché sur la dernière période régulière (par exemple un dernier mois créé comme mois régulier). Elle devient le rapport de clôture du projet. Cela ne fonctionne que lorsqu'aucune période ultérieure n'existe, que le projet n'a pas encore de rapport final, et que rien sur la période n'a été approuvé.

Chacune de ces actions est consignée dans le journal d'audit.

## Statut de la période

Not started → In progress → Evidence collection → Draft generated → Under review → Approved → Submitted → Closed. Voir [Statuts des rapports](/support/getting-started/report-statuses).

**Structure du rapport.** Un modèle de bailleur est facultatif. Sans modèle, le rapport utilise une structure prête à l'emploi pour son type. Les rapports Activity et Situation ne peuvent utiliser qu'un modèle de leur propre type. Les dates d'un rapport Activity viennent des activités que vous cochez, celles d'un rapport Situation prolongent le rapport précédent sur le même événement (les rapports sont numérotés #1, #2…), et leurs échéances par défaut sont de 7 et 3 jours.
