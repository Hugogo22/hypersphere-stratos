"use client";
import { useState } from "react";
import { NIVEAUX } from "@/lib/niveaux";
import { EXEMPLE, MAX_ENFANTS, PISTES_UNIVERS, QUESTIONS as Q } from "@/lib/questions";
import type { Enfant, NiveauId, Reponses } from "@/lib/types";

const vide = (): Enfant => ({ prenom: "", apparence: "", caractere: "" });

export function Questionnaire({ initial, bouton, onEnvoi, onAnnuler }: {
  initial?: Reponses; bouton: string; onEnvoi: (r: Reponses) => Promise<string | null>; onAnnuler?: () => void;
}) {
  const [age, setAge] = useState(initial ? String(initial.age) : "");
  const [niveau, setNiveau] = useState<NiveauId | "">(initial?.niveau ?? "");
  const [univers, setUnivers] = useState(initial?.univers ?? "");
  const [peurs, setPeurs] = useState(initial?.peurs ?? "");
  const [enfants, setEnfants] = useState<Enfant[]>(initial?.enfants ?? [vide()]);
  const [erreur, setErreur] = useState("");
  const [envoi, setEnvoi] = useState(false);

  const changer = (i: number, k: keyof Enfant, v: string) => setEnfants((l) => l.map((e, j) => (j === i ? { ...e, [k]: v } : e)));
  const nombre = (n: number) => setEnfants((l) => Array.from({ length: n }, (_, i) => l[i] ?? vide()));
  const exemple = () => { setAge(String(EXEMPLE.age)); setNiveau(EXEMPLE.niveau); setUnivers(EXEMPLE.univers); setPeurs(EXEMPLE.peurs); setEnfants(EXEMPLE.enfants); };

  async function envoyer(ev: React.FormEvent) {
    ev.preventDefault();
    if (!niveau) return setErreur("Choisis un niveau de lecture.");
    setEnvoi(true); setErreur("");
    const e = await onEnvoi({ age: Number(age), niveau, univers, peurs, enfants }).catch(() => "Le serveur ne répond pas. Vérifie que l'app est lancée, puis réessaie.");
    if (e) { setErreur(e); setEnvoi(false); }
  }

  return (
    <form onSubmit={envoyer} className="feuille max-w-3xl space-y-10">
      <section>
        <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
          <div><h2 className="text-2xl font-bold">{Q.heros.titre}</h2><p className="text-doux">{Q.heros.aide}</p></div>
          <button type="button" className="lien" onClick={exemple}>Remplir avec un exemple</button>
        </div>
        <div className="grid gap-4 sm:grid-cols-[1fr_8rem]">
          <label>{Q.prenom}<input className="champ mt-1" required maxLength={30} value={enfants[0].prenom} onChange={(e) => changer(0, "prenom", e.target.value)} /></label>
          <label>{Q.age}<input className="champ mt-1" required type="number" min={5} max={13} value={age} onChange={(e) => setAge(e.target.value)} /></label>
        </div>
      </section>

      <fieldset>
        <legend className="font-titre text-2xl font-bold">{Q.niveau.titre}</legend>
        <p className="mb-3 text-doux">{Q.niveau.aide}</p>
        <div className="space-y-2">
          {(Object.keys(NIVEAUX) as NiveauId[]).map((id) => (
            <label key={id} className="flex cursor-pointer items-center gap-3 rounded-lg border border-ligne px-4 py-3 has-checked:border-encre has-checked:bg-ciel">
              <input type="radio" name="niveau" required checked={niveau === id} onChange={() => setNiveau(id)} className="size-5 accent-encre" />{NIVEAUX[id].label}
            </label>
          ))}
        </div>
      </fieldset>

      <section>
        <h2 className="text-2xl font-bold">{Q.univers.titre}</h2>
        <p className="mb-3 text-doux" id="aide-univers">{Q.univers.aide}</p>
        <div className="mb-3 flex flex-wrap gap-2">
          {PISTES_UNIVERS.map((p) => (
            <button type="button" key={p} aria-pressed={univers === p} onClick={() => setUnivers(p)} className="cursor-pointer rounded-lg border border-ligne px-3 py-2 hover:bg-ciel aria-pressed:border-encre aria-pressed:bg-ciel aria-pressed:font-bold">{p}</button>
          ))}
        </div>
        <input className="champ" required maxLength={300} aria-label={Q.univers.titre} aria-describedby="aide-univers" placeholder="Par exemple : une école cachée dans un volcan éteint" value={univers} onChange={(e) => setUnivers(e.target.value)} />
      </section>

      <section>
        <h2 className="text-2xl font-bold">{Q.enfants.titre}</h2>
        <p className="mb-3 text-doux">{Q.enfants.aide}</p>
        <label className="mb-4 flex items-center gap-3">Nombre d&apos;enfants
          <select className="champ w-auto!" value={enfants.length} onChange={(e) => nombre(Number(e.target.value))}>
            {Array.from({ length: MAX_ENFANTS }, (_, i) => <option key={i} value={i + 1}>{i + 1}</option>)}
          </select>
        </label>
        <div className="space-y-5">
          {enfants.map((e, i) => (
            <fieldset key={i} className="rounded-lg border border-ligne p-4">
              <legend className="px-2 font-bold">{i === 0 ? `${e.prenom || "Le héros"} (héros)` : e.prenom || `Enfant ${i + 1}`}</legend>
              <div className="grid gap-4 sm:grid-cols-2">
                {i > 0 && <label className="sm:col-span-2">Prénom<input className="champ mt-1" required maxLength={30} value={e.prenom} onChange={(x) => changer(i, "prenom", x.target.value)} /></label>}
                <label>{Q.apparence}<textarea className="champ mt-1" rows={2} maxLength={300} placeholder="Cheveux, lunettes, vêtement préféré" value={e.apparence} onChange={(x) => changer(i, "apparence", x.target.value)} /></label>
                <label>{Q.caractere}<textarea className="champ mt-1" rows={2} maxLength={300} placeholder="Curieux, déteste perdre, adore les animaux" value={e.caractere} onChange={(x) => changer(i, "caractere", x.target.value)} /></label>
              </div>
            </fieldset>
          ))}
        </div>
      </section>

      <section>
        <label><span className="font-titre text-2xl font-bold">{Q.peurs.titre}</span>
          <span className="mb-3 block text-doux">{Q.peurs.aide}</span>
          <input className="champ" maxLength={300} placeholder="Par exemple : les chiens, le noir, l'orage" value={peurs} onChange={(e) => setPeurs(e.target.value)} />
        </label>
      </section>

      {erreur && <p role="alert" className="font-bold text-rouge">{erreur}</p>}
      <div className="flex flex-wrap gap-3">
        <button className="btn" disabled={envoi}>{bouton}</button>
        {onAnnuler && <button type="button" className="btn-2" onClick={onAnnuler}>Annuler</button>}
      </div>
    </form>
  );
}
