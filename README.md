# Master Pratique

Travail pratique de Master Media Design, HEAD – Genève.
Ce dépôt rassemble les prototypes successifs du projet.

**Voir les prototypes en ligne : https://badjen221.github.io/Master_Pratique/**

## Sommaire

| Dossier | Date | Contenu | En ligne |
|---|---|---|---|
| [`01_Prototype_December_2026/Proto_alphabet_motifs`](01_Prototype_December_2026/Proto_alphabet_motifs) | décembre 2026 | Alphabet de motifs bogolan | [ouvrir](https://badjen221.github.io/Master_Pratique/01_Prototype_December_2026/Proto_alphabet_motifs/) |
| [`01_Prototype_December_2026/Proto_raconter_motifs`](01_Prototype_December_2026/Proto_raconter_motifs) | décembre 2026 | Raconter avec les motifs (borne) | [ouvrir](https://badjen221.github.io/Master_Pratique/01_Prototype_December_2026/Proto_raconter_motifs/) |
| [`01_Prototype_December_2026/Proto_coder_tisser`](01_Prototype_December_2026/Proto_coder_tisser) | décembre 2026 | Coder comme on tisse | [ouvrir](https://badjen221.github.io/Master_Pratique/01_Prototype_December_2026/Proto_coder_tisser/) |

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
| Pastilles de fond | donnent une couleur de fond à la case posée (« aucun » = pas de fond) ; double-clic sur une pastille pour en changer la teinte, ce qui recolore toutes les cases qui l'utilisent |
| Marge / étirer | règlent la place du motif dans sa case ; le fond de couleur rétrécit avec la marge |
| ↑ ↓ | motif précédent / suivant |
| ⌘Z / ⇧⌘Z | annuler / rétablir |
| **Exemple** | compose un A avec les motifs, dont certains à 45° (épaules et croisements) |
| **Exporter PNG** | télécharge la lettre en 1500 × 2100 px, sur fond noir ou transparent (les cases gardent leur couleur de fond) |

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

---

## 02 — Raconter avec les motifs

Une borne pour composer une petite histoire avec les motifs du bogolan.

**Le principe : le motif est un mot.** L'histoire se construit en trois
moments : début, milieu, fin. À chaque moment, on fait défiler les motifs,
rangés par familles de sens (courage, famille, nature, chemin, chance,
épreuves), et on en choisit deux. Chaque motif apporte une phrase, et le
prototype les relie en un récit.

### Ouvrir le prototype

Double-cliquer sur `index.html`.

### Utilisation

La borne se commande avec quatre boutons, à l'écran ou au clavier :

| Bouton | Touches | Effet |
|---|---|---|
| ◀ | `1` ou ← | motif précédent |
| ▶ | `2` ou → | motif suivant |
| ● | `3`, Entrée ou Espace | choisir, continuer |
| ↺ | `4` ou Retour arrière | revenir (appui long : recommencer) |

À la fin, l'histoire devient une carte. On choisit sa mise en page (bande,
triptyque ou médaillon), on peut l'écouter lue à voix haute, l'enregistrer en
image ou l'imprimer.

### Fichiers

```
Proto_raconter_motifs/
├── index.html              le prototype (HTML, CSS, JS)
├── histoire.js             le récit : familles, phrases, moments de l'histoire
├── motifs.json, motifs/,   copie des motifs du prototype 01
│   motifs.js
└── generer-motifs-js.py    recrée motifs.js (voir le prototype 01)
```

Pour changer une phrase, il suffit de modifier `histoire.js`. Les noms,
traductions et sens des motifs restent dans `motifs.json`.

---

## 03 — Coder comme on tisse

Un outil pour créer un nouveau motif en tapant au clavier, à partir des motifs
du prototype 01.

**Le principe : le tissage est déjà un code.** Un tissu est une grille de
croisements : à chaque case, soit le fil de chaîne (vertical) passe dessus,
soit le fil de trame (horizontal). Ici, chaque touche du clavier est un motif
bogolan. Le mot tapé devient la chaîne, et aussi la trame : il se croise avec
lui-même et fait un nouveau motif. Référence : Block Draft Drafter.

### Ouvrir le prototype

Double-cliquer sur `index.html`.

### Utilisation

| Action | Effet |
|---|---|
| Taper une lettre (ou cliquer sa touche à l'écran) | ajoute son motif au mot |
| Espace | ajoute un carré de toile (un fil dessus, un fil dessous) |
| ⌫ | efface la dernière lettre |
| Échap | vide la ligne |
| ↑ / ↓ | écrire la chaîne ou la trame (par défaut, la trame reprend le mot de la chaîne) |
| `1` à `4` | change le croisement |

Huit lettres au plus par ligne. Les accents sont ignorés (é = E).

Les quatre croisements : la chaîne passe dessus…
- **Rencontre** : là où les deux motifs se recouvrent ;
- **Union** : là où l'un des deux est présent ;
- **L'un sans l'autre** : là où un seul des deux est présent ;
- **Sur la toile** : sur le motif de chaîne ; ailleurs, la toile ressort.

Sous le tissu, une ligne de code résume le motif, par exemple
`tisser("MALI", "MALI", "L'un sans l'autre")`, avec le nombre de lames qu'il
faudrait sur un métier. Un métier à bogolan n'en a que deux : il ne tisse que
la toile, et le motif vient ensuite, peint à la boue.

**Garder** : ajouter le motif à la galerie « Motifs créés » (sauvegardée dans
le navigateur), ou le télécharger en SVG 100 × 100 (au format des motifs du
prototype 01) ou en PNG.

### Changer les touches

Le fichier `clavier.js` dit quelle touche tisse quel motif. Quand c'est
possible, c'est l'initiale du motif (M = Mèrè) ; sinon, une lettre qui
rappelle sa forme (O = le cercle de Communauté, Z = le zigzag de Dette). Pour
changer une touche, remplacer l'`id` du motif et recharger la page.

### Version complète

Le dossier `version-complete/` garde la première version, plus détaillée :
plusieurs motifs par direction, répétition, décalage et miroir, retouche fil
par fil, animation « Tisser » sur un métier vu de face, plan de tissage
complet (enfilage, armure, marchage) et notation modifiable en texte.

### Fichiers

```
Proto_coder_tisser/
├── index.html              la version simple : taper un mot
├── clavier.js              quelle touche tisse quel motif
├── tissage.js              le moteur : conversion en fils, règles, plan, notation
├── test.html               tests automatiques et planche de contrôle des conversions
├── version-complete/       la version détaillée
├── motifs.json, motifs/,   copie des motifs du prototype 01
│   motifs.js
└── generer-motifs-js.py    recrée motifs.js (voir le prototype 01)
```

`test.html` montre chaque motif à côté de sa version en fils (16 × 16), pour
vérifier qu'il reste reconnaissable. Si un motif rend mal, son seuil de
conversion se règle dans `tissage.js` (`SEUILS_PAR_MOTIF`).
