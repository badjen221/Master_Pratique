// =====================================================================
//  clavier.js — quelle touche tisse quel motif
//
//  Une lettre = l'id d'un motif de motifs.json.
//  Quand c'est possible, c'est l'initiale du motif (M = Mèrè, B = Barafeere…).
//  Sinon, une lettre qui rappelle sa forme (O = le cercle de Communauté,
//  Z = le zigzag de Dette, V = les chevrons de la Faucille).
//  « toile » n'est pas un motif : c'est l'armure de fond, un fil dessus,
//  un fil dessous, comme les bandes de bogolan avant d'être peintes.
//  La barre d'espace tisse aussi de la toile.
//
//  Pour changer une touche : remplacez l'id, enregistrez, rechargez la page.
// =====================================================================
window.CLAVIER = {
  A: 'sakolo',                    // sAkolo
  B: 'barafeere',
  C: 'cefarin-jala',
  D: 'dankun',
  E: 'ce-kele-daro-nyin',         // cE kele
  F: 'falifereke',
  G: 'grossesse',
  H: 'homme-courageux',
  I: 'kolon-kiseso',              // kIseso
  J: 'juru-sarabali-ka-sosira',
  K: 'kalabanci-ka-sira',
  L: 'luxe-oreillers',
  M: 'mere',
  N: 'sungurun-sen-kelen',        // suNgurun
  O: 'communaute',                // un cercle
  P: 'petit-tambour',
  Q: 'os-du-serpent',
  R: 'superiorite',               // supéRiorité
  S: 'sajeni',
  T: 'tigafaranin',
  U: 'bunteni-ku',                // bUnteni
  V: 'faucille',                  // des chevrons en V
  W: 'woosoko',
  X: 'toile',
  Y: 'toile',
  Z: 'dette',                     // un zigzag
};
