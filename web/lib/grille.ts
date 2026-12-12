import { NIVEAUX } from "./niveaux";
import type { ContenuLettre, Histoire } from "./types";

export const GRILLE = [
  { id: "envie", label: "Envie de lire la suite", max: 25, aide: "Un enfant qui n'aime pas lire réclamerait-il la suite ? Action immédiate, humour, surprise, suspense final." },
  { id: "reponse", label: "La réponse de l'enfant change l'histoire", max: 15, aide: "Présente dès le premier tiers, fidèle à ce qu'il a dit, avec de vraies conséquences. Pour la lettre 1 : fidélité aux souhaits du parent et aux fiches des enfants." },
  { id: "coherence", label: "Cohérence avec l'univers et les lettres passées", max: 15, aide: "Aucune contradiction avec la bible, les ajouts, les résumés ; chacun garde son caractère et sa façon de parler." },
  { id: "niveau", label: "Simple à comprendre", max: 25, aide: "L'enfant comprend tout à la première écoute, récit compris : mots de tous les jours, phrases courtes à une seule idée, on sait toujours qui parle et ce qui se passe. Cite tout mot ou phrase trop compliqué et propose plus simple." },
  { id: "age", label: "Adapté à l'âge", max: 10, aide: "Contenu, émotions et références adaptés à l'âge indiqué." },
  { id: "lien", label: "Question et château liés à l'histoire", max: 10, aide: "La question est ouverte, précise et découle de la scène finale. Le château en papier a un rôle dans l'histoire." },
] as const;

const mots = (t: string) => t.split(/[\s'’]+/).filter((m) => /[\p{L}\d]/u.test(m)).length;
const phrases = (t: string) => t.split(/[.!?…]+/).map((p) => p.trim()).filter((p) => /\p{L}/u.test(p));

/** Contrôles mesurés par le code, pas estimés par un modèle. */
export function controler(h: Histoire, c: ContenuLettre) {
  const n = NIVEAUX[h.reponses.niveau];
  const enfants = h.univers!.personnages.filter((p) => p.est_enfant).map((p) => p.nom);
  const total = c.blocs.reduce((s, b) => s + mots(b.texte), 0);
  const repliques = c.blocs.filter((b) => b.type === "replique");
  const part = repliques.reduce((s, b) => s + mots(b.texte), 0) / Math.max(1, total);
  const remarques: string[] = [];

  if (total < n.mots[0] * 0.9) remarques.push(`La lettre compte ${total} mots : il en faut au moins ${n.mots[0]}.`);
  if (total > n.mots[1] * 1.1) remarques.push(`La lettre compte ${total} mots : il en faut au plus ${n.mots[1]}.`);
  if (part < n.partEnfant[0]) remarques.push(`L'enfant ne lit que ${Math.round(part * 100)} % des mots : vise au moins ${Math.round(n.partEnfant[0] * 100)} %.`);
  if (part > n.partEnfant[1]) remarques.push(`L'enfant lit ${Math.round(part * 100)} % des mots : vise au plus ${Math.round(n.partEnfant[1] * 100)} %.`);
  const longues = repliques.flatMap((b) => phrases(b.texte)).filter((p) => mots(p) > n.phraseEnfant + 1);
  if (longues.length) remarques.push(`Répliques trop longues pour ce niveau (${n.phraseEnfant} mots maximum par phrase) : ${longues.slice(0, 3).map((p) => `« ${p} »`).join(", ")}.`);
  const lourdes = c.blocs.filter((b) => b.type === "recit").flatMap((b) => phrases(b.texte)).filter((p) => mots(p) > n.phraseParent + 3);
  if (lourdes.length) remarques.push(`Phrases du récit trop longues (${n.phraseParent} mots maximum) : ${lourdes.slice(0, 3).map((p) => `« ${p} »`).join(", ")}. Coupe-les en deux.`);
  const intrus = [...new Set(repliques.map((b) => b.personnage).filter((p) => !enfants.includes(p)))];
  if (intrus.length) remarques.push("Chaque réplique doit être attribuée à un enfant de l'histoire ; les autres paroles vont dans le récit.");
  const muets = enfants.filter((e) => !repliques.some((b) => b.personnage === e));
  if (muets.length) remarques.push(`Sans réplique dans cette lettre : ${muets.join(", ")}.`);

  return { remarques, total, part };
}
