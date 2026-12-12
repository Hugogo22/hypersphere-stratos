import { NIVEAUX } from "./niveaux";
import { MAX_ENFANTS } from "./questions";
import type { NiveauId, Reponses } from "./types";

const t = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");

export function validerReponses(b: unknown): { reponses: Reponses } | { erreur: string } {
  const o = (b ?? {}) as Record<string, unknown>;
  const age = Number(o.age);
  if (!Number.isInteger(age) || age < 5 || age > 13) return { erreur: "L'âge doit être compris entre 5 et 13 ans." };
  if (typeof o.niveau !== "string" || !Object.hasOwn(NIVEAUX, o.niveau)) return { erreur: "Choisis un niveau de lecture." };
  const univers = t(o.univers, 300);
  if (!univers) return { erreur: "Décris l'univers souhaité." };
  const enfants = (Array.isArray(o.enfants) ? o.enfants : []).slice(0, MAX_ENFANTS).map((e) => ({
    prenom: t(e?.prenom, 30), apparence: t(e?.apparence, 300), caractere: t(e?.caractere, 300),
  }));
  if (!enfants.length || enfants.some((e) => !e.prenom)) return { erreur: "Chaque enfant a besoin d'un prénom." };
  if (new Set(enfants.map((e) => e.prenom.toLowerCase())).size !== enfants.length) return { erreur: "Deux enfants ont le même prénom : ajoute un surnom." };
  return { reponses: { age, niveau: o.niveau as NiveauId, univers, peurs: t(o.peurs, 300), enfants } };
}
