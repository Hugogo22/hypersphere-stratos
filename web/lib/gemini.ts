import { GoogleGenAI } from "@google/genai";
import type { Appel } from "./types";

export const geminiDisponible = () => !!process.env.GEMINI_API_KEY?.trim();
const client = () => new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY!.trim(), httpOptions: { timeout: 120_000 } });
export const modeleJuge = () => process.env.GEMINI_JUDGE_MODEL || "gemini-3.8-flash";
const modeleImage = () => process.env.GEMINI_IMAGE_MODEL || "gemini-nano-banana-3";

// Tarifs lus sur la page de prix Google le 12/12/2026, pour une estimation seulement.
const PRIX_JUGE = { entree: 0.75 / 1e6, sortie: 3.75 / 1e6 };
const PRIX_IMAGE = 0.034;

const mime = (b: Buffer) => (b[0] === 0xff ? "image/jpeg" : "image/png");

export async function jugerGemini<T>(o: { etape: string; systeme: string; prompt: string; schema: object; images?: Buffer[] }): Promise<{ data: T; appel: Appel }> {
  const debut = Date.now();
  const r = await client().models.generateContent({
    model: modeleJuge(),
    contents: [{
      role: "user",
      parts: [...(o.images ?? []).map((b) => ({ inlineData: { mimeType: mime(b), data: b.toString("base64") } })), { text: o.prompt }],
    }],
    config: { systemInstruction: o.systeme, responseMimeType: "application/json", responseJsonSchema: o.schema },
  });
  if (!r.text) throw new Error("Gemini n'a renvoyé aucun texte.");
  const u = r.usageMetadata;
  return {
    data: JSON.parse(r.text) as T,
    appel: {
      etape: o.etape, modele: modeleJuge(), dureeMs: Date.now() - debut,
      coutUsd: (u?.promptTokenCount ?? 0) * PRIX_JUGE.entree + ((u?.candidatesTokenCount ?? 0) + (u?.thoughtsTokenCount ?? 0)) * PRIX_JUGE.sortie,
    },
  };
}

export async function dessinerGemini(o: { etape: string; prompt: string; ratio: "1:1" | "3:2" | "16:9"; reference?: Buffer }): Promise<{ image: Buffer; appel: Appel }> {
  const debut = Date.now();
  const r = await client().interactions.create({
    model: modeleImage(),
    input: [
      { type: "text", text: o.prompt },
      ...(o.reference ? [{ type: "image" as const, mime_type: mime(o.reference) as "image/png", data: o.reference.toString("base64") }] : []),
    ],
    response_format: { type: "image", aspect_ratio: o.ratio },
  });
  const data = r.output_image?.data;
  if (!data) throw new Error("Gemini n'a renvoyé aucune image.");
  return { image: Buffer.from(data, "base64"), appel: { etape: o.etape, modele: modeleImage(), dureeMs: Date.now() - debut, coutUsd: PRIX_IMAGE } };
}
