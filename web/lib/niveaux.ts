import type { NiveauId } from "./types";

export type Niveau = {
  label: string; consigne: string;
  mots: [number, number];      // longueur totale de la lettre
  phraseEnfant: number;        // mots maximum par phrase lue par l'enfant
  phraseParent: number;        // mots maximum par phrase lue par le parent
  partEnfant: [number, number];// part des mots lus par l'enfant
  police: number;              // taille de police des répliques dans le PDF
};

export const NIVEAUX: Record<NiveauId, Niveau> = {
  syllabes: {
    label: "Déchiffre des mots simples, syllabe par syllabe",
    consigne: "L'enfant lit des répliques minuscules : mots de 1 ou 2 syllabes, sons simples, pas de lettres muettes difficiles.",
    mots: [130, 230], phraseEnfant: 5, phraseParent: 9, partEnfant: [0.08, 0.25], police: 18,
  },
  phrases_courtes: {
    label: "Lit des phrases courtes, lentement",
    consigne: "L'enfant lit des phrases très courtes, au présent, avec des mots courants.",
    mots: [170, 290], phraseEnfant: 7, phraseParent: 10, partEnfant: [0.12, 0.35], police: 17,
  },
  courant_decourage: {
    label: "Lit couramment, mais se décourage vite",
    consigne: "L'enfant sait lire mais abandonne : répliques courtes, drôles, qui font avancer l'action. Jamais plus de deux phrases d'affilée.",
    mots: [200, 330], phraseEnfant: 8, phraseParent: 11, partEnfant: [0.18, 0.45], police: 16,
  },
  textes_courts: {
    label: "Lit seul des textes courts, bute sur les mots longs",
    consigne: "L'enfant lit des répliques de une à trois phrases. Éviter les mots de plus de trois syllabes dans ses répliques.",
    mots: [250, 400], phraseEnfant: 9, phraseParent: 12, partEnfant: [0.2, 0.5], police: 15,
  },
  plaisir: {
    label: "Lit seul avec plaisir",
    consigne: "L'enfant lit de vraies répliques, avec parfois un mot nouveau expliqué par le contexte.",
    mots: [350, 550], phraseEnfant: 12, phraseParent: 15, partEnfant: [0.25, 0.6], police: 14,
  },
};
