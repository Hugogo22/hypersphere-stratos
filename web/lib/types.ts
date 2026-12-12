export const NB_LETTRES = 12;

export const THEMES = {
  costume: "ce que porte un personnage : tenue, déguisement, accessoire",
  univers: "à quoi ressemble un lieu, ce qui s'y trouve, comment il fonctionne",
  amis: "qui les héros rencontrent : nom, allure, caractère d'un nouvel ami",
  objet: "un objet trouvé, fabriqué ou reçu, et à quoi il sert",
  action: "ce que les héros font pour s'en sortir",
  pouvoir: "une capacité ou un pouvoir qu'un héros découvre",
} as const;
export type Theme = keyof typeof THEMES;

export type Enfant = { prenom: string; apparence: string; caractere: string };
export type NiveauId = "syllabes" | "phrases_courtes" | "courant_decourage" | "textes_courts" | "plaisir";
export type Reponses = {
  age: number;
  niveau: NiveauId;
  univers: string;
  peurs: string;
  enfants: Enfant[];
};

export type Personnage = {
  nom: string; role: string; est_enfant: boolean; caractere: string;
  facon_de_parler: string; apparence: string; description_visuelle_en: string;
};
export type Univers = {
  titre: string; resume: string; monde: string; regles: string[];
  lieux: { nom: string; description: string }[];
  personnages: Personnage[];
  style_graphique_en: string;
  quete: string; secret: string; fin: string; jalons: string[];
};

export type Bloc = { type: "recit" | "replique"; personnage: string; texte: string };
/** Pour la démo, un seul modèle : un château en papier. Claude écrit seulement le lien avec l'histoire. */
export type Activite = { titre: string; lien_histoire: string };
export type Ajout = { type: "lieu" | "personnage" | "objet" | "regle" | "pouvoir" | "costume"; nom: string; description: string };
export type ContenuLettre = {
  titre: string; accroche: string; blocs: Bloc[];
  illustrations: { apres_bloc: number; scene_en: string }[];
  activite: Activite;
  question?: { theme: Theme; texte: string };
  resume: string; ajouts: Ajout[];
  tenues: { personnage: string; description_en: string }[];
};

export type Appel = { etape: string; modele: string; dureeMs: number; coutUsd: number };
export type Relecture = {
  juge: string; score: number;
  notes: { id: string; label: string; points: number; max: number; commentaire: string }[];
  remarques: string[]; veto: string | null;
};
export type Version = { numero: number; contenu: ContenuLettre; relecture: Relecture; appels: Appel[] };

export type Lettre = {
  numero: number; contenu: ContenuLettre; images: string[];
  versions: Version[]; versionRetenue: number; appels: Appel[]; avertissements: string[];
  creeLe: string; reponse?: string;
};

export type Statut =
  | "univers_en_cours" | "univers_a_valider" | "lettre_en_cours"
  | "lettre_a_relire" | "attente_reponse" | "terminee" | "erreur";

export type Histoire = {
  id: string; creeLe: string; reponses: Reponses; statut: Statut; etape: string;
  erreur?: string; phaseEnErreur?: "univers" | "lettre";
  univers?: Univers; versionUnivers: number; commentaireUnivers?: string;
  imageReference?: string; avertissementImage?: string;
  ajouts: (Ajout & { lettre: number })[];
  lettres: Lettre[];
  brouillon?: { numero: number; versions: Version[]; meilleure: number };
  appels: Appel[];
};
