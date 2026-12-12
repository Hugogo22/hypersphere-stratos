import fs from "node:fs";
import path from "node:path";
import { RACINE_APP } from "./racine";
import type { Histoire } from "./types";

const RACINE = path.join(RACINE_APP, "data");
const ID = /^[a-z0-9-]{4,60}$/;

export function dossier(id: string) {
  if (!ID.test(id)) throw new Error("Identifiant invalide");
  return path.join(RACINE, id);
}

export function lire(id: string): Histoire | null {
  if (!ID.test(id)) return null;
  const f = path.join(dossier(id), "histoire.json");
  return fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, "utf8")) : null;
}

export function ecrire(h: Histoire) {
  const d = dossier(h.id);
  fs.mkdirSync(d, { recursive: true });
  const tmp = path.join(d, "histoire.tmp");
  fs.writeFileSync(tmp, JSON.stringify(h, null, 2), "utf8");
  fs.renameSync(tmp, path.join(d, "histoire.json"));
}

/** Lecture-modification-écriture synchrone : deux générations ne s'écrasent pas. */
export function modifier(id: string, f: (h: Histoire) => void): Histoire {
  const h = lire(id);
  if (!h) throw new Error("Histoire introuvable");
  f(h);
  ecrire(h);
  return h;
}

export function lister(): Histoire[] {
  if (!fs.existsSync(RACINE)) return [];
  return fs.readdirSync(RACINE)
    .map((id) => { try { return lire(id); } catch { return null; } })
    .filter((h): h is Histoire => !!h)
    .sort((a, b) => b.creeLe.localeCompare(a.creeLe));
}

export function ecrireImage(id: string, nom: string, data: Buffer) {
  fs.mkdirSync(dossier(id), { recursive: true });
  fs.writeFileSync(path.join(dossier(id), nom), data);
}

export function lireImage(id: string, nom?: string): Buffer | null {
  if (!nom || !/^[a-z0-9-]+\.(png|jpg)$/.test(nom)) return null;
  const f = path.join(dossier(id), nom);
  return fs.existsSync(f) ? fs.readFileSync(f) : null;
}
