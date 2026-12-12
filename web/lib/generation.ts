import { demanderClaude } from "./claude";
import { geminiDisponible, jugerGemini, modeleJuge } from "./gemini";
import { GRILLE, controler } from "./grille";
import { creerReference, illustrerLettre } from "./images";
import { lire, modifier } from "./store";
import { NB_LETTRES, type Appel, type ContenuLettre, type Histoire, type Relecture, type Univers, type Version } from "./types";
import { promptLettre, schemaLettre, systemeLettre } from "@/prompts/lettre";
import { promptRelecture, schemaRelecture, systemeRelecture } from "@/prompts/relecture";
import { promptUnivers, schemaUnivers, systemeUnivers } from "@/prompts/univers";

const g = globalThis as unknown as { travaux?: Map<string, Promise<void>> };
const travaux = (g.travaux ??= new Map());
export const enCours = (id: string) => travaux.has(id);

const message = (e: unknown) => (e instanceof Error ? e.message : String(e));
const etape = (id: string, t: string) => modifier(id, (h) => { h.etape = t; });

/** Une seule génération à la fois par clé. */
function lancer(cle: string, f: () => Promise<void>) {
  if (travaux.has(cle)) return false;
  travaux.set(cle, f().catch((e) => console.error(`[${cle}]`, e)).finally(() => travaux.delete(cle)));
  return true;
}

/* ---------- Univers ---------- */

export function lancerUnivers(id: string) {
  return lancer(id, async () => {
    const h = modifier(id, (x) => { x.statut = "univers_en_cours"; x.etape = "Claude imagine l'univers et ses personnages"; x.erreur = undefined; });
    try {
      const precedent = h.univers ? `${h.univers.titre} : ${h.univers.resume}` : undefined;
      const r = await demanderClaude<Univers>({ etape: "univers", systeme: systemeUnivers, prompt: promptUnivers(h.reponses, h.commentaireUnivers, precedent), schema: schemaUnivers });
      // Le code, pas le modèle, décide qui sont les enfants.
      for (const p of r.data.personnages) {
        const e = h.reponses.enfants.find((x) => {
          const n = x.prenom.trim().toLowerCase(), m = p.nom.toLowerCase();
          return m === n || m.startsWith(n + " ");
        });
        p.est_enfant = !!e;
        if (e) p.nom = e.prenom.trim();
      }
      const absents = h.reponses.enfants.filter((e) => !r.data.personnages.some((p) => p.nom === e.prenom.trim()));
      if (absents.length) throw new Error(`L'univers proposé a oublié : ${absents.map((e) => e.prenom).join(", ")}. Relance la génération.`);
      modifier(id, (x) => {
        x.univers = r.data; x.versionUnivers++; x.statut = "univers_a_valider"; x.etape = "";
        x.appels.push(r.appel); x.imageReference = undefined; x.avertissementImage = undefined;
      });
      lancer(`${id}:reference`, () => genererReference(id));
    } catch (e) {
      modifier(id, (x) => { x.statut = "erreur"; x.phaseEnErreur = "univers"; x.erreur = message(e); x.etape = ""; });
    }
  });
}

async function genererReference(id: string) {
  const h = lire(id)!;
  if (!geminiDisponible()) {
    modifier(id, (x) => { x.avertissementImage = "Ajoute une clé Gemini dans web/.env.local pour voir les héros dessinés."; });
    return;
  }
  try {
    const { nom, appel } = await creerReference(h);
    modifier(id, (x) => {
      x.appels.push(appel);
      if (x.versionUnivers === h.versionUnivers) { x.imageReference = nom; x.avertissementImage = undefined; }
    });
  } catch (e) {
    modifier(id, (x) => { x.avertissementImage = `Image des héros non générée : ${message(e).slice(0, 200)}`; });
  }
}

/* ---------- Relecture ---------- */

type Jugement = { notes: Record<string, { note: number; commentaire: string }>; remarques: string[]; veto: string };

export async function relire(h: Histoire, numero: number, c: ContenuLettre): Promise<{ relecture: Relecture; appel: Appel }> {
  const mesures = controler(h, c);
  const demande = { etape: "relecture", systeme: systemeRelecture, prompt: promptRelecture(h, numero, c, mesures.remarques), schema: schemaRelecture };
  let r: { data: Jugement; appel: Appel } | undefined;
  let juge = "";
  if (geminiDisponible()) {
    try { r = await jugerGemini<Jugement>(demande); juge = `Gemini (${modeleJuge()})`; }
    catch (e) { console.error("Relecture Gemini impossible, Claude prend le relais :", message(e)); }
  }
  if (!r) { r = await demanderClaude<Jugement>(demande); juge = `Claude (${r.appel.modele}), sans Gemini`; }

  const data = r.data;
  const notes = GRILLE.map((k) => {
    const n = data.notes[k.id];
    let note = Math.min(10, Math.max(0, Number(n?.note) || 0));
    // Un défaut mesuré plafonne la note de niveau, même si le juge est indulgent.
    if (k.id === "niveau" && mesures.remarques.length) note = Math.min(note, mesures.remarques.length > 1 ? 4 : 6);
    return { id: k.id, label: k.label, max: k.max, points: Math.round((note / 10) * k.max * 10) / 10, commentaire: n?.commentaire ?? "" };
  });
  return {
    relecture: {
      juge, notes, score: Math.round(notes.reduce((s, n) => s + n.points, 0)),
      remarques: [...mesures.remarques, ...data.remarques], veto: data.veto?.trim() || null,
    },
    appel: r.appel,
  };
}

/* ---------- Lettre ---------- */

const entier = (v: string | undefined, defaut: number, min: number, max: number) => {
  const n = Number.parseInt(v ?? "", 10);
  return Number.isFinite(n) ? Math.min(max, Math.max(min, n)) : defaut;
};
export const reglages = () => ({ seuil: entier(process.env.SCORE_MINIMUM, 80, 0, 100), max: entier(process.env.VERSIONS_MAXIMUM, 3, 1, 6) });

const rang = (v: Version) => (v.relecture.veto ? -1000 : 0) + v.relecture.score;
const meilleureDe = (vs: Version[]) => vs.reduce((a, b) => (rang(b) > rang(a) ? b : a));

const echecLettre = (id: string, e: unknown) =>
  modifier(id, (x) => { x.statut = "erreur"; x.phaseEnErreur = "lettre"; x.erreur = message(e); x.etape = ""; });

/** Écrit, fait relire, corrige. `consigne` : remarque d'un adulte qui relance une lettre « À relire ». */
export function lancerLettre(id: string, consigne?: string) {
  return lancer(id, async () => {
    const h = modifier(id, (x) => { x.statut = "lettre_en_cours"; x.erreur = undefined; x.etape = "Claude prépare la lettre"; });
    const numero = h.lettres.length + 1;
    const { seuil, max } = reglages();
    try {
      const versions: Version[] = h.brouillon?.numero === numero ? h.brouillon.versions : [];
      let base = versions.length ? meilleureDe(versions) : undefined;
      // Reprise après une erreur d'image : le texte déjà accepté n'est pas réécrit.
      if (base && !consigne && !base.relecture.veto && base.relecture.score >= seuil) return await finaliser(id, base.numero);
      for (let i = 1; i <= max; i++) {
        etape(id, `${base ? "Claude corrige la lettre" : "Claude écrit la lettre"} (version ${versions.length + 1})`);
        const ecrit = await demanderClaude<ContenuLettre>({
          etape: base ? "correction" : "écriture", systeme: systemeLettre, schema: schemaLettre(h, numero),
          prompt: promptLettre(h, numero, base && {
            contenu: base.contenu, score: base.relecture.score, consigne: i === 1 ? consigne : undefined,
            remarques: [...(base.relecture.veto ? [`BLOQUANT : ${base.relecture.veto}`] : []), ...base.relecture.remarques],
          }),
        });
        etape(id, `${geminiDisponible() ? "Gemini" : "Claude"} relit et note la version ${versions.length + 1}`);
        const { relecture, appel } = await relire(h, numero, ecrit.data);
        versions.push({ numero: versions.length + 1, contenu: ecrit.data, relecture, appels: [ecrit.appel, appel] });
        base = meilleureDe(versions);
        const meilleure = base.numero;
        modifier(id, (x) => { x.brouillon = { numero, versions, meilleure }; });
        if (!base.relecture.veto && base.relecture.score >= seuil) return await finaliser(id, meilleure);
      }
      modifier(id, (x) => { x.statut = "lettre_a_relire"; x.etape = ""; });
    } catch (e) { echecLettre(id, e); }
  });
}

/** Un adulte accepte la meilleure version malgré un score insuffisant. Impossible en cas de veto. */
export function accepterBrouillon(id: string) {
  const b = lire(id)?.brouillon;
  const v = b?.versions.find((x) => x.numero === b.meilleure);
  if (!v || v.relecture.veto) return false;
  return lancer(id, async () => {
    modifier(id, (x) => { x.statut = "lettre_en_cours"; });
    try { await finaliser(id, v.numero); } catch (e) { echecLettre(id, e); }
  });
}

async function finaliser(id: string, numeroVersion: number) {
  if (geminiDisponible()) {
    etape(id, "Gemini dessine les illustrations");
    await travaux.get(`${id}:reference`);
    if (!lire(id)!.imageReference) await genererReference(id);
  }
  const h = lire(id)!;
  const b = h.brouillon!;
  const v = b.versions.find((x) => x.numero === numeroVersion)!;
  const img = await illustrerLettre(h, b.numero, v.contenu, `v${numeroVersion}`);
  modifier(id, (x) => {
    x.lettres.push({
      numero: b.numero, contenu: v.contenu, images: img.images,
      versions: b.versions, versionRetenue: v.numero, avertissements: img.avertissements,
      appels: [...b.versions.flatMap((y) => y.appels), ...img.appels], creeLe: new Date().toISOString(),
    });
    // L'univers de base ne change jamais : on ajoute seulement.
    x.ajouts.push(...v.contenu.ajouts.map((a) => ({ ...a, lettre: b.numero })));
    x.brouillon = undefined; x.etape = "";
    x.statut = b.numero >= NB_LETTRES ? "terminee" : "attente_reponse";
  });
}

/** Après un redémarrage du serveur, une génération interrompue devient une erreur relançable. */
export function reparer(h: Histoire): Histoire {
  const actif = h.statut === "univers_en_cours" || h.statut === "lettre_en_cours";
  if (!actif || enCours(h.id)) return h;
  return modifier(h.id, (x) => {
    x.phaseEnErreur = x.statut === "univers_en_cours" ? "univers" : "lettre";
    x.statut = "erreur"; x.etape = ""; x.erreur = "La génération a été interrompue. Aucune réponse n'est perdue.";
  });
}
