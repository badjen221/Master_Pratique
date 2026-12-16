# Master Pratique

Travail pratique de Master Media Design, HEAD – Genève.
Ce dépôt rassemble les prototypes successifs du projet.

## Sommaire

| Dossier | Date | Contenu |
|---|---|---|
| [`01_Prototype_December_2026/Proto_alphabet_motifs`](01_Prototype_December_2026/Proto_alphabet_motifs) | décembre 2026 | Alphabet de motifs bogolan |

---

## 01 — Alphabet de motifs bogolan

Un outil pour construire des lettres à partir de motifs du bogolan, le tissu
peint du Mali.

**Le principe : le motif est une brique.** Chaque motif est un module carré.
On assemble ces modules sur une grille de 5 × 7 cases pour dessiner une lettre.
On ne remplit pas une lettre avec une texture : c'est la disposition des motifs
qui fait apparaître la forme.

### Ouvrir le prototype

Double-cliquer sur `index.html`. Il s'ouvre dans le navigateur, sans
installation ni connexion (la police Inter se charge en ligne quand c'est
possible ; sinon, une police système la remplace).

### Utilisation

| Action | Effet |
|---|---|
| Clic sur un motif à gauche | le sélectionne et affiche son nom, sa traduction et son ou ses sens |
| Clic sur une case | pose le motif |
| Nouveau clic sur la même case | le fait tourner de 45° (en diagonale, le motif garde sa taille et la case coupe ce qui dépasse) |
| Clic droit | efface la case |
| Pastilles de couleur | changent la couleur du trait |
| Marge / étirer | règlent la place du motif dans sa case |
| ↑ ↓ | motif précédent / suivant |
| ⌘Z / ⇧⌘Z | annuler / rétablir |
| **Exemple** | compose un A avec les motifs, dont certains à 45° (épaules et croisements) |
| **Exporter PNG** | télécharge la lettre en 1500 × 2100 px, sur fond noir ou transparent |

La lettre en cours est sauvegardée automatiquement dans le navigateur.

### Les motifs et leurs sources

Le prototype contient 24 motifs. Chacun est décrit par son nom en bambara
(quand il est connu), une traduction littérale et un ou plusieurs sens.
Chaque sens indique sa source :

- **panneau de musée** : panneaux d'exposition donnant les noms en bambara,
  en espagnol et en anglais ;
- **source web** : un tableau en français et une infographie « Mudcloth
  Symbols », sans nom de motif ni source d'origine.

Quand les deux sources ne concordent pas, les deux sens sont affichés côte à
côte. **Ce désaccord est volontairement conservé** : il fait partie du propos
du projet.

Les dessins sont des interprétations simplifiées, redessinées pour fonctionner
comme des modules : un carré de 100 × 100, un trait unique de 8, des tracés qui
touchent les bords pour se raccorder d'une case à l'autre.

### Fichiers

```
Proto_alphabet_motifs/
├── index.html              le prototype (HTML, CSS, JS)
├── motifs.json             données : noms, traductions, sens, sources
├── motifs/                 un dessin SVG par motif
├── motifs.js               données + dessins, chargés par index.html
├── generer-motifs-js.py    recrée motifs.js à partir de motifs.json et motifs/
├── apercu-motifs-bogolan.png
└── archives/               première version (motifs génériques) et dessins d'origine
```

### Modifier ou remplacer un motif

1. Modifier `motifs.json` ou remplacer un fichier dans `motifs/` (même nom que
   l'`id` du motif). Le dessin doit avoir une viewBox carrée et utiliser
   `currentColor` pour que le prototype puisse le colorer.
2. Dans le Terminal, depuis le dossier du prototype :
   ```
   python3 generer-motifs-js.py
   ```
3. Recharger `index.html`.

Cette étape est nécessaire parce qu'un navigateur ne peut pas lire
`motifs.json` directement quand la page est ouverte par un double-clic.
