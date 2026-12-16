#!/usr/bin/env python3
"""
Génère motifs.js à partir de motifs.json et des dessins du dossier motifs/.

Pourquoi : le prototype doit s'ouvrir en double-cliquant sur index.html
(protocole file://), où le navigateur interdit fetch(). Les données sont donc
recopiées dans motifs.js, chargé par une simple balise <script>.

Quand le relancer : après avoir modifié motifs.json ou remplacé un SVG.
  Terminal :  cd ce-dossier  puis  python3 generer-motifs-js.py

Règles pour vos SVG (motifs/<id>.svg, même id que dans motifs.json) :
  - viewBox carrée (ex. 0 0 100 100) ;
  - couleur en "currentColor" (stroke="currentColor" / fill="currentColor")
    pour que le prototype puisse les colorer.
Si un fichier SVG manque, le champ "svg" de motifs.json est utilisé.
"""
import json, re, sys
from pathlib import Path

ICI = Path(__file__).resolve().parent

def nettoyer(svg: str) -> str:
    svg = re.sub(r'<\?xml.*?\?>', '', svg, flags=re.S)
    svg = re.sub(r'<!DOCTYPE.*?>', '', svg, flags=re.S)
    svg = re.sub(r'<!--.*?-->', '', svg, flags=re.S)
    svg = re.sub(r'<metadata>.*?</metadata>', '', svg, flags=re.S)
    svg = re.sub(r'\s+xmlns:c2pa="[^"]*"', '', svg)
    svg = re.sub(r'>\s+<', '><', svg)
    return svg.strip()

def main():
    data = json.loads((ICI / 'motifs.json').read_text(encoding='utf-8'))
    manquants = []
    for m in data['motifs']:
        f = ICI / 'motifs' / f"{m['id']}.svg"
        if f.exists():
            m['svg'] = nettoyer(f.read_text(encoding='utf-8'))
        elif m.get('svg'):
            m['svg'] = nettoyer(m['svg'])
            manquants.append(m['id'])
        else:
            sys.exit(f"Aucun dessin pour « {m['id']} » (ni fichier, ni champ svg).")
        if 'currentColor' not in m['svg']:
            print(f"Attention : {m['id']} n'utilise pas currentColor, sa couleur ne changera pas.")
    js = ("// Généré par generer-motifs-js.py à partir de motifs.json et motifs/*.svg.\n"
          "// Pour mettre à jour : modifiez ces fichiers puis relancez le script.\n"
          "window.BOGOLAN = " + json.dumps(data, ensure_ascii=False, indent=2) + ";\n")
    (ICI / 'motifs.js').write_text(js, encoding='utf-8')
    print(f"motifs.js écrit : {len(data['motifs'])} motifs.")
    if manquants:
        print("SVG pris dans motifs.json (fichier absent) :", ", ".join(manquants))

if __name__ == '__main__':
    main()
