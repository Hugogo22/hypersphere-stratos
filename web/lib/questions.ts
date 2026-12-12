import type { Reponses } from "./types";

/** Textes du questionnaire parent. À modifier ici quand les questions définitives seront prêtes. */
export const QUESTIONS = {
  heros: { titre: "Qui est le héros ?", aide: "Pour la démo, utilise un enfant fictif." },
  prenom: "Son prénom",
  age: "Son âge",
  niveau: { titre: "Comment lit-il aujourd'hui ?", aide: "Les lettres s'adaptent : longueur, mots, part lue par l'enfant." },
  univers: { titre: "Dans quel univers vit l'histoire ?", aide: "Choisis une piste ou décris la tienne." },
  enfants: { titre: "Quels enfants sont dans l'histoire ?", aide: "Frères, sœurs, copains : chacun aura ses répliques à lire." },
  apparence: "À quoi ressemble cet enfant ?",
  caractere: "Son caractère",
  peurs: { titre: "Quelles peurs faut-il éviter ?", aide: "Elles n'apparaîtront jamais, même par allusion." },
};

export const PISTES_UNIVERS = ["Médiéval", "Espace", "Ninja", "Aventure", "Fonds marins", "Vie quotidienne"];
export const MAX_ENFANTS = 4;

/** Fiche fictive du brief (Nina). */
export const EXEMPLE: Reponses = {
  age: 9,
  niveau: "textes_courts",
  univers: "Aventure : une île pleine de passages secrets",
  peurs: "Les araignées, se retrouver seule dans le noir",
  enfants: [
    { prenom: "Nina", apparence: "Cheveux roux mi-longs, bandana bleu, sac à dos trop grand", caractere: "Téméraire, bavarde, collectionne les cailloux" },
    { prenom: "Malo", apparence: "Petit frère de 6 ans, cheveux roux en bataille, bottes jaunes", caractere: "Prudent, pose mille questions, a toujours faim" },
  ],
};
