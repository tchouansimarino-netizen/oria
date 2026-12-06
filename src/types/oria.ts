export type RouteId =
  | "portail"
  | "dashboard"
  | "quiz"
  | "quiz-ia"
  | "annuaire"
  | "messagerie"
  | "reels"
  | "pack-examens"
  | "paiement"
  | "incidents";

export type UserRole =
  | "Futur bachelier"
  | "Parent"
  | "Étudiant"
  | "Délégué de classe"
  | "Administrateur";

export interface Formation {
  id: string;
  code: string;
  nom: string;
  departement: string;
  cycles: ("DUT" | "BTS" | "LP")[];
  presentation: string;
  competences: string[];
  debouches: string[];
  materiel: string;
  logiciels: string[];
}

export interface QuizQuestion {
  q: string;
  opts: string[];
  correct: number;
  exp: string;
}

export interface QuizHistoryEntry {
  matiere: string;
  score: string;
  date: string;
}

export interface SharedCourse {
  id: string;
  titre: string;
  auteur: string;
  date: string;
  verifie: boolean;
  signale: boolean;
  sourceText?: string;
  questions?: QuizQuestion[];
}

export interface Department {
  code: string;
  nom: string;
  membres: string;
  filieres: string[];
}

export interface StudentTeam {
  id: string;
  nom: string;
  depts: string;
  membres: string;
  projet: string;
  preuve: string;
  verifie: boolean;
}

export interface ChatRoom {
  id: string;
  name: string;
  meta: string;
  unread: number;
}

export interface ChatMessage {
  sender: string;
  text: string;
  time: string;
  me: boolean;
}

export interface ReelItem {
  id: string;
  img: string;
  tag: string;
  title: string;
  author: string;
  likes: number;
  date: string;
  durationSec: number;
  summary: string;
}

export interface QuitusItem {
  id: string;
  titre: string;
  montant: number;
  selected: boolean;
  statut: string;
}

export interface TransactionRecord {
  ref: string;
  montant: number;
  method: string;
  statut: "Confirmé" | "Cantonné";
  student: string;
  date: string;
  detail: string;
}
