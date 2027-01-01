# Movepedia

**2 000 exercices en 3D, à mettre librement dans votre application.** JSON, CSV et SQLite, un lecteur 3D en deux lignes de HTML, et un serveur MCP pour les agents IA. [Read in English](README.md) · [中文](README.zh-CN.md)

<picture>
  <source media="(prefers-reduced-motion: reduce)" srcset="docs/images/still.fr.webp">
  <img src="docs/images/moving.fr.webp" alt="Six exercices s'animent en 3D, avec les muscles qui travaillent en rouge : soulevé de terre, traction, simulateur d'escalier, saut sur caisse, chien tête en bas et crochet">
</picture>

Chaque exercice donne ses étapes, les muscles qui travaillent, les erreurs fréquentes, des versions plus faciles et plus difficiles, en français et en anglais. Voyez-les bouger sur **[movepedia.sillageresearch.com](https://movepedia.sillageresearch.com/fr/)** : rien à payer, aucune publicité, aucun compte à créer.

## Prenez ce qu'il vous faut

| Vous voulez | Prenez |
|---|---|
| Tous les exercices | [`exercises.json`](https://movepedia.sillageresearch.com/data/v1/exercises.json) (6 Mo), [`exercises.csv`](https://movepedia.sillageresearch.com/data/v1/exercises.csv) ou [`movepedia.sqlite`](https://movepedia.sillageresearch.com/data/v1/movepedia.sqlite) |
| Un exercice, depuis votre code | [`/data/v1/exercises/push-up.json`](https://movepedia.sillageresearch.com/data/v1/exercises/push-up.json) : sans clé, et lisible depuis n'importe quelle page web |
| Le lecteur 3D dans votre page | Les deux lignes ci-dessous |
| Un film, un GIF ou un fichier 3D | Le bouton « Enregistrer un fichier » sur la fiche de chaque exercice |
| Un agent IA qui cherche dans la bibliothèque | Le serveur MCP : `claude mcp add --transport http movepedia https://movepedia.sillageresearch.com/mcp` |
| Les fichiers 3D eux-mêmes | [`docs/FORMATS.md`](docs/FORMATS.md) (en anglais) |

```html
<script type="module" src="https://movepedia.sillageresearch.com/player/v1/movepedia.js"></script>
<movepedia-exercise name="push-up" lang="fr" style="width:360px;height:420px"></movepedia-exercise>
```

Pour un agent dans votre éditeur, un clic suffit : [<img src="https://cursor.com/deeplink/mcp-install-dark.svg" alt="Ajouter à Cursor" height="28">](https://cursor.com/install-mcp?name=movepedia&config=eyJ1cmwiOiJodHRwczovL21vdmVwZWRpYS5zaWxsYWdlcmVzZWFyY2guY29tL21jcCJ9) [<img src="https://img.shields.io/badge/VS_Code-Install_Server-0098FF?style=flat-square&logo=visualstudiocode&logoColor=white" alt="Installer dans VS Code" height="28">](https://vscode.dev/redirect/mcp/install?name=movepedia&config=%7B%22type%22%3A%22http%22%2C%22url%22%3A%22https%3A%2F%2Fmovepedia.sillageresearch.com%2Fmcp%22%7D)

Tout est gratuit, même dans un produit que vous vendez. Citez « Movepedia, CC BY 4.0 » et les auteurs nommés dans [`data/LICENSE.md`](data/LICENSE.md). La page [« Données ouvertes »](https://movepedia.sillageresearch.com/fr/open/) donne chaque adresse et chaque réglage.

## Une encyclopédie libre du mouvement humain

- **Des exercices** : musculation, étirements, yoga, Pilates, gymnastique, course, arts martiaux, mouvements au bureau. La plupart bougent en 3D, sur un homme, une femme, et souvent sur un corps plus corpulent ou plus âgé. Chaque fiche donne les étapes, les muscles, les angles des articulations, la respiration, les précautions, une version plus facile et une plus difficile.
- **Des outils sans compte** : programmes créés par des règles, séance guidée, carnet, chronomètre, zones d'effort, charge maximale, besoins en énergie, tests de mobilité et d'équilibre.
- **Un assistant** qui prépare un programme à partir d'une phrase. Il choisit parmi les exercices de la bibliothèque et n'en invente jamais. Il s'arrête et vous oriente vers un professionnel si vous parlez de douleur, de blessure ou de maladie.
- **Des guides** où chaque chiffre renvoie à la publication dont il vient, avec les mots de cette publication.
- **Tout hors ligne** après un seul téléchargement.

## Ce que Movepedia n'est pas

Movepedia n'est pas un avis médical. **Aucune fiche n'a encore été relue par un professionnel de santé**, et chaque fiche le dit. Les mouvements pour des personnes qui peuvent courir un risque (grossesse, fragilité, fauteuil roulant, enfants) restent cachés tant qu'un professionnel nommé ne les a pas approuvés.

Les mouvements en 3D sont calculés à partir de poses clés ; ils n'ont pas été enregistrés sur des personnes. Le rôle des muscles est estimé : nous n'affichons donc aucun pourcentage.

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

Il n'est pas nécessaire de savoir programmer : corrigez une phrase, traduisez, signalez une erreur, proposez un exercice depuis le site, ou relisez des fiches si vous êtes un professionnel. Commencez par [`CONTRIBUTING.md`](CONTRIBUTING.md) (en anglais ; vous pouvez nous écrire en français), ou par un [ticket pour débuter](https://github.com/HediBannour/movepedia/labels/good%20first%20issue). Le premier changement venu de l'extérieur est celui de [@lowlevelbtw](https://github.com/lowlevelbtw) : merci.

- [Movepedia dans votre langue](docs/TRANSLATING.md) (en anglais) : l'espagnol est au brouillon et attend des relecteurs
- [Comment les programmes sont construits](docs/PROGRAMMES.md) (en anglais)

## Du même auteur

- [Sillage Research](https://github.com/HediBannour/sillage-research) : des composants React, des effets WebGL et 100 sites SaaS à copier librement.
- [CloneLab](https://github.com/HediBannour/clonelab) : un fichier HAR en entrée ; une spécification OpenAPI, un client typé et un serveur d'essai en sortie.
- Des nouvelles et des films sur X : [@BannourHedi](https://x.com/BannourHedi).

## Licences

Code, c'est-à-dire tout ce qui est dans `apps/`, `packages/`, `tools/` et `e2e/` : [MIT](LICENSE). Textes et données, dans `data/` : [CC BY 4.0](data/LICENSE.md), à côté des licences des autres auteurs. Movepedia repose sur le travail d'autres personnes : les mouvements de [TalktoFit 3D](https://github.com/cihataykas/talktofit-3d-exercises), les corps de [human-muscle-rig](https://github.com/robin38n/human-muscle-rig) tirés de BodyParts3D, les machines de [gym3d](https://github.com/devteamdrew/gym3d), les silhouettes d'[Anny](https://github.com/naver/anny) et de MakeHuman, et les noms de [MoveKit](https://github.com/movekit-dev/exercise-database). Merci à eux.
