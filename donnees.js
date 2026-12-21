/*
  Toutes les informations du centre sont ici.
  Modifiez ce fichier : la page ET le chatbot se mettent à jour tout seuls.
  Sources (relevées le 21/12/2026) : fiche Doctolib du centre, acceslibre.beta.gouv.fr, lemedecin.fr.
  Les valeurs marquées « À VÉRIFIER » n'ont pas été confirmées par le centre.
*/
const CENTRE = {
  nom: "Centre Dentaire Cachan",
  adresse: "40 avenue du Maréchal de Lattre de Tassigny, 94230 Cachan",
  telephone: "01 70 97 83 72", // confirmé le 21/12/2026
  email: "centredentaire.cachan@gmail.com",
  doctolib: "https://www.doctolib.fr/centre-dentaire/cachan/centre-dentaire-cachan",
  lat: 48.786243,
  lon: 2.332715,

  // 0 = dimanche … 6 = samedi. Plages au format "HH:MM-HH:MM".
  horaires: {
    1: ["09:00-19:30"],
    2: ["09:00-19:30"],
    3: ["09:00-19:30"],
    4: ["09:00-19:30"],
    5: ["09:00-19:30"],
    6: [],
    0: []
  },
  // Jours sans horaires fixes : texte affiché à la place de « Fermé »
  horairesNote: { 0: "Sur rendez-vous" },
  dimanche: "Le dimanche, le centre peut vous recevoir sur rendez-vous.",
  // Toutes les consultations sont sur rendez-vous ; les urgences sont prises même quand le planning est complet
  urgence: "En cas d'urgence (douleur, gonflement, dent cassée), appelez-nous ou passez au centre, même si le planning est complet : nous faisons toujours notre possible pour recevoir les personnes qui ont un vrai besoin urgent.",
  arriverAvant: "Merci de vous présenter 20 minutes avant l'heure de votre rendez-vous.",

  acces: [
    { titre: "RER B", texte: "Gare de Bagneux, puis quelques minutes à pied." },
    { titre: "Bus", texte: "Ligne 184, arrêt Carrefour des Poulets." },
    { titre: "Voiture", texte: "Parking gratuit. Parking public au 9 allée Ronsard, 94230 Cachan." },
    { titre: "Accès PMR", texte: "Centre accessible aux personnes à mobilité réduite : rez-de-chaussée, entrée de plain-pied d'au moins 80 cm, toilettes adaptées, places de parking réservées." }
  ],

  paiement: "Centre conventionné. Le tiers payant sur la part Sécurité sociale est toujours appliqué : vous n'avancez pas cette part. Pour les soins qui demandent un devis (prothèses, couronnes…), le centre fait aussi le tiers payant avec votre mutuelle après son accord. Paiement du reste par carte bancaire, chèque ou espèces.",
  accueilTous: "Tous les patients sont les bienvenus : Complémentaire santé solidaire (C2S, ex-CMU) et Aide médicale de l'État (AME) acceptées.",

  // Équipe relevée sur Doctolib. Les photos sont à déposer dans images/ (sinon, les initiales s'affichent).
  equipe: [
    { nom: "Dr David Aidan", role: "Chirurgien-dentiste", detail: "Implantologie, réhabilitation orale sur implants, greffe osseuse et dents de sagesse.", photo: "images/equipe-aidan.jpg" },
    { nom: "Dr Carlos Fernandez Morell", role: "Chirurgien-dentiste", detail: "Parodontie : bilan des gencives, assainissement, surfaçage et suivi.", photo: "images/equipe-fernandez.jpg" },
    { nom: "Dr Nouchine Madjlessi", role: "Chirurgien-dentiste", detail: "Soins dentaires, couronnes esthétiques et prothèses 100 % Santé.", photo: "images/equipe-madjlessi.jpg" },
    { nom: "Dr Aaron Dran", role: "Chirurgien-dentiste", detail: "Soins dentaires, couronnes esthétiques et prothèses 100 % Santé.", photo: "images/equipe-dran.jpg" },
    { nom: "Dr Kelly Berrebi", role: "Chirurgien-dentiste", detail: "Soins dentaires et urgences des enfants.", photo: "images/equipe-berrebi.jpg" },
    { nom: "Dr Anaelle Jami", role: "Chirurgien-dentiste", detail: "Soins dentaires courants.", photo: "images/equipe-jami.jpg" }
  ],

  soins: [
    { id: "controle", fiches: ["detartrage", "radios"], nom: "Contrôle et détartrage", resume: "Le point annuel pour garder des dents et des gencives saines.", detail: "Examen des dents et des gencives, radio si besoin, détartrage et polissage. Une fois par an au minimum, deux fois si vous fumez ou portez des gouttières.", mots: ["controle", "contrôle", "detartrage", "détartrage", "bilan", "nettoyage", "tartre", "visite"] },
    { id: "caries", fiches: ["carie", "inlay-onlay", "pulpectomie"], nom: "Soins des caries et dévitalisations", resume: "Soigner tôt, sous anesthésie locale, avec des matériaux de la couleur de la dent.", detail: "Nettoyage de la carie et obturation en composite blanc. Pour une carie profonde, un traitement de racine (dévitalisation) peut être nécessaire.", mots: ["carie", "caries", "plombage", "obturation", "devitalisation", "dévitalisation", "racine", "nerf"] },
    { id: "urgences", fiches: ["pulpectomie", "extraction"], nom: "Urgences dentaires", resume: "Douleur, dent cassée, gonflement : appelez ou passez, même si c'est complet.", detail: "Toutes les consultations se font sur rendez-vous, mais une urgence ne doit pas attendre : appelez-nous ou passez au centre, même si le planning affiche complet. Nous faisons toujours notre possible pour recevoir les personnes qui ont un vrai besoin urgent. Le dimanche, le centre peut vous recevoir sur rendez-vous. Le soir, le samedi et les jours fériés, composez le 15 pour joindre le dentiste de garde.", mots: ["urgence", "urgent", "douleur", "cassée", "cassé", "abces", "abcès", "gonflement", "saigne"] },
    { id: "enfants", fiches: ["scellement", "pulpotomie"], nom: "Soins des enfants", resume: "Soins et urgences des enfants, avec le Dr Berrebi.", detail: "Soins des dents de lait et des dents définitives, et prise en charge des urgences des enfants. Le programme M'T dents de l'Assurance maladie offre un examen gratuit à 3, 6, 9, 12, 15, 18, 21 et 24 ans.", mots: ["enfant", "enfants", "bébé", "fils", "fille", "dents de lait", "mt dents", "m't dents", "pédiatrique"] },
    { id: "alignement", fiches: ["gouttieres"], nom: "Alignement par gouttières transparentes", resume: "Redresser les dents avec des gouttières Invisalign ou Smilers.", detail: "Les chirurgiens-dentistes du centre proposent l'alignement des dents par gouttières transparentes (Invisalign, Smilers), après un bilan. Il n'y a pas d'orthodontiste au centre : pas de bagues ni d'appareils pour enfants. Un devis est remis avant de commencer.", mots: ["alignement", "aligner", "gouttiere", "gouttière", "gouttieres", "invisalign", "smilers", "dents de travers", "orthodontie", "orthodontiste", "appareil", "bagues", "redresser"] },
    { id: "implants", fiches: ["implant", "greffe", "extraction"], nom: "Implants et chirurgie", resume: "Remplacer une dent manquante de façon fixe, extraire les dents de sagesse.", detail: "Pose d'implants et réhabilitation orale implantaire, greffe osseuse, extraction des dents de sagesse, avec le Dr Aidan. Un devis détaillé vous est remis avant tout traitement.", mots: ["implant", "implants", "dent manquante", "remplacer", "greffe", "sagesse", "extraction", "arracher", "chirurgie"] },
    { id: "protheses", fiches: ["couronne", "inlay-core", "bridge", "dentier", "cent-pour-cent"], nom: "Couronnes et prothèses", resume: "Couronnes esthétiques, bridges et dentiers, dont des solutions sans reste à charge.", detail: "Nous proposons les prothèses du panier 100 % Santé (reste à charge zéro), entièrement remboursées avec une mutuelle responsable, ainsi que des couronnes esthétiques sur devis.", mots: ["couronne", "prothese", "prothèse", "bridge", "dentier", "100%", "100 % santé", "100 sante", "rac 0", "reste a charge"] },
    { id: "gencives", fiches: ["bilan-paro", "surfacage"], nom: "Parodontie (soins des gencives)", resume: "Gencives qui saignent, qui se rétractent, dents qui bougent : bilan et traitement.", detail: "Le centre traite les maladies des gencives (gingivite, parodontite) avec le Dr Fernandez Morell : bilan parodontal, assainissement et surfaçage radiculaire, puis suivi régulier. Ces soins stoppent l'inflammation et protègent les dents et l'os qui les tient.", mots: ["parodontie", "gencive", "gencives", "parodontologie", "parodontite", "gingivite", "surfacage", "surfaçage", "dechaussement", "déchaussement"] }
  ],

  // Tarifs : seuls la consultation et le détartrage sont chiffrés publiquement (lemedecin.fr). À FAIRE VALIDER par le centre.
  tarifs: [
    { groupe: "Soins courants (tarifs Sécurité sociale)", lignes: [
      ["Consultation", "23 €", "Remboursée"],
      ["Détartrage", "de 28 € à 43 €", "Remboursé"],
      ["Soins des caries, dévitalisations", "tarif conventionné", "Remboursés"],
      ["Radios dentaires", "tarif conventionné", "Remboursées"]
    ]},
    { groupe: "Prothèses", lignes: [
      ["Couronnes et bridges 100 % Santé", "sur devis", "Sans reste à charge"],
      ["Couronnes esthétiques", "sur devis", "Partiellement"]
    ]},
    { groupe: "Sur devis gratuit", lignes: [
      ["Implants et greffe osseuse", "sur devis", "Non remboursé"],
      ["Gouttières Invisalign ou Smilers", "sur devis", "Non remboursé"],
      ["Parodontie : bilan, surfaçage", "sur devis", "Partiellement"]
    ]}
  ],

  // Questions fréquentes : servent à la page ET au chatbot
  faq: [
    { q: "Comment prendre rendez-vous ?", r: "Toutes les consultations se font sur rendez-vous : sur Doctolib, par téléphone ou par e-mail à centredentaire.cachan@gmail.com. En cas d'urgence, appelez ou passez au centre, même si le planning est complet.", mots: ["rendez-vous", "rdv", "rendez vous", "prendre", "reserver", "réserver", "doctolib", "dispo", "disponibilité"] },
    { q: "Peut-on venir sans rendez-vous ?", r: "Non, toutes les consultations se font sur rendez-vous. Seule exception : en cas d'urgence (douleur, gonflement, dent cassée), appelez-nous ou passez au centre, même si le planning est complet. Nous faisons toujours notre possible pour recevoir les personnes qui ont un vrai besoin urgent.", mots: ["sans rendez-vous", "sans rdv", "sans rendez vous", "directement", "passer"] },
    { q: "Quand faut-il arriver ?", r: "Merci de vous présenter 20 minutes avant l'heure de votre rendez-vous.", mots: ["arriver", "en avance", "minutes avant", "retard"] },
    { q: "Pratiquez-vous le tiers payant ?", r: "Oui. Le tiers payant sur la part Sécurité sociale est toujours appliqué. Pour les soins sur devis (prothèses, couronnes…), le centre fait aussi le tiers payant avec votre mutuelle, une fois le devis accepté par celle-ci. Apportez votre carte Vitale et votre carte de mutuelle. Le reste éventuel se règle par carte bancaire, chèque ou espèces.", mots: ["tiers payant", "avancer les frais", "frais", "avance", "avancer", "vitale", "mutuelle", "remboursement", "rembourse", "remboursé", "payer", "paiement", "cb", "cheque", "chèque", "especes", "espèces"] },
    { q: "Acceptez-vous la CMU (C2S) et l'AME ?", r: "Oui. Le centre accueille tous les patients, y compris les bénéficiaires de la Complémentaire santé solidaire (C2S, ex-CMU) et de l'Aide médicale de l'État (AME). Venez avec votre attestation en cours de validité.", mots: ["cmu", "c2s", "ame", "aide medicale", "complementaire sante solidaire", "css", "acs", "sans papiers", "sans mutuelle", "droits"] },
    { q: "Le centre est-il accessible aux personnes à mobilité réduite ?", r: "Oui. Le centre est de plain-pied, avec une entrée large, des toilettes adaptées et des places de parking réservées.", mots: ["pmr", "fauteuil roulant", "handicap", "handicapé", "mobilite reduite", "accessible", "poussette", "marches"] },
    { q: "Acceptez-vous les nouveaux patients ?", r: "Oui, le centre accepte les nouveaux patients, adultes et enfants.", mots: ["nouveau", "nouveaux", "nouveau patient", "premiere", "première", "nouvelle patiente"] },
    { q: "Les devis sont-ils gratuits ?", r: "Oui. Les prothèses, implants et gouttières font l'objet d'un devis écrit, à transmettre à votre mutuelle.", mots: ["devis", "gratuit", "estimation"] }
  ]
};
