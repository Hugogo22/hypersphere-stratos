import { dessinerGemini, geminiDisponible, jugerGemini } from "./gemini";
import { ecrireImage, lireImage } from "./store";
import type { Appel, ContenuLettre, Histoire } from "./types";

const SANS_TEXTE = "No text, no letters, no numbers, no watermark, no frame. Child-friendly, warm, for a printed letter to a 6-12 year old.";
const ext = (b: Buffer) => (b[0] === 0xff ? "jpg" : "png");
const enfants = (h: Histoire) => h.univers!.personnages.filter((p) => p.est_enfant);

/** Les prénoms ne partent pas vers le service d'images. */
const anonyme = (h: Histoire, t: string) =>
  enfants(h).reduce((s, p, i) => s.replace(new RegExp(`(?<!\\p{L})${p.nom.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(?!\\p{L})`, "giu"), `child ${i + 1}`), t);

export async function creerReference(h: Histoire): Promise<{ nom: string; appel: Appel }> {
  const { image, appel } = await dessinerGemini({
    etape: "image de référence", ratio: "16:9",
    prompt: anonyme(h, `Character reference sheet for an illustrated children's serial. Full body, standing side by side, front view, plain light background, each clearly separated:
${enfants(h).map((p, i) => `Child ${i + 1}: ${p.description_visuelle_en}`).join("\n")}
Exactly ${enfants(h).length} character(s), no one else. Art style: ${h.univers!.style_graphique_en}. ${SANS_TEXTE}`),
  });
  const nom = `reference-${h.versionUnivers}.${ext(image)}`;
  ecrireImage(h.id, nom, image);
  return { nom, appel };
}

function promptScene(h: Histoire, scene: string, c: ContenuLettre, remarque?: string) {
  const tenue = (nom: string) => c.tenues.find((t) => t.personnage === nom)?.description_en;
  return anonyme(h, `Illustrate this scene from a children's serial: ${scene}
The attached image is the character reference sheet. Any of these children who appear must keep exactly the same face, hair, proportions and art style:
${enfants(h).map((p, i) => `Child ${i + 1}: ${p.description_visuelle_en}${tenue(p.nom) ? ` CURRENT OUTFIT CHANGE: ${tenue(p.nom)}` : ""}`).join("\n")}
Draw a real scene with a background, not a character sheet. Art style: ${h.univers!.style_graphique_en}. ${SANS_TEXTE}${remarque ? `\nFix this problem from the previous attempt: ${remarque}` : ""}`);
}

export async function illustrerLettre(h: Histoire, numero: number, c: ContenuLettre, suffixe: string) {
  const appels: Appel[] = [], avertissements: string[] = [];
  const images: string[] = ["", ""];
  if (!geminiDisponible()) {
    avertissements.push("Pas de clé Gemini : les images sont remplacées par un cadre à dessiner.");
    return { images, appels, avertissements };
  }
  const reference = lireImage(h.id, h.imageReference) ?? undefined;
  const enregistrer = (nom: string, b: Buffer) => {
    const n = `lettre-${numero}-${suffixe}-${nom}.${ext(b)}`;
    ecrireImage(h.id, n, b);
    return n;
  };

  const scenes = c.illustrations.map(async (ill, i) => {
    const r = await dessinerGemini({ etape: `illustration ${i + 1}`, ratio: "3:2", reference, prompt: promptScene(h, ill.scene_en, c) });
    appels.push(r.appel);
    images[i] = enregistrer(`scene-${i + 1}`, r.image);
    if (!reference) return;
    const v = await jugerGemini<{ note: number; remarque_en: string }>({
      etape: `contrôle image ${i + 1}`, images: [reference, r.image],
      systeme: "You check visual consistency in a children's serial. Be strict but ignore changes of pose, angle, lighting and any announced outfit change.",
      prompt: `Image 1 is the character reference. Image 2 illustrates: ${anonyme(h, ill.scene_en)}. Announced outfit changes: ${anonyme(h, c.tenues.map((t) => `${t.personnage}: ${t.description_en}`).join("; ")) || "none"}. Rate from 0 to 10 whether the same children are recognisable, in the same art style, with no text in the image. Say what to fix.`,
      schema: { type: "object", required: ["note", "remarque_en"], properties: { note: { type: "number" }, remarque_en: { type: "string" } } },
    });
    appels.push(v.appel);
    if (v.data.note < 7) {
      const r2 = await dessinerGemini({ etape: `illustration ${i + 1}, reprise`, ratio: "3:2", reference, prompt: promptScene(h, ill.scene_en, c, v.data.remarque_en) });
      appels.push(r2.appel);
      images[i] = enregistrer(`scene-${i + 1}b`, r2.image);
      avertissements.push(`Illustration ${i + 1} refaite une fois (ressemblance notée ${v.data.note}/10).`);
    }
  });

  for (const r of await Promise.allSettled(scenes)) {
    if (r.status === "rejected") avertissements.push(`Étape d'image non terminée : ${String((r.reason as Error)?.message ?? r.reason).slice(0, 160)}`);
  }
  return { images, appels, avertissements };
}
