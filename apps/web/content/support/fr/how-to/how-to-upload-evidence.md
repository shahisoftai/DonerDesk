# Comment téléverser des preuves

Les preuves sont ce qui étaye vos chiffres : feuilles de présence, photos, listes de distribution, rapports de suivi, etc. Rôles qui peuvent téléverser : Admin, Project Manager, M&E Officer, Grants Officer, Field Officer et Compliance Officer.

Ouvrez **Projects → your project → Evidence** (ou **Reports → Evidence** dans le menu de gauche pour tous les projets ; un Field Officer a **Evidence** dans le menu de gauche lui-même).

## Où vont les fichiers

Votre espace de travail stocke les preuves à l'un de deux endroits (choisi dans **Settings → Setup → Connect Google Drive**) :

- **Votre propre Google Drive** (recommandé). Les téléversements vont dans le dossier **Evidence** du projet dans votre Drive, et DonorDesk garde un lien. Ces fichiers ne comptent pas dans votre quota de stockage DonorDesk.
- **Stockage DonorDesk** (option payante). Les fichiers sont stockés par DonorDesk et comptent dans la limite de stockage de votre plan.

## Téléverser des fichiers

1. Cliquez sur **Upload evidence**.
2. Déposez des fichiers sur la zone de téléversement ou cliquez pour parcourir. Sur un téléphone, cliquez sur **Take a photo** pour ouvrir l'appareil photo ; chaque photo est nommée d'après l'heure de prise (par exemple *photo-20270312-141502.jpg*), de sorte que plusieurs photos ne se heurtent jamais. Vous pouvez sélectionner **plusieurs fichiers à la fois** ; chacun est téléversé séparément dans l'**Upload queue**. Ouvrir le formulaire depuis le bouton **Add evidence** d'une activité (ou depuis le formulaire d'activité lui-même) a l'activité déjà choisie.
3. Pour chaque fichier, définissez :
   - **Evidence title**
   - **Evidence type** – Attendance sheet, Photo, Distribution list, Training record, Field visit report, Monitoring report, Kobo/ODK export, Procurement document, Approval document, Beneficiary list, Meeting minutes, Case study, Financial document, Supplier document, Donor communication ou Other
   - **Reporting period** : vous n'avez généralement pas besoin de la définir. Lorsque vous choisissez une activité, le fichier prend **la période de cette activité** et le formulaire le dit (« taken from the activity »). Choisissez une période vous-même seulement pour un fichier qui n'appartient à aucune activité.
   - **Confidentiality** – Public, Internal, Sensitive ou Highly sensitive
   - **Location** (facultatif)
   - **Use as proof for** (facultatif) : choisissez l'**activité** et/ou l'**indicateur** que le fichier étaye. Pour un indicateur, choisissez aussi la période de rapport. Le fichier est rattaché tout de suite, afin que les rapports l'utilisent comme preuve ; vous n'avez pas besoin d'une seconde étape. Si l'indicateur n'a pas encore de valeur pour cette période, le fichier est rattaché automatiquement lors du premier enregistrement de la valeur.
4. Enregistrez. Le texte des documents est lu pour que l'AI Reporter puisse les citer.

### Lier un fichier déjà dans Google Drive

Choisissez **Or link an existing Google Drive file**, collez un lien de partage (par exemple `https://drive.google.com/file/d/.../view`) ou un identifiant de fichier, et enregistrez. Rien n'est copié.

## Suggestions d'étiquettes par IA

Après le téléversement, DonorDesk suggère des étiquettes (type de preuve, activité ou indicateur concerné, période, un court résumé et des avertissements de sensibilité). Ouvrez la révision des étiquettes du fichier pour accepter, modifier ou rejeter chaque suggestion. Les étiquettes ne deviennent définitives que lorsque vous les approuvez. L'étiquetage par IA n'utilise jamais de crédits de rapport d'IA.

## Lier des preuves aux activités et aux indicateurs

Un fichier compte comme **preuve** dans les rapports une fois **rattaché** à une activité ou à une valeur d'indicateur. Choisir « Use as proof for » au téléversement le rattache aussitôt ; les fichiers déposés sur le formulaire d'activité sont rattachés à cette activité et à sa période seulement (type « Other », titré d'après le nom du fichier), pas à un indicateur. Pour prouver une valeur d'indicateur, téléversez via **Upload evidence** et choisissez l'indicateur sous « Use as proof for ». Un fichier peut être lié à plusieurs.

La page de chaque activité et indicateur a un panneau **Supporting evidence**. Il liste ses fichiers, marque chacun **Used in reports** (rattaché) ou **Tagged only**, et montre quelles affirmations de rapport le citent. Cliquez sur **Suggest links** pour voir les correspondances probables d'après les titres et confirmer celles que vous voulez (il peut n'en trouver aucune ; liez alors en téléversant de nouveau avec l'indicateur choisi). Les preuves liées sont ce qui étaye les nombres dans les rapports et ce que la liste de contrôle compte.

**Quels rapports utilisent un fichier ?** Un rapport mensuel ou trimestriel utilise les fichiers de sa propre période et de ses activités. Un rapport **final, annuel ou semestriel** énonce les progrès depuis le début du projet, il utilise donc **toutes les preuves vérifiées du projet**. Le panneau des données du rapport, l'assistant d'export et le brouillon d'IA utilisent tous la même règle, de sorte que les nombres concordent. Sur la page du fichier, vous voyez **Uploaded** (le jour d'ajout) et, si vous en avez donné une, **Date of activity**.

La liste des preuves montre combien de fichiers correspondent (par exemple *21–40 of 133*) et les pagine.

## Pourquoi un fichier est suggéré pour un lien

**Suggest links** dit maintenant pourquoi : « the file name or title mentions 'mentorship visits' », « same activity node in the logframe », ou « the activity this file belongs to records this indicator ». Rien n'est lié avant votre confirmation.

## Lier ou changer ce qu'un fichier prouve

Ouvrez un fichier pour voir **Supports** : l'activité à laquelle il appartient et la valeur d'indicateur (indicateur et période de rapport) qu'il prouve. Liez ou retirez l'un ou l'autre là ; la même règle s'applique que sur le formulaire de téléversement.

## Vérifier plusieurs fichiers d'un coup

Sur la liste des preuves, cochez des fichiers (ou **Select all awaiting verification on this page**) et appuyez sur **Verify selected**. Chaque fichier a son propre résultat, donc un qui ne peut pas être vérifié est nommé au lieu de se cacher dans un total.

## Vérifier les preuves

Les réviseurs (Admin, Project Manager, M&E Officer, Compliance Officer) ouvrent le fichier et changent son statut. Voir [Vérification des preuves](/support/getting-started/evidence-verification).

## Confidentialité et rapports

Les fichiers **Sensitive** et **Highly sensitive** sont retenus de la rédaction par IA. Si une affirmation d'un rapport en cite un quand même, la barrière d'export la bloque jusqu'à ce qu'un Admin ou un Grants Officer confirme qu'il peut être partagé.

## Import en masse

Pour enregistrer de nombreux fichiers d'un coup, utilisez le modèle Excel des preuves (**Download template** sur la page Evidence) et importez-le. Vous pouvez aussi choisir des fichiers dans le panneau du dossier de stockage du projet et utiliser **Link as evidence**.

Voir aussi [Dépannage du téléversement de preuves](/support/troubleshooting/evidence-upload).
