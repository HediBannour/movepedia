---
title: Données ouvertes et API
lead: Les textes, les données et les animations sont à vous. Prenez-les, changez-les, publiez-les, même dans un produit payant, en citant Movepedia.
---
## Tout télécharger

| Fichier | Contenu |
|---|---|
| [exercises.json](../../data/v1/exercises.json) | Les {exercises} exercices, complets, en français et en anglais |
| [exercises.csv](../../data/v1/exercises.csv) | Les mêmes dans un tableau, pour un tableur |
| [movepedia.sqlite](../../data/v1/movepedia.sqlite) | Les mêmes dans une base de données |
| [vocabulary.json](../../data/v1/vocabulary.json) | Muscles, matériel, erreurs fréquentes, consignes |
| [guides.json](../../data/v1/guides.json) | Les guides et leurs citations |
| [tests.json](../../data/v1/tests.json) | Les tests de forme et leurs valeurs de référence |
| [references.json](../../data/v1/references.json) | Les publications scientifiques citées |
| [sources.json](../../data/v1/sources.json) | Les œuvres d'autres auteurs, avec leurs licences |
| [schema.json](../../data/v1/schema.json) | La forme exacte d'un exercice (JSON Schema) |

## Lire un exercice depuis un programme

Chaque exercice a une adresse fixe. Il ne faut ni clé, ni compte, et toutes les pages du web peuvent la lire.

```
{site}/data/v1/exercises/push-up.json
```

La liste légère qui sert à la recherche existe en deux langues : `index.fr.json` et `index.en.json`. Ces adresses sont de simples fichiers : gardez-en une copie plutôt que de les relire sans cesse. Si leur forme doit changer, une nouvelle adresse `v2` s'ouvrira et `v1` restera en place au moins un an.

## Montrer un exercice sur votre site

Deux lignes suffisent. La figure reste en 3D, sans cookie ni publicité.

```html
<script type="module" src="{site}/player/v1/movepedia.js"></script>
<movepedia-exercise name="push-up" lang="fr"></movepedia-exercise>
```

Si votre site n'accepte pas de script, utilisez un cadre :

```html
<iframe src="{site}/embed/?name=push-up&lang=fr" width="480" height="480" style="border:0" title="Pompes"></iframe>
```

| Réglage | Valeurs |
|---|---|
| `name` | Le nom qui figure dans l'adresse de la fiche |
| `lang` | `fr` ou `en` |
| `body` | `male` ou `female` ; et, quand l'exercice le permet, `male-large`, `female-large`, `male-old`, `female-old` |
| `view` | `best`, `front`, `side` ou `back` |
| `mistake` | Une erreur de l'exercice, montrée à côté du bon geste |
| `background` | Une couleur, ou `transparent` |
| `paused` | Sans valeur : l'animation attend un clic |

Sur la fiche de chaque exercice, la partie « Réutiliser » prépare ces lignes pour vous. Elle donne aussi des films et des images à télécharger, y compris sur fond transparent.

## Brancher un agent IA

Movepedia parle le Model Context Protocol (MCP). Un assistant qui le comprend peut chercher un exercice, lire une fiche, trouver une variante et construire un programme pour un adulte en bonne santé.

```
{site}/mcp
```

Avec Claude Code, par exemple :

```
claude mcp add --transport http movepedia {site}/mcp
```

Le serveur ne fait que lire. Il ne demande aucun compte et accepte 60 demandes par minute et par adresse.

## Citer Movepedia

Les textes, les données et les images suivent la licence [Creative Commons Attribution 4.0](https://creativecommons.org/licenses/by/4.0/deed.fr). Vous pouvez tout faire, à une condition : dire d'où cela vient et signaler vos changements. Une ligne suffit :

> Movepedia ({site}), CC BY 4.0

Le code suit la licence MIT. Certaines parties viennent d'autres auteurs, qu'il faut aussi citer si vous reprenez les corps ou les mouvements : leurs noms sont sur la page [Licences et crédits](../licences/).

<h2 id="contribute">Contribuer</h2>

{contribute}

- **Une phrase suffit** : une erreur, un meilleur mot, un mouvement qui manque. [Écrivez-la ici](../feedback/), sans compte.
- **Une fiche entière** : chaque exercice est un petit fichier texte. Un programme vérifie sa forme et dit ce qui manque. Une fiche sans animation est utile elle aussi.
- **Une relecture** : comparez une fiche avec votre pratique et signez-la.
- **Une langue** : traduisez les textes avec Poedit ou tout autre programme pour fichiers .po. Les moteurs de recherche montrent une langue quand des personnes qui la parlent ont relu au moins 95 % de ses textes.

N'envoyez que ce que vous avez écrit vous-même ou ce qu'une licence libre vous permet de partager. Une image, une vidéo ou un texte pris dans une application ou un livre ne peut pas entrer dans Movepedia.
