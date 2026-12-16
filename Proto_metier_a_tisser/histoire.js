// Couche « histoire » du prototype 2 : Raconter avec les motifs.
// motifs.json (via motifs.js) reste la source des noms, traductions et sens patrimoniaux.
// Ce fichier n'ajoute que ce qui sert au récit :
//   famille   : la famille de sens dans laquelle le motif défile ;
//   court     : le sens en quelques mots, affiché en grand et lu à voix haute ;
//   phrase    : une proposition au « je », au présent, neutre en genre, sans majuscule ni point ;
//   obstacle  : true si le motif fait un rebondissement (relié par « mais » / « même si ») ;
//   etiquette : nom court, seulement pour les motifs sans nom bambara dans motifs.json.
// Pour changer une phrase, modifiez-la ici : aucun autre fichier n'est à toucher.

window.HISTOIRE = {
  familles: [
    { id: "courage",  nom: "Courage",           dans: "de courage" },
    { id: "famille",  nom: "Famille",           dans: "de famille" },
    { id: "nature",   nom: "Nature et récolte", dans: "de nature" },
    { id: "chemin",   nom: "Chemin",            dans: "de voyage" },
    { id: "chance",   nom: "Chance et fête",    dans: "de chance" },
    { id: "epreuves", nom: "Épreuves",          dans: "d’aventure" }
  ],

  moments: [
    { id: "debut",  nom: "Début",  question: "Comment commence ton histoire ?", relie: "Au début" },
    { id: "milieu", nom: "Milieu", question: "Que se passe-t-il ensuite ?",     relie: "Un jour" },
    { id: "fin",    nom: "Fin",    question: "Comment finit ton histoire ?",    relie: "À la fin" }
  ],

  // Le moment « milieu » commence son défilement sur cette famille (rebondissement suggéré).
  familleDepart: { debut: "courage", milieu: "epreuves", fin: "famille" },

  motifs: {
    // Courage
    "homme-courageux":  { famille: "courage", etiquette: "Homme courageux", court: "Sans peur",            phrase: "je n’ai peur de rien" },
    "os-du-serpent":    { famille: "courage", etiquette: "Os du serpent",   court: "La bravoure",          phrase: "je montre ma bravoure" },
    "cefarin-jala":     { famille: "courage",                                court: "Le papa brave",        phrase: "un papa brave marche à mes côtés" },
    "falifereke":       { famille: "courage",                                court: "La ceinture du guerrier", phrase: "je serre ma ceinture de guerrier" },

    // Famille
    "mere":             { famille: "famille",                                court: "La maman",             phrase: "une maman veille sur moi" },
    "sakolo":           { famille: "famille",                                court: "Le pilier de la famille", phrase: "mon père porte la famille comme une colonne" },
    "communaute":       { famille: "famille", etiquette: "Motif de la communauté",      court: "Tous ensemble",        phrase: "toute la famille se réunit autour de la maison" },
    "grossesse":        { famille: "famille", etiquette: "Motif de la grossesse",       court: "Un bébé arrive",       phrase: "un bébé va naître" },

    // Nature et récolte
    "woosoko":          { famille: "nature",                                 court: "L’abondance",          phrase: "la récolte est abondante" },
    "faucille":         { famille: "nature",  etiquette: "Faucille",        court: "Couper le mil",        phrase: "je coupe le mil avec la faucille" },
    "barafeere":        { famille: "nature",                                 court: "La fleur qui donne la vie", phrase: "la fleur du calebassier s’ouvre" },
    "tigafaranin":      { famille: "nature",                                 court: "Plein de graines",     phrase: "les graines d’arachide se multiplient" },

    // Chemin
    "sajeni":           { famille: "chemin",                                 court: "Le bon chemin",        phrase: "je suis le bon chemin" },
    "dankun":           { famille: "chemin",                                 court: "Le croisement",        phrase: "j’arrive au croisement de la brousse et du village" },
    "sungurun-sen-kelen": { famille: "chemin", obstacle: true,               court: "Le mauvais chemin",    phrase: "je me trompe de chemin" },

    // Chance et fête
    "kolon-kiseso":     { famille: "chance",                                 court: "La chance",            phrase: "la chance me sourit" },
    "luxe-oreillers":   { famille: "chance",  etiquette: "Oreillers du luxe", court: "Le luxe",             phrase: "je me repose sur de beaux oreillers" },
    "superiorite":      { famille: "chance",  etiquette: "Supériorité",     court: "Tout en haut",         phrase: "je monte tout en haut" },
    "petit-tambour":    { famille: "chance",  etiquette: "Petit tambour",   court: "Le petit tambour",     phrase: "le petit tambour se met à jouer" },

    // Épreuves
    "kalabanci-ka-sira":      { famille: "epreuves", obstacle: true, court: "La tromperie",     phrase: "quelqu’un essaie de me tromper" },
    "bunteni-ku":             { famille: "epreuves", obstacle: true, court: "La trahison",      phrase: "quelqu’un me trahit" },
    "ce-kele-daro-nyin":      { famille: "epreuves", obstacle: true, court: "La jalousie",      phrase: "quelqu’un est jaloux de moi" },
    "juru-sarabali-ka-sosira": { famille: "epreuves", obstacle: true, court: "Le mauvais payeur", phrase: "quelqu’un ne me rend pas ce qu’il me doit" },
    "dette":                  { famille: "epreuves", obstacle: true, etiquette: "Motif de la dette", court: "La dette", phrase: "je dois rendre ce que j’ai emprunté" }
  }
};
