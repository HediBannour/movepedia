# Movepedia

**L'encyclopédie libre et gratuite du mouvement humain.** [Read in English](README.md)

Chaque exercice s'anime en 3D sur un corps anatomique que l'on peut tourner, ralentir et arrêter. On y voit les muscles qui travaillent, les erreurs fréquentes à côté du bon geste, et les étapes en français et en anglais. Il n'y a rien à payer, aucune publicité et aucun compte à créer.

![Une pompe vue à trois instants, avec les muscles qui travaillent en rouge](data/pictures/strip/push-up.webp)

## Ce que l'on y trouve

- **Des exercices** : musculation, étirements, yoga, Pilates, gymnastique, course, arts martiaux, mouvements au bureau. La plupart bougent en 3D, sur un homme, une femme, et souvent sur un corps plus corpulent ou plus âgé. Chaque fiche donne les étapes, les muscles, les angles des articulations, la respiration, les précautions, une version plus facile et une plus difficile.
- **Des outils sans compte** : programmes créés par des règles, séance guidée, carnet, chronomètre, zones d'effort, charge maximale, besoins en énergie, tests de mobilité et d'équilibre.
- **Un assistant** qui prépare un programme à partir d'une phrase. Il choisit parmi les exercices de la bibliothèque et n'en invente jamais. Il s'arrête et vous oriente vers un professionnel si vous parlez de douleur, de blessure ou de maladie.
- **Des guides** où chaque chiffre renvoie à la publication dont il vient, avec les mots de cette publication.
- **Tout hors ligne** après un seul téléchargement.

## Ce que Movepedia n'est pas

Movepedia n'est pas un avis médical. **Aucune fiche n'a encore été relue par un professionnel de santé**, et chaque fiche le dit. Les mouvements pour des personnes qui peuvent courir un risque (grossesse, fragilité, fauteuil roulant, enfants) restent cachés tant qu'un professionnel nommé ne les a pas approuvés.

Les mouvements en 3D sont calculés à partir de poses clés ; ils n'ont pas été enregistrés sur des personnes. Le rôle des muscles est estimé : nous n'affichons donc aucun pourcentage.

## L'utiliser dans votre projet

Tout est gratuit, même dans un produit que vous vendez. Citez « Movepedia, CC BY 4.0 » et les auteurs nommés dans [`data/LICENSE.md`](data/LICENSE.md).

```html
<script type="module" src="https://movepedia.sillageresearch.com/player/v1/movepedia.js"></script>
<movepedia-exercise name="push-up" lang="fr" style="width:360px;height:420px"></movepedia-exercise>
```

| Vous voulez | Où |
|---|---|
| Les données en JSON, CSV ou SQLite | [La page « Données ouvertes »](https://movepedia.sillageresearch.com/fr/open/) donne chaque adresse |
| Un film, un GIF ou un fichier 3D d'un exercice | Le bouton « Enregistrer un fichier » sur sa fiche |
| Laisser un agent IA chercher dans la bibliothèque | Le serveur MCP, à l'adresse `/mcp` |
| Lire vous-même les fichiers 3D | [`docs/FORMATS.md`](docs/FORMATS.md) (en anglais) |
| Savoir comment les programmes sont construits | [`docs/PROGRAMMES.md`](docs/PROGRAMMES.md) (en anglais) |
| Movepedia dans votre langue | [`docs/TRANSLATING.md`](docs/TRANSLATING.md) (en anglais) : l'espagnol est au brouillon et attend des relecteurs |

## Le lancer sur votre ordinateur

Il faut Node 22.13 ou plus récent, et pnpm.

```sh
pnpm install
pnpm build      # contrôle les données, puis fabrique le site dans apps/site/dist
pnpm demo       # ouvre tout le site sur cet ordinateur : pages, comptes, assistant
pnpm test
```

`pnpm demo` lance le vrai serveur avec une base de données à part ; rien ne sort de votre ordinateur. `pnpm demo --phone` l'ouvre aussi aux téléphones du même réseau, avec un code à scanner. Le rôle de chaque dossier est décrit dans le [README anglais](README.md#run-it-on-your-computer).

## Aider

Il n'est pas nécessaire de savoir programmer : corrigez une phrase, traduisez, signalez une erreur, proposez un exercice depuis le site, ou relisez des fiches si vous êtes un professionnel. Commencez par [`CONTRIBUTING.md`](CONTRIBUTING.md) (en anglais ; vous pouvez nous écrire en français).

## Licences

Code : [MIT](LICENSE). Textes et données : [CC BY 4.0](data/LICENSE.md). Movepedia repose sur le travail d'autres personnes : les mouvements de [TalktoFit 3D](https://github.com/cihataykas/talktofit-3d-exercises), les corps de [human-muscle-rig](https://github.com/robin38n/human-muscle-rig) tirés de BodyParts3D, les machines de [gym3d](https://github.com/devteamdrew/gym3d), les silhouettes d'[Anny](https://github.com/naver/anny) et de MakeHuman, et les noms de [MoveKit](https://github.com/movekit-dev/exercise-database). Merci à eux.
