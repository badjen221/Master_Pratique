// =====================================================================
//  tissage.js — le « moteur » de Coder comme on tisse
//  Aucune dépendance. Utilisé par index.html et test.html.
//
//  Vocabulaire
//    tissu   : tableau de rangées (une rangée = un fil de trame, de haut en bas),
//              chaque case vaut 1 si la CHAÎNE passe dessus, 0 si la TRAME passe dessus.
//    recette : comment le tissu est fabriqué à partir des motifs bogolan.
//    plan    : la notation des tisserands : enfilage, armure, marchage.
// =====================================================================
(function (global) {
  'use strict';

  const N = 16;               // une grille de motif = 16 fils × 16 fils
  const MAX_BLOCS = 8;        // au plus 8 motifs (après répétition/miroir) par direction
  const SEUIL = 0.3;          // part minimale de la case couverte par le dessin
  // Réglages fins, choisis d'après la planche de contrôle (test.html) :
  // ces motifs ont des traits serrés qui empâtent à 0,3.
  const SEUILS_PAR_MOTIF = {
    'juru-sarabali-ka-sosira': 0.45,
    'homme-courageux': 0.45,
    'faucille': 0.45,
    'ce-kele-daro-nyin': 0.45,
    'bunteni-ku': 0.45,   // reste approximatif : 14 zigzags sur 100, plus fin que 16 fils
  };

  // ------------------------------------------------------------------
  //  1. SVG → grille de fils
  // ------------------------------------------------------------------
  function attribut(el, nom) {
    for (let e = el; e && e.getAttribute; e = e.parentNode) {
      const v = e.getAttribute(nom);
      if (v !== null) return v;
    }
    return null;
  }

  function cheminDe(el) {
    const n = (k) => parseFloat(el.getAttribute(k) || '0');
    const p = new Path2D();
    switch (el.tagName.toLowerCase()) {
      case 'path': return new Path2D(el.getAttribute('d') || '');
      case 'circle': p.arc(n('cx'), n('cy'), n('r'), 0, Math.PI * 2); return p;
      case 'ellipse': p.ellipse(n('cx'), n('cy'), n('rx'), n('ry'), 0, 0, Math.PI * 2); return p;
      case 'line': p.moveTo(n('x1'), n('y1')); p.lineTo(n('x2'), n('y2')); return p;
      case 'rect': {
        const x = n('x'), y = n('y'), w = n('width'), h = n('height');
        let rx = Math.min(parseFloat(el.getAttribute('rx') || el.getAttribute('ry') || '0'), w / 2, h / 2);
        if (!rx) { p.rect(x, y, w, h); return p; }
        p.moveTo(x + rx, y); p.lineTo(x + w - rx, y); p.arcTo(x + w, y, x + w, y + rx, rx);
        p.lineTo(x + w, y + h - rx); p.arcTo(x + w, y + h, x + w - rx, y + h, rx);
        p.lineTo(x + rx, y + h); p.arcTo(x, y + h, x, y + h - rx, rx);
        p.lineTo(x, y + rx); p.arcTo(x, y, x + rx, y, rx); p.closePath(); return p;
      }
      case 'polyline': case 'polygon': {
        const pts = (el.getAttribute('points') || '').trim().split(/[\s,]+/).map(parseFloat);
        for (let i = 0; i + 1 < pts.length; i += 2) (i ? p.lineTo(pts[i], pts[i + 1]) : p.moveTo(pts[i], pts[i + 1]));
        if (el.tagName.toLowerCase() === 'polygon') p.closePath();
        return p;
      }
    }
    return null;
  }

  // Redessine le SVG trait par trait dans un canvas caché (pas d'image : rien ne
  // bloque en file://), puis mesure la part couverte de chaque case.
  function rasteriser(svgTexte, options) {
    const o = Object.assign({ taille: N, seuil: SEUIL, ss: 6 }, options || {});
    const doc = new DOMParser().parseFromString(svgTexte, 'image/svg+xml');
    const svg = doc.documentElement;
    const vb = (svg.getAttribute('viewBox') || '0 0 100 100').split(/[\s,]+/).map(parseFloat);
    const px = o.taille * o.ss;
    const cv = document.createElement('canvas');
    cv.width = cv.height = px;
    const ctx = cv.getContext('2d', { willReadFrequently: true });
    ctx.setTransform(px / vb[2], 0, 0, px / vb[3], -vb[0] * px / vb[2], -vb[1] * px / vb[3]);
    ctx.fillStyle = ctx.strokeStyle = '#000';
    svg.querySelectorAll('path,circle,ellipse,rect,line,polyline,polygon').forEach((el) => {
      const chemin = cheminDe(el);
      if (!chemin) return;
      const fill = attribut(el, 'fill');
      const stroke = attribut(el, 'stroke');
      if (fill !== 'none') ctx.fill(chemin, attribut(el, 'fill-rule') === 'evenodd' ? 'evenodd' : 'nonzero');
      if (stroke && stroke !== 'none') {
        ctx.lineWidth = parseFloat(attribut(el, 'stroke-width') || '1');
        ctx.lineCap = attribut(el, 'stroke-linecap') || 'butt';
        ctx.lineJoin = attribut(el, 'stroke-linejoin') || 'miter';
        ctx.stroke(chemin);
      }
    });
    const data = ctx.getImageData(0, 0, px, px).data;
    const grille = [];
    for (let r = 0; r < o.taille; r++) {
      const rang = [];
      for (let c = 0; c < o.taille; c++) {
        let n = 0;
        for (let i = 0; i < o.ss; i++)
          for (let j = 0; j < o.ss; j++)
            if (data[(((r * o.ss + i) * px) + c * o.ss + j) * 4 + 3] > 127) n++;
        rang.push(n / (o.ss * o.ss) >= o.seuil ? 1 : 0);
      }
      grille.push(rang);
    }
    return grille;
  }

  // Ramène une grille quelconque (ex. un motif créé de 32 × 16) à 16 × 16 :
  // une case est « chaîne dessus » si la moitié au moins de son bloc l'est.
  function reechantillonner(grille, taille) {
    taille = taille || N;
    const H = grille.length, W = grille[0].length;
    const out = [];
    for (let r = 0; r < taille; r++) {
      const rang = [];
      const r0 = Math.floor(r * H / taille), r1 = Math.max(r0 + 1, Math.floor((r + 1) * H / taille));
      for (let c = 0; c < taille; c++) {
        const c0 = Math.floor(c * W / taille), c1 = Math.max(c0 + 1, Math.floor((c + 1) * W / taille));
        let n = 0, t = 0;
        for (let i = r0; i < r1; i++) for (let j = c0; j < c1; j++) { n += grille[i][j]; t++; }
        rang.push(n * 2 >= t ? 1 : 0);
      }
      out.push(rang);
    }
    return out;
  }

  // ------------------------------------------------------------------
  //  2. Recette → tissu
  // ------------------------------------------------------------------
  const REGLES = {
    'rencontre': {
      nom: 'Rencontre', formule: 'C et T',
      aide: 'La chaîne passe dessus là où les deux motifs se recouvrent.',
      f: (c, t) => (c && t ? 1 : 0),
    },
    'union': {
      nom: 'Union', formule: 'C ou T',
      aide: 'La chaîne passe dessus là où l’un des deux motifs est présent : ils se superposent.',
      f: (c, t) => (c || t ? 1 : 0),
    },
    'un-sans-autre': {
      nom: 'L’un sans l’autre', formule: 'C ou T, pas les deux',
      aide: 'La chaîne passe dessus là où un seul motif est présent : les motifs s’inversent en se croisant.',
      f: (c, t) => (c !== t ? 1 : 0),
    },
    'fond-de-toile': {
      nom: 'Sur fond de toile', formule: 'C → dessus · T → dessous · sinon toile',
      aide: 'Le motif de chaîne passe dessus, celui de trame dessous ; ailleurs, un fil dessus, un fil dessous (la toile des bandes de bogolan).',
      f: (c, t, r, k) => (c ? 1 : t ? 0 : ((r + k) % 2 === 0 ? 1 : 0)),
    },
  };

  function etatVide() {
    return {
      chaine: { motifs: [], repeter: 1, decaler: 0, miroir: false },
      trame: { motifs: [], repeter: 1, decaler: 0, miroir: false },
      regle: 'un-sans-autre',
      inversions: [],          // liste de [fil de chaîne, fil de trame], comptés à partir de 0
    };
  }

  // Suite des blocs d'une direction : [{id, miroir}], miroir puis répétition.
  function suite(axe) {
    let s = axe.motifs.map((id) => ({ id, miroir: false }));
    if (axe.miroir) s = s.concat(s.slice().reverse().map((b) => ({ id: b.id, miroir: true })));
    let out = [];
    for (let i = 0; i < Math.max(1, axe.repeter | 0); i++) out = out.concat(s);
    return out;
  }

  function dimensions(etat) {
    return { W: suite(etat.chaine).length * N, H: suite(etat.trame).length * N };
  }

  // Couche d'une direction, dans le repère du tissu.
  //   chaîne : les motifs se suivent de gauche à droite, chaque motif se répète vers le bas ;
  //            miroir = retourné gauche/droite ; décaler = glissement horizontal.
  //   trame  : les motifs se suivent de haut en bas, chaque motif se répète vers la droite ;
  //            miroir = retourné haut/bas ; décaler = glissement vertical.
  function couche(axe, sens, W, H, grilles) {
    const blocs = suite(axe);
    const L = blocs.length * N;
    const d = axe.decaler | 0;
    const out = [];
    for (let r = 0; r < H; r++) {
      const rang = new Array(W);
      for (let c = 0; c < W; c++) {
        let p = sens === 'chaine' ? c : r;      // position le long de la direction
        const q = sens === 'chaine' ? r : c;    // position en travers
        p = (((p - d) % L) + L) % L;
        const b = blocs[Math.floor(p / N)];
        let u = p % N;                          // dans le motif, le long
        if (b.miroir) u = N - 1 - u;
        const v = q % N;
        const g = grilles(b.id);
        rang[c] = g ? (sens === 'chaine' ? g[v][u] : g[u][v]) : 0;
      }
      out.push(rang);
    }
    return out;
  }

  // grilles : fonction id → grille 16×16 (ou null si motif inconnu)
  function composerBrut(etat, grilles) {
    const { W, H } = dimensions(etat);
    if (!W || !H) return { tissu: [], C: [], T: [], W, H };
    const C = couche(etat.chaine, 'chaine', W, H, grilles);
    const T = couche(etat.trame, 'trame', W, H, grilles);
    const f = (REGLES[etat.regle] || REGLES['un-sans-autre']).f;
    const tissu = [];
    for (let r = 0; r < H; r++) {
      const rang = new Array(W);
      for (let c = 0; c < W; c++) rang[c] = f(C[r][c], T[r][c], r, c);
      tissu.push(rang);
    }
    return { tissu, C, T, W, H };
  }

  function composer(etat, grilles) {
    const res = composerBrut(etat, grilles);
    for (const [c, r] of etat.inversions)
      if (r < res.H && c < res.W) res.tissu[r][c] ^= 1;
    return res;
  }

  // Les inversions qui font passer du tissu de la recette au tissu voulu.
  function difference(base, voulu) {
    const inv = [];
    for (let r = 0; r < base.length; r++)
      for (let c = 0; c < base[r].length; c++)
        if (base[r][c] !== voulu[r][c]) inv.push([c, r]);
    return inv;
  }

  // ------------------------------------------------------------------
  //  3. Tissu ↔ plan (enfilage, armure, marchage)
  // ------------------------------------------------------------------
  // Chaque colonne différente devient une lame, chaque rangée différente une pédale,
  // numérotées dans l'ordre d'apparition (à partir de 1).
  function factoriser(tissu) {
    const H = tissu.length, W = H ? tissu[0].length : 0;
    const lames = new Map(), pedales = new Map();
    const enfilage = [], marchage = [], colLame = [], rangPedale = [];
    for (let c = 0; c < W; c++) {
      let cle = '';
      for (let r = 0; r < H; r++) cle += tissu[r][c];
      if (!lames.has(cle)) { lames.set(cle, lames.size + 1); colLame.push(c); }
      enfilage.push(lames.get(cle));
    }
    for (let r = 0; r < H; r++) {
      const cle = tissu[r].join('');
      if (!pedales.has(cle)) { pedales.set(cle, pedales.size + 1); rangPedale.push(r); }
      marchage.push(pedales.get(cle));
    }
    const armure = colLame.map((c) => rangPedale.map((r) => tissu[r][c]));
    return { enfilage, marchage, armure, lames: lames.size, pedales: pedales.size };
  }

  function deplier(plan) {
    return plan.marchage.map((p) => plan.enfilage.map((l) => ((plan.armure[l - 1] || [])[p - 1] ? 1 : 0)));
  }

  // ------------------------------------------------------------------
  //  4. Notation texte
  // ------------------------------------------------------------------
  // Suites de nombres : « 1x4 » = 1 1 1 1 ; « [1 2 3]x2 » = 1 2 3 1 2 3.
  function compresser(seq) {
    const rle = (s) => {
      const out = [];
      for (let i = 0; i < s.length;) {
        let j = i;
        while (j < s.length && s[j] === s[i]) j++;
        out.push(j - i >= 3 ? `${s[i]}x${j - i}` : Array(j - i).fill(s[i]).join(' '));
        i = j;
      }
      return out.join(' ');
    };
    let meilleur = rle(seq);
    for (let p = 1; p <= seq.length / 2; p++) {
      if (seq.length % p) continue;
      let ok = true;
      for (let i = p; i < seq.length && ok; i++) ok = seq[i] === seq[i - p];
      if (ok) {
        const t = p === 1 ? `${seq[0]}x${seq.length}` : `[${rle(seq.slice(0, p))}]x${seq.length / p}`;
        if (t.length < meilleur.length) meilleur = t;
        break;
      }
    }
    return meilleur;
  }

  function decompresser(texte) {
    const jetons = texte.replace(/\[/g, ' [ ').replace(/\]/g, ' ] ').trim().split(/\s+/).filter(Boolean);
    let i = 0;
    const lire = (fin) => {
      const out = [];
      while (i < jetons.length) {
        const j = jetons[i++];
        if (j === ']') {
          if (!fin) throw new Error('crochet « ] » sans « [ »');
          let k = 1;
          if (i < jetons.length && /^[x×]\d+$/i.test(jetons[i])) k = parseInt(jetons[i++].slice(1), 10);
          return { seq: out, k };
        }
        if (j === '[') {
          const g = lire(true);
          for (let n = 0; n < g.k; n++) out.push(...g.seq);
          continue;
        }
        const m = /^(\d+)(?:[x×](\d+))?$/i.exec(j);
        if (!m) throw new Error(`« ${j} » n’est pas un nombre`);
        const v = parseInt(m[1], 10), k = m[2] ? parseInt(m[2], 10) : 1;
        if (v < 1) throw new Error('les numéros commencent à 1');
        for (let n = 0; n < k; n++) out.push(v);
      }
      if (fin) throw new Error('crochet « [ » non fermé');
      return out;
    };
    return lire(false);
  }

  function ligneAxe(axe) {
    return `${axe.motifs.join(', ') || '—'} | repeter ${axe.repeter} | decaler ${axe.decaler} | miroir ${axe.miroir ? 'oui' : 'non'}`;
  }

  function texteRecette(etat) {
    const inv = etat.inversions.length
      ? etat.inversions.slice().sort((a, b) => a[1] - b[1] || a[0] - b[0]).map(([c, r]) => `${c + 1},${r + 1}`).join(' ')
      : 'aucune';
    return [
      '## recette',
      `chaine : ${ligneAxe(etat.chaine)}`,
      `trame  : ${ligneAxe(etat.trame)}`,
      `regle  : ${etat.regle}`,
      `inverser : ${inv}`,
    ].join('\n');
  }

  function textePlan(plan, W, H) {
    const lignes = [
      '## plan',
      `# ${W} fils de chaîne × ${H} fils de trame — ${plan.lames} lame${plan.lames > 1 ? 's' : ''}, ${plan.pedales} pédale${plan.pedales > 1 ? 's' : ''}`,
      `enfilage : ${compresser(plan.enfilage)}`,
      `marchage : ${compresser(plan.marchage)}`,
      'armure :',
    ];
    plan.armure.forEach((rang, i) => lignes.push(`  lame ${i + 1} : ${rang.map((v) => (v ? 'x' : '.')).join(' ')}`));
    return lignes.join('\n');
  }

  function versTexte(etat, plan, W, H) {
    return [
      '# Coder comme on tisse — v1',
      '# x : chaîne dessus · . : trame dessus · fils comptés depuis 1',
      '',
      texteRecette(etat),
      '',
      textePlan(plan, W, H),
      '',
    ].join('\n');
  }

  const sansAccent = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

  // Lit la notation. motifConnu(id) → bool. Renvoie
  //   { etat, plan, erreurs: [{ligne, message}], aRecette, aPlan }
  function depuisTexte(texte, motifConnu) {
    const erreurs = [];
    const etat = etatVide();
    const plan = { enfilage: null, marchage: null, armure: [] };
    const vus = new Set();
    let section = null, dansArmure = false;
    texte.split('\n').forEach((brut, idx) => {
      const n = idx + 1;
      const ligne = brut.trim();
      if (!ligne) return;
      if (ligne.startsWith('##')) {
        const s = sansAccent(ligne.slice(2).trim());
        if (s.startsWith('recette')) section = 'recette';
        else if (s.startsWith('plan')) section = 'plan';
        else erreurs.push({ ligne: n, message: `section inconnue « ${ligne} » (attendu : ## recette ou ## plan)` });
        dansArmure = false;
        return;
      }
      if (ligne.startsWith('#')) return;
      const m = /^([^:]+):(.*)$/.exec(ligne);
      if (!m) { erreurs.push({ ligne: n, message: 'il manque « : »' }); return; }
      const cle = sansAccent(m[1].trim()), val = m[2].trim();
      const err = (message) => erreurs.push({ ligne: n, message });
      try {
        if (section === 'recette') {
          if (cle === 'chaine' || cle === 'trame') {
            vus.add(cle);
            const morceaux = val.split('|').map((x) => x.trim());
            const axe = etat[cle];
            axe.motifs = morceaux[0] === '—' || morceaux[0] === '-' || !morceaux[0] ? [] : morceaux[0].split(/[\s,]+/).filter(Boolean);
            for (const id of axe.motifs) if (!motifConnu(id)) err(`motif inconnu « ${id} »`);
            for (const opt of morceaux.slice(1)) {
              const [k, v] = opt.split(/\s+/);
              const kk = sansAccent(k || '');
              if (kk === 'repeter') {
                const x = parseInt(v, 10);
                if (!(x >= 1 && x <= 4)) err('repeter va de 1 à 4'); else axe.repeter = x;
              } else if (kk === 'decaler') {
                const x = parseInt(v, 10);
                if (!(x >= -8 && x <= 8) || isNaN(x)) err('decaler va de -8 à 8'); else axe.decaler = x;
              } else if (kk === 'miroir') {
                const vv = sansAccent(v || '');
                if (vv === 'oui') axe.miroir = true; else if (vv === 'non') axe.miroir = false; else err('miroir : oui ou non');
              } else err(`option inconnue « ${opt} » (repeter, decaler, miroir)`);
            }
            if (axe.motifs.length > 4) err('au plus 4 motifs');
            if (suite(axe).length > MAX_BLOCS) err(`trop long : au plus ${MAX_BLOCS} motifs une fois répétés`);
          } else if (cle === 'regle') {
            if (!REGLES[val]) err(`règle inconnue « ${val} » (${Object.keys(REGLES).join(', ')})`); else etat.regle = val;
          } else if (cle === 'inverser') {
            vus.add('inverser');
            if (sansAccent(val) !== 'aucune' && val) {
              for (const j of val.split(/\s+/)) {
                const mm = /^(\d+),(\d+)$/.exec(j);
                if (!mm || +mm[1] < 1 || +mm[2] < 1) { err(`« ${j} » : écrire fil-de-chaîne,fil-de-trame (ex. 4,7)`); continue; }
                etat.inversions.push([+mm[1] - 1, +mm[2] - 1]);
              }
            }
          } else err(`mot inconnu « ${m[1].trim()} » (chaine, trame, regle, inverser)`);
        } else if (section === 'plan') {
          if (cle === 'enfilage') { plan.enfilage = decompresser(val); dansArmure = false; }
          else if (cle === 'marchage') { plan.marchage = decompresser(val); dansArmure = false; }
          else if (cle === 'armure') { dansArmure = true; }
          else if (/^lame \d+$/.test(cle)) {
            if (!dansArmure) err('les lignes « lame » vont sous « armure : »');
            const k = parseInt(cle.slice(5), 10);
            const cases = val.replace(/\s+/g, '');
            if (/[^x.]/i.test(cases)) err('une case de l’armure vaut x ou .');
            plan.armure[k - 1] = [...cases].map((ch) => (ch.toLowerCase() === 'x' ? 1 : 0));
          } else err(`mot inconnu « ${m[1].trim()} » (enfilage, marchage, armure, lame n)`);
        } else err('cette ligne doit être sous « ## recette » ou « ## plan »');
      } catch (e) { err(e.message); }
    });
    for (let i = 0; i < plan.armure.length; i++) if (!plan.armure[i]) plan.armure[i] = [];
    const aPlan = !!(plan.enfilage && plan.marchage);
    return { etat, plan: aPlan ? plan : null, erreurs, aRecette: vus.has('chaine') && vus.has('trame') };
  }

  // Vérifie qu'un plan lu au clavier est cohérent avec la taille du tissu.
  function verifierPlan(plan, W, H) {
    const pb = [];
    if (plan.enfilage.length !== W) pb.push(`l’enfilage compte ${plan.enfilage.length} fils, la recette en donne ${W}`);
    if (plan.marchage.length !== H) pb.push(`le marchage compte ${plan.marchage.length} fils, la recette en donne ${H}`);
    const lmax = Math.max(0, ...plan.enfilage);
    if (lmax > plan.armure.length) pb.push(`l’enfilage utilise la lame ${lmax}, l’armure n’en décrit que ${plan.armure.length}`);
    return pb;
  }

  // ------------------------------------------------------------------
  //  5. Export SVG (même format que le prototype 1 : 100 × 100, currentColor)
  // ------------------------------------------------------------------
  function versSVG(tissu) {
    const H = tissu.length, W = H ? tissu[0].length : 0;
    const fx = (x) => +(x * 100 / W).toFixed(3), fy = (y) => +(y * 100 / H).toFixed(3);
    // rectangles horizontaux, fusionnés verticalement quand ils sont identiques
    const ouverts = new Map(); const rects = [];
    for (let r = 0; r <= H; r++) {
      const runs = new Set();
      if (r < H) for (let c = 0; c < W;) {
        if (!tissu[r][c]) { c++; continue; }
        let d = c; while (d < W && tissu[r][d]) d++;
        runs.add(`${c},${d}`); c = d;
      }
      for (const [k, y0] of [...ouverts]) if (!runs.has(k)) { const [a, b] = k.split(',').map(Number); rects.push([a, y0, b, r]); ouverts.delete(k); }
      for (const k of runs) if (!ouverts.has(k)) ouverts.set(k, r);
    }
    const d = rects.map(([x0, y0, x1, y1]) => `M${fx(x0)} ${fy(y0)}H${fx(x1)}V${fy(y1)}H${fx(x0)}Z`).join('');
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" fill="none" stroke="currentColor" stroke-width="8" stroke-linecap="round" stroke-linejoin="round">'
      + `<path d="${d}" fill="currentColor" stroke="none"/></svg>`;
  }

  global.Tissage = {
    N, MAX_BLOCS, SEUIL, SEUILS_PAR_MOTIF, REGLES,
    rasteriser, reechantillonner, etatVide, suite, dimensions, composerBrut, composer, difference,
    factoriser, deplier, compresser, decompresser, versTexte, texteRecette, textePlan, depuisTexte, verifierPlan, versSVG,
  };
})(window);
