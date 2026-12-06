import type {
  ChatMessage,
  ChatRoom,
  Department,
  Formation,
  QuizHistoryEntry,
  QuizQuestion,
  QuitusItem,
  ReelItem,
  SharedCourse,
  StudentTeam,
  TransactionRecord,
} from "../types/oria";

export const ORIA_IMAGES = {
  avatarTchamba:
    "https://lh3.googleusercontent.com/aida/ALJJyrCJMHx5JY5rooUbBQx03AlzxvWjFKUFt7V5tZIZFZmh_Ik07r7nZ3pSvQNaEeqMkij2w_aoUmMlIkaCcsTE3EI3af7PLCsvHQ8rVTM8QbzjvNJa4d_msMMoGjhhyCN22EYrTlEEfGJywo5Nxr2VyxOHzsiVufhCcIQqAMTSGu-iysfdsBrQiseZeACzL_U1I8HJwEsYyW4FI3X9wWPltZFEIayhK0TeZLXHenVwWdP3Qk2ituJSPsfYKg",
  campusHero:
    "https://lh3.googleusercontent.com/aida/ALJJyrDv6Nz61ECdijLRwT1lrff9ApLKWanJudj3RoZPFXPkDO3YeNKJ5G_hP6fev4FwdHlMQZ0uL4_0I_eJqkZWOJCUidheYDWmdbc_JlaDhMbTOI39B5RpS8kHhSz-WCJoApDKsC_la8mcKWGn9WOIYp02VzZfGZC8UJJvaKqeoRUMlqc7KQu3Cndw_EwLWFFHnx1RIbGdpHmxGBZYuyD2DkPt1Xf7CEHDtaniaM7FhGw32glFmdA0Jz1QXyRE",
  studentOrientation:
    "https://lh3.googleusercontent.com/aida/ALJJyrCve_ljnCJbAttoarOEhqgVb7uBXv5ZH9pSRmuiIsmpxLPGV02BMB3ZDuGH_n239i_ET7pKgg2iQICDxTM0t4UsWiUCn9syi02FBQtpInZ8-Ntd8YJgZLANor11XN0r-wc_F4CcURQjLBLXcYS41jv0F5eozu6iUSU9lat8iKnKOEZW6OKXdYAg6IMFC8xGClW5zxPl4YwALgBNrk-sPpt2K0N8DddT4vP-jY_et91lVnZQt5Goz_Sk2vfsW2ck",
  campusLab:
    "https://lh3.googleusercontent.com/aida/ALJJyrC0ZpriWMmva_irDQspRwMLFx4aqSQTRGEeRpo3C7amQ-dYDlLGtfov_Qn5JjylW5E9i8NWkkW10BJ4mId4ranOjyBThHpNG9Z5GmBJ3mRP7IxXiKSjQnSPz0s2rZip_e94c8Y2LDtgNNfmM9aeZye62OZ8oLbo3SwLITfAga2uR3Bgi57NSeXsL-PfqzSQfJ4mgtxC06sQ0XUDxMCJvPYTStMVVDH9raXghwDLEA3UHxIPOs-SkLCFlCnQcFtOUg",
  campusLife:
    "https://lh3.googleusercontent.com/aida/ALJJyrAKj5VGcuTiroG2m0ktHB21dHZxinGHZXbfPEbRQX4uO77g9aA9aG2qjyFQEiP_TIT5BszemdxCGH7EGdtG-S_ktt17dwVwxMwVJddhLWQKF8uLO5qJjINQYfa76NASj1KLRg2Ui8tzcuAqTS4CrEjpQGOcvwy0YEvOKJvNPwh8sr-SrdmRL3UvBFz3ZrWXGY3oZ1AVo8VKWRiH3mmdvk6eWTzBqa9MdWPt15ESZvV5qialXdi-bFPGug90xAdE",
  campusLibrary:
    "https://lh3.googleusercontent.com/aida/ALJJyrDdZyGmN7rBFVuzzp-anwPmdo5piiQcx8K7YRBo3eDwaPWwALEWse2JmF6MHwmklcsERlTR4Rm8chi71ix3uQEXD6ZpSlGf_wIOloCzAdEbZFwbTGw8CMS6munq8gSxH-y2dbZv_FMU-d_rG5T949rvKYoTIGohkSNfvIwYU94lrIf2njjYSaS2PsXrhQcAYsFGaadVO3a1t-9VE2J7jcj3rnqwA-M688xpky95XpqCJCfggKypJfEqXAerMiPzMw",
  teamCollab:
    "https://lh3.googleusercontent.com/aida/ALJJyrCGQ32gxxdPIfiTx6lrPwjAeWlJk5YrB6RYn3UUP1Gmg3BlWWzI5NpNGK8yju8aIUV428gAXN_mB-EsmtrGnsq2RIJpXXVnGJqsJoI_a7JLGpoFo_dTRgIPNWNcWHVJ8JcF-qedZKy5j_W02qV9uctMEKJIhsBqmbESJMcl9pYe32B5IBC4HcIXPFJO3byk7jf9uPf1FP6NpgR6aEB-tIjMfm7d1g38ShMLC6mWNcc04rMcJELPmEQLpNY",
  reelExamTips:
    "https://lh3.googleusercontent.com/aida/ALJJyrAP7bsEr78eNBPlKFxJOxV8uHPtf9Lel_nVpD-fbMPX6vAenShFV1qYu0Cx94PvSBtOvBTOphb1t4cSqLN6qSgjPBWbh_gNtu9NE03s0UuAa-ZO9opC7z5ttkqeoCMNdKNNFaACYdI0Wv4H8wEFEViQF1O8iqqQS9oXF-gWMEIVCKM0OlhqXVK1HPbTmJRIm5H6YNiVSWvLvXJYpQ05yoL1m32mUjMQDnDkkyCxTWbQgWBEnZQ3yAed",
  reelCampusCoding:
    "https://lh3.googleusercontent.com/aida/ALJJyrDmUOhYWdcNIq87j5HrQhXwvG4FMTL_veBkBr7UeTyXm-PVPOLQRMWgT4caCsE66nDhPGM6LZ3pvUczYKwBR7qlgkWZH4OwT8qOBHxp7R5QhXJJm9SCHyxfdYRTp4LEd6GjzlSCuIdPvvABnc46zo_QeDulih9Rwj0bOE2vSfRQQUB6thpcwNYBJVjS1d0EuDQqUjvMBcE9UrzLJJrFbPRmG54oqL7JoBGcExTpPdTxMdBmE8wHsX8OM6tanQ",
};

export const FORMATIONS: Formation[] = [
  {
    id: "mmi",
    code: "MMI",
    nom: "Métiers du Multimédia et de l'Internet",
    departement: "Département Teco (Techniques Commerciales)",
    cycles: ["DUT", "BTS", "LP"],
    presentation:
      "Formation polyvalente alliant design graphique, développement web, audiovisuel et stratégie de communication digitale.",
    competences: [
      "Infographie & UI/UX Design",
      "Développement Web Front & Back",
      "Community Management & Montage vidéo",
    ],
    debouches: ["Infographiste", "Développeur Web", "Community Manager", "Chef de projet digital"],
    materiel: "Ordinateur portable (Core i5 / Ryzen 5 minimum, 8 à 16 Go RAM, SSD 512 Go).",
    logiciels: ["Figma", "Adobe Photoshop / Illustrator", "VS Code", "Premiere Pro"],
  },
  {
    id: "glt",
    code: "GLT",
    nom: "Génie Logistique et Transport",
    departement: "Département GLT",
    cycles: ["DUT", "BTS", "LP"],
    presentation:
      "Maîtrise de la chaîne logistique, du transport multimodal, du transit portuaire et de la gestion des stocks au Port Autonome de Douala.",
    competences: [
      "Gestion des approvisionnements",
      "Transit & Douanes CEMAC",
      "Exploitation transport & entrepôts",
    ],
    debouches: ["Responsable logistique", "Agent de transit", "Gestionnaire de flotte", "Chef d'entrepôt"],
    materiel: "Ordinateur portable standard (Core i3/i5, 8 Go RAM) pour la gestion ERP.",
    logiciels: ["Excel avancé", "Odoo / SAP Logistique", "MS Project"],
  },
  {
    id: "gi",
    code: "GI",
    nom: "Génie Informatique",
    departement: "Département GI (Génie Informatique)",
    cycles: ["DUT", "BTS", "LP"],
    presentation:
      "Conception de systèmes logiciels, bases de données, réseaux informatiques et cybersécurité appliquée aux entreprises.",
    competences: [
      "Programmation orientée objet",
      "Administration systèmes & réseaux",
      "Sécurité des infrastructures",
    ],
    debouches: ["Développeur Full-Stack", "Administrateur systèmes & réseaux", "Analyste cybersécurité"],
    materiel: "Ordinateur portable (Core i5/i7, 16 Go RAM recommandés, SSD 512 Go).",
    logiciels: ["VS Code", "Docker", "PostgreSQL", "Linux / Cisco Packet Tracer"],
  },
  {
    id: "teco",
    code: "Teco",
    nom: "Techniques Commerciales",
    departement: "Département Teco",
    cycles: ["DUT", "BTS"],
    presentation:
      "Formation aux techniques de vente, négociation B2B, marketing opérationnel et relation client.",
    competences: ["Négociation commerciale", "Études de marché", "Gestion de portefeuille client"],
    debouches: ["Chargé de clientèle", "Responsable commercial", "Chef de produit junior"],
    materiel: "Ordinateur portable bureautique (8 Go RAM).",
    logiciels: ["Suite Office", "HubSpot CRM", "Canva"],
  },
  {
    id: "geii",
    code: "GEII",
    nom: "Génie Électrique et Informatique Industrielle",
    departement: "Département GEII",
    cycles: ["DUT", "BTS", "LP"],
    presentation: "Électrotechnique, automatismes industriels, énergies renouvelables et systèmes embarqués.",
    competences: [
      "Câblage & maintenance industrielle",
      "Programmation d'automates (API)",
      "Électronique de puissance",
    ],
    debouches: ["Automaticien", "Technicien énergie & maintenance", "Intégrateur systèmes embarqués"],
    materiel: "Ordinateur portable (Core i5, 8 Go RAM) + multimètre personnel recommandé.",
    logiciels: ["MATLAB", "TIA Portal", "Proteus"],
  },
  {
    id: "gcf",
    code: "GCF",
    nom: "Gestion Comptable et Financière",
    departement: "Département GCF",
    cycles: ["DUT", "BTS", "LP"],
    presentation: "Comptabilité OHADA, fiscalité camerounaise, contrôle de gestion et audit financier.",
    competences: ["Comptabilité générale OHADA", "Fiscalité & paie", "Analyse financière"],
    debouches: ["Comptable", "Contrôleur de gestion junior", "Assistant auditeur"],
    materiel: "Ordinateur portable bureautique avec pavé numérique recommandé.",
    logiciels: ["Sage Saari Comptabilité", "Excel avancé"],
  },
];

export const DRESS_CODE = [
  {
    dayIndex: 1,
    jour: "Lundi",
    titre: "Tenue de rigueur",
    desc: "Veste obligatoire pour accéder à l'enceinte de l'établissement.",
    short: "Lundi : Tenue de rigueur — Veste obligatoire.",
  },
  {
    dayIndex: 2,
    jour: "Mardi",
    titre: "Tenue responsable",
    desc: "Chemise habillée et pantalon classique (« pantalon monsieur »).",
    short: "Mardi : Tenue responsable — Chemise habillée et pantalon classique.",
  },
  {
    dayIndex: 3,
    jour: "Mercredi",
    titre: "Tenue traditionnelle",
    desc: "Port de la tenue traditionnelle valorisant l'identité culturelle.",
    short: "Mercredi : Tenue traditionnelle — Valorisation culturelle.",
  },
  {
    dayIndex: 4,
    jour: "Jeudi",
    titre: "Tenue d'appartenance",
    desc: "Polo officiel du département de rattachement de l'étudiant.",
    short: "Jeudi : Tenue d'appartenance — Polo officiel du département Teco.",
  },
  {
    dayIndex: 5,
    jour: "Vendredi",
    titre: "Tenue de ville responsable",
    desc: "T-shirt blanc et pantalon jean sobre.",
    short: "Vendredi : Tenue de ville responsable — T-shirt blanc et jean sobre.",
  },
];

export const CONCOURS_CHECKLIST = [
  { id: "photos", label: "4 photos d'identité récentes au format 4x4" },
  { id: "medical", label: "Certificat médical réglementaire" },
  { id: "bac", label: "Copie certifiée conforme du baccalauréat (ou attestation de réussite)" },
  { id: "naissance", label: "Copie certifiée conforme de l'acte de naissance" },
  { id: "bicec", label: "Reçu officiel de paiement des frais de concours (BICEC)" },
  { id: "fiches", label: "Fiches officielles de candidature complétées" },
];

export const DEFAULT_QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    q: "Quel est le rôle principal d'un framework en développement web ?",
    opts: [
      "Gérer uniquement la base de données",
      "Faciliter le développement et la maintenance",
      "Remplacer le navigateur web",
      "Optimiser uniquement le référencement",
    ],
    correct: 1,
    exp: "Un framework fournit une architecture structurée et des composants réutilisables qui accélèrent le développement et facilitent la maintenance.",
  },
  {
    q: "Dans une architecture MVC, que représente la couche Modèle (Model) ?",
    opts: [
      "L'interface graphique affichée à l'utilisateur",
      "La gestion des données et de la logique métier",
      "Le routage des URL HTTP",
      "La feuille de style CSS",
    ],
    correct: 1,
    exp: "Le Modèle gère les données, les règles métier et les interactions avec la base de données.",
  },
  {
    q: "Quelle méthode HTTP est recommandée pour créer une nouvelle ressource sur une API REST ?",
    opts: ["GET", "POST", "DELETE", "HEAD"],
    correct: 1,
    exp: "POST est utilisé pour soumettre et créer une nouvelle ressource côté serveur.",
  },
  {
    q: "Quel attribut HTML améliore l'accessibilité d'un bouton contenant uniquement une icône ?",
    opts: ["aria-label", "data-style", "placeholder", "tabindex='-1'"],
    correct: 0,
    exp: "aria-label fournit un nom accessible aux lecteurs d'écran lorsqu'aucun texte visible n'est présent.",
  },
  {
    q: "Quel protocole sécurise les échanges HTTP entre le navigateur et le serveur ?",
    opts: ["FTP", "TLS / HTTPS", "SMTP", "Telnet"],
    correct: 1,
    exp: "HTTPS s'appuie sur TLS pour chiffrer les données et authentifier le serveur.",
  },
  {
    q: "À quoi sert l'en-tête Content-Type: application/json dans une requête API ?",
    opts: [
      "À compresser les images PNG",
      "À indiquer au serveur que le corps est encodé en JSON",
      "À fermer la session utilisateur",
      "À désactiver le cache navigateur",
    ],
    correct: 1,
    exp: "Content-Type informe le destinataire du format exact du payload transmis.",
  },
  {
    q: "Quel code de statut HTTP indique qu'une ressource a bien été créée ?",
    opts: ["200 OK", "201 Created", "404 Not Found", "502 Bad Gateway"],
    correct: 1,
    exp: "201 Created confirme la création effective d'une nouvelle ressource côté serveur.",
  },
  {
    q: "En CSS Grid, quelle propriété définit l'espacement entre les lignes et les colonnes ?",
    opts: ["border-spacing", "gap", "z-index", "flex-grow"],
    correct: 1,
    exp: "La propriété gap gère uniformément les gouttières entre cellules d'une grille ou d'un conteneur flex.",
  },
  {
    q: "Pourquoi utiliser des requêtes SQL paramétrées côté backend ?",
    opts: [
      "Pour colorer les logs du terminal",
      "Pour prévenir les injections SQL",
      "Pour augmenter la taille des tables",
      "Pour contourner l'authentification",
    ],
    correct: 1,
    exp: "Les requêtes paramétrées séparent les instructions SQL des données utilisateur, neutralisant l'injection SQL.",
  },
  {
    q: "Quel rôle joue le Contrôleur dans le patron MVC ?",
    opts: [
      "Il stocke les fichiers CSS sur disque",
      "Il reçoit les requêtes, coordonne le Modèle et renvoie la Vue",
      "Il remplace le système d'exploitation",
      "Il compile le code C++",
    ],
    correct: 1,
    exp: "Le Contrôleur orchestre les entrées utilisateur, interroge le Modèle et sélectionne la Vue adaptée.",
  },
];

export const INITIAL_QUIZ_HISTORY: QuizHistoryEntry[] = [
  { matiere: "Infographie • Ch. 2", score: "16/20", date: "Hier" },
  { matiere: "Dév. Web • Ch. 1", score: "15/20", date: "03 Déc." },
];

export const INITIAL_SHARED_COURSES: SharedCourse[] = [
  {
    id: "c1",
    titre: "Dév. Web — Ch. 3 Architecture MVC & API REST",
    auteur: "Tchamba N. (MMI 2)",
    date: "Aujourd'hui",
    verifie: true,
    signale: false,
    sourceText:
      "Le modèle MVC sépare la logique métier (Modèle), la présentation (Vue) et l'orchestration des requêtes (Contrôleur). Une API REST utilise GET pour lire, POST pour créer (201 Created) et des requêtes paramétrées pour éviter les injections SQL.",
    questions: DEFAULT_QUIZ_QUESTIONS,
  },
  {
    id: "c2",
    titre: "Infographie — Ch. 4 Colorimétrie CMJN & Print",
    auteur: "Aïcha B. (MMI 2)",
    date: "Hier",
    verifie: false,
    signale: false,
    sourceText:
      "La synthèse soustractive CMJN (Cyan, Magenta, Jaune, Noir) est dédiée à l'impression offset et numérique, contrairement à la synthèse additive RVB utilisée sur les écrans lumineux. Une résolution minimale de 300 DPI avec 3 mm de fond perdu est requise avant export PDF/X.",
  },
];

export const DEPARTMENTS: Department[] = [
  { code: "Teco", nom: "Techniques Commerciales", membres: "2 400", filieres: ["MMI 1", "MMI 2", "MMI 3", "Teco 1", "Teco 2", "CNV 2"] },
  { code: "GLT", nom: "Génie Logistique & Transport", membres: "2 100", filieres: ["GLT 1", "GLT 2", "GLT 3"] },
  { code: "GI", nom: "Génie Informatique", membres: "1 950", filieres: ["Génie Logiciel 1", "Génie Logiciel 2", "Réseaux & Télécoms 2"] },
  { code: "GEII", nom: "Génie Électrique & Info. Ind.", membres: "1 620", filieres: ["GEII 1", "GEII 2", "GEII 3"] },
  { code: "GM", nom: "Génie Mécanique", membres: "1 400", filieres: ["GM 1", "GM 2"] },
  { code: "GMP", nom: "Génie Mécanique & Productique", membres: "1 180", filieres: ["GMP 1", "GMP 2"] },
  { code: "GTE", nom: "Génie Thermique & Énergie", membres: "980", filieres: ["GTE 1", "GTE 2"] },
  { code: "GC", nom: "Génie Civil", membres: "1 750", filieres: ["GC 1", "GC 2", "GC 3"] },
  { code: "GIM", nom: "Génie Industriel & Maintenance", membres: "1 100", filieres: ["GIM 1", "GIM 2"] },
  { code: "GAPO", nom: "Gestion Appliquée aux PME/PMI", membres: "1 250", filieres: ["GAPO 1", "GAPO 2"] },
  { code: "GCF", nom: "Gestion Comptable & Financière", membres: "1 890", filieres: ["GCF 1", "GCF 2", "GCF 3"] },
  { code: "GRH", nom: "Gestion des Ressources Humaines", membres: "1 310", filieres: ["GRH 1", "GRH 2"] },
  { code: "OGA", nom: "Organisation & Gestion Admin.", membres: "940", filieres: ["OGA 1", "OGA 2"] },
];

export const DIRECTORY_STUDENTS = [
  { id: "s1", nom: "Tchamba Ngassa", role: "Dév. Web & UI" },
  { id: "s2", nom: "Aïcha Bello", role: "Infographie & Design" },
  { id: "s3", nom: "Kevin Fotso", role: "Communication Digitale" },
  { id: "s4", nom: "Nadine Kamga", role: "Gestion de projet" },
];

export const INITIAL_TEAMS: StudentTeam[] = [
  {
    id: "team-1",
    nom: "Team ORIA Tech",
    depts: "Teco (MMI) • GI",
    membres: "Tchamba (Dev), Aïcha (Design), Kevin (Com), Nadine (Gestion)",
    projet: "ORIA AI Assistant & Portail Campus",
    preuve: "https://github.com/iut-douala/oria-tech",
    verifie: true,
  },
  {
    id: "team-2",
    nom: "LogiPort Douala",
    depts: "GLT • GCF",
    membres: "Samuel (Logistique), Mireille (Finance), Boris (Data)",
    projet: "Simulateur de dédouanement CEMAC",
    preuve: "https://logiport-iut.cm/demo",
    verifie: true,
  },
];

export const CHAT_ROOMS_LVL1: ChatRoom[] = [
  { id: "comm_teco", name: "Communauté Département Teco", meta: "2 400 membres • MMI, Teco, CNV", unread: 3 },
  { id: "comm_glt", name: "Communauté Département GLT", meta: "2 100 membres • Niveaux 1 à 3", unread: 1 },
  { id: "comm_gi", name: "Communauté Département GI", meta: "1 950 membres • Génie Logiciel & Réseaux", unread: 0 },
];

export const CHAT_ROOMS_LVL2: ChatRoom[] = [
  { id: "mmi2", name: "MMI Niveau 2", meta: "Département Teco • 142 membres", unread: 4 },
  { id: "mmi1", name: "MMI Niveau 1", meta: "Département Teco • 168 membres", unread: 0 },
  { id: "glt2", name: "GLT Niveau 2", meta: "Département GLT • 190 membres", unread: 2 },
  { id: "teco2", name: "Teco Niveau 2", meta: "Département Teco • 155 membres", unread: 0 },
];

export const INITIAL_MESSAGES: Record<string, ChatMessage[]> = {
  comm_teco: [
    {
      sender: "Admin Teco",
      text: "Rappel : jeudi est la journée polo officiel du département Teco.",
      time: "08:30",
      me: false,
    },
  ],
  mmi2: [
    {
      sender: "Délégué MMI 2",
      text: "Le support PDF du chapitre 3 de Dév. Web est disponible et vérifié dans Quiz IA.",
      time: "10:15",
      me: false,
    },
    {
      sender: "Aïcha B.",
      text: "Merci ! J'ai aussi partagé les consignes du CC d'Infographie.",
      time: "10:18",
      me: false,
    },
  ],
};

export const INITIAL_REELS: ReelItem[] = [
  {
    id: "r1",
    img: ORIA_IMAGES.reelExamTips,
    tag: "MMI • Révisions",
    title: "Les astuces pour réussir vos examens à l'IUT",
    author: "@aicha_mmi2 • Département Teco",
    likes: 2410,
    date: "Aujourd'hui • 14:20",
    durationSec: 45,
    summary:
      "Méthode des fiches synthétiques en 3 étapes, gestion du temps en CC et entraînement ciblé sur les annales vérifiées.",
  },
  {
    id: "r2",
    img: ORIA_IMAGES.reelCampusCoding,
    tag: "GI • Projet Tech",
    title: "Démo : Déployer une API étudiante en 5 minutes",
    author: "@tchamba_dev • Département GI",
    likes: 1850,
    date: "Aujourd'hui • 11:05",
    durationSec: 60,
    summary:
      "Architecture Express + TypeScript, validation des requêtes et bonnes pratiques pour votre portfolio d'équipe.",
  },
];

export const INITIAL_QUITUS: QuitusItem[] = [
  { id: "q1", titre: "Tranche 1 — Pension scolaire UBA", montant: 75000, selected: true, statut: "En attente" },
  { id: "q2", titre: "Frais médicaux & assurance campus", montant: 25000, selected: true, statut: "En attente" },
];

export const INITIAL_TRANSACTIONS: TransactionRecord[] = [
  {
    ref: "REF-ORIA-2026-8841",
    montant: 100000,
    method: "Orange Money",
    statut: "Confirmé",
    student: "Tchamba Ngassa (MMI 2)",
    date: "Aujourd'hui • 09:42",
    detail: "Les fonds ont été acheminés avec succès vers le compte UBA officiel et le reçu PDF est disponible.",
  },
  {
    ref: "TX-CEMAC-9921",
    montant: 75000,
    method: "MTN Mobile Money",
    statut: "Cantonné",
    student: "Tchamba Ngassa (MMI 2)",
    date: "Hier • 17:18",
    detail: "Interruption réseau détectée lors du routage. Fonds isolés sur compte de cantonnement UBA sans frais retenus.",
  },
];

export function formatFCFA(amount: number): string {
  return amount.toString().replace(/\B(?=(\d{3})+(?!\d))/g, " ") + " FCFA";
}
