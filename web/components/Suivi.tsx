"use client";
import { useCallback, useEffect, useState } from "react";
import { NB_LETTRES, type Appel, type Histoire, type Lettre, type Univers, type Version } from "@/lib/types";
import { Questionnaire } from "./Questionnaire";

/* eslint-disable @next/next/no-img-element */
const img = (h: Histoire, n: string) => `/api/histoires/${h.id}/images/${n}`;
const duree = (a: Appel[]) => { const s = Math.round(a.reduce((t, x) => t + x.dureeMs, 0) / 1000); return s < 60 ? `${s} s` : `${Math.floor(s / 60)} min ${String(s % 60).padStart(2, "0")} s`; };
const cout = (a: Appel[]) => `${a.reduce((t, x) => t + x.coutUsd, 0).toFixed(2).replace(".", ",")} $`;

type Agir = (action: string, corps?: object) => Promise<string | null>;

export function Suivi({ initiale, seuil }: { initiale: Histoire; seuil: number }) {
  const [h, setH] = useState(initiale);
  const [erreur, setErreur] = useState("");
  const [occupe, setOccupe] = useState(false);
  const [edition, setEdition] = useState(false);

  const charger = useCallback(async () => {
    const r = await fetch(`/api/histoires/${initiale.id}`, { cache: "no-store" }).catch(() => null);
    if (r?.ok) setH(await r.json());
  }, [initiale.id]);

  const actif = h.statut === "univers_en_cours" || h.statut === "lettre_en_cours";
  const imageAttendue = h.statut === "univers_a_valider" && !h.imageReference && !h.avertissementImage;
  useEffect(() => {
    if (!actif && !imageAttendue) return;
    const t = setInterval(charger, 1500);
    return () => clearInterval(t);
  }, [actif, imageAttendue, charger]);

  const agir: Agir = async (action, corps = {}) => {
    setOccupe(true); setErreur("");
    try {
      const r = await fetch(`/api/histoires/${h.id}/${action}`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(corps) });
      const e = r.ok ? null : ((await r.json()).erreur as string);
      if (e) setErreur(e); else await charger();
      return e;
    } catch {
      const e = "Le serveur ne répond pas. Vérifie que l'app est lancée, puis réessaie.";
      setErreur(e);
      return e;
    } finally { setOccupe(false); }
  };

  const suite = h.lettres.length > 0 || h.statut.startsWith("lettre") || (h.statut === "erreur" && h.phaseEnErreur === "lettre");

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-4xl font-extrabold">{h.univers && h.statut !== "univers_en_cours" ? h.univers.titre : `L'histoire de ${h.reponses.enfants[0].prenom}`}</h1>
        <p className="mt-1 text-doux">{h.reponses.enfants.map((e) => e.prenom).join(", ")} · {h.reponses.age} ans · {h.reponses.univers}</p>
      </div>

      {suite && <Progression h={h} />}
      {erreur && <p role="alert" className="font-bold text-rouge">{erreur}</p>}

      {actif && (
        <section className="feuille" aria-live="polite">
          <p className="attente mb-2 font-titre text-4xl font-extrabold text-rouge" aria-hidden><span>.</span><span>.</span><span>.</span></p>
          <p className="font-titre text-2xl font-bold">{h.etape || "Préparation"}</p>
          <p className="text-doux">Cela peut prendre quelques minutes. Tu peux quitter cette page et revenir.</p>
          {h.brouillon && <ul className="mt-4">{h.brouillon.versions.map((v) => <li key={v.numero}>Version {v.numero} : <strong>{v.relecture.veto ? "bloquée" : `${v.relecture.score} / 100`}</strong></li>)}</ul>}
        </section>
      )}

      {h.statut === "erreur" && (
        <section className="feuille">
          <h2 className="mb-2 text-2xl font-bold">La génération s&apos;est arrêtée</h2>
          <p className="mb-5">{h.erreur}</p>
          <button className="btn" disabled={occupe} onClick={() => agir("reessayer")}>Réessayer</button>
        </section>
      )}

      {h.statut === "univers_a_valider" && h.univers && (edition
        ? <Questionnaire initial={h.reponses} bouton="Créer un nouvel univers" onAnnuler={() => setEdition(false)} onEnvoi={async (r) => { const e = await agir("regenerer", { reponses: r }); if (!e) setEdition(false); return e; }} />
        : <Apercu h={h} u={h.univers} occupe={occupe} agir={agir} modifier={() => setEdition(true)} />)}

      {h.statut === "lettre_a_relire" && h.brouillon && <ARelire h={h} seuil={seuil} occupe={occupe} agir={agir} />}
      {h.statut === "attente_reponse" && <Question key={h.lettres.length} lettre={h.lettres.at(-1)!} occupe={occupe} agir={agir} />}
      {h.statut === "terminee" && <section className="feuille"><h2 className="text-2xl font-bold">La saison est terminée</h2><p>Les {NB_LETTRES} lettres sont prêtes à relire quand vous voulez.</p></section>}

      {h.lettres.length > 0 && (
        <section>
          <h2 className="mb-4 text-3xl font-bold">Les lettres</h2>
          <ol className="space-y-5">{[...h.lettres].reverse().map((l) => <CarteLettre key={l.numero} h={h} l={l} seuil={seuil} />)}</ol>
        </section>
      )}

      {suite && h.univers && (
        <section className="feuille">
          <h2 className="mb-1 text-2xl font-bold">L&apos;univers</h2>
          <p className="mb-4">{h.univers.monde}</p>
          <h3 className="text-xl font-bold">Ajouté au fil des lettres</h3>
          {h.ajouts.length ? <ul className="mt-2 space-y-2">{h.ajouts.map((a, i) => <li key={i}><strong>{a.nom}</strong> <span className="text-doux">({a.type}, lettre {a.lettre})</span> : {a.description}</li>)}</ul> : <p className="text-doux">Rien pour l&apos;instant.</p>}
        </section>
      )}
    </div>
  );
}

function Progression({ h }: { h: Histoire }) {
  return (
    <ol className="flex flex-wrap gap-2" aria-label={`${h.lettres.length} lettres sur ${NB_LETTRES}`}>
      {Array.from({ length: NB_LETTRES }, (_, i) => {
        const faite = i < h.lettres.length, courante = i === h.lettres.length && h.statut !== "terminee";
        return <li key={i} className={`grid h-12 w-14 place-items-center rounded-md border-2 font-titre text-lg font-bold tabular-nums ${faite ? "border-encre bg-encre text-white" : courante ? "border-rouge bg-white text-rouge" : "border-dashed border-ligne text-doux"}`}>{i + 1}</li>;
      })}
    </ol>
  );
}

function Apercu({ h, u, occupe, agir, modifier }: { h: Histoire; u: Univers; occupe: boolean; agir: Agir; modifier: () => void }) {
  const [c, setC] = useState("");
  return (
    <section className="feuille space-y-7">
      {h.imageReference ? <img src={img(h, h.imageReference)} alt={`Les héros : ${h.reponses.enfants.map((e) => e.prenom).join(", ")}`} className="w-full rounded-lg" />
        : <div className="rounded-lg border-2 border-dashed border-ligne p-6 text-center text-doux">{h.avertissementImage ?? "Le portrait des héros se dessine."}</div>}
      <p className="max-w-[65ch] text-lg">{u.resume}</p>
      <div><h2 className="mb-1 text-2xl font-bold">Le monde</h2><p className="max-w-[65ch]">{u.monde}</p></div>
      <div className="grid gap-7 md:grid-cols-2">
        <div><h2 className="mb-2 text-2xl font-bold">Les personnages</h2><ul className="space-y-3">{u.personnages.map((p) => <li key={p.nom}><strong>{p.nom}</strong>, {p.role}. {p.caractere}</li>)}</ul></div>
        <div><h2 className="mb-2 text-2xl font-bold">Les règles du monde</h2><ul className="list-disc space-y-2 pl-5">{u.regles.map((r) => <li key={r}>{r}</li>)}</ul></div>
      </div>
      <details>
        <summary className="cursor-pointer font-bold">Voir toute la trame (révèle la fin)</summary>
        <div className="mt-3 max-w-[65ch] space-y-3"><p><strong>Quête :</strong> {u.quete}</p><p><strong>Secret :</strong> {u.secret}</p><p><strong>Fin :</strong> {u.fin}</p><ol className="list-decimal space-y-1 pl-6">{u.jalons.map((j, i) => <li key={i}>{j}</li>)}</ol></div>
      </details>
      <div className="space-y-4 border-t border-ligne pt-6">
        <button className="btn" disabled={occupe} onClick={() => agir("valider")}>On commence !</button>
        <label className="block max-w-xl">Pas tout à fait ça ? Dis ce que tu aimerais changer.<input className="champ mt-1" maxLength={500} value={c} onChange={(e) => setC(e.target.value)} placeholder="Facultatif : plus drôle, moins de magie" /></label>
        <div className="flex flex-wrap gap-3">
          <button className="btn-2" disabled={occupe} onClick={() => agir("regenerer", { commentaire: c })}>Proposer autre chose</button>
          <button className="btn-2" disabled={occupe} onClick={modifier}>Modifier mes réponses</button>
        </div>
      </div>
    </section>
  );
}

function Question({ lettre, occupe, agir }: { lettre: Lettre; occupe: boolean; agir: Agir }) {
  const [r, setR] = useState("");
  return (
    <form className="feuille border-2! border-encre!" onSubmit={(e) => { e.preventDefault(); agir("reponse", { reponse: r }); }}>
      <p className="text-doux">La question de la lettre {lettre.numero}</p>
      <h2 className="mb-5 max-w-[40ch] text-3xl font-bold">{lettre.contenu.question?.texte}</h2>
      <label>La réponse de l&apos;enfant, avec ses mots<textarea required rows={3} maxLength={600} className="champ mt-1 text-lg" value={r} onChange={(e) => setR(e.target.value)} /></label>
      <button className="btn mt-4" disabled={occupe || !r.trim()}>Enregistrer et commander la lettre suivante</button>
    </form>
  );
}

function ARelire({ h, seuil, occupe, agir }: { h: Histoire; seuil: number; occupe: boolean; agir: Agir }) {
  const [c, setC] = useState("");
  const b = h.brouillon!;
  const v = b.versions.find((x) => x.numero === b.meilleure)!;
  return (
    <section className="feuille space-y-5">
      <div>
        <h2 className="text-2xl font-bold">La lettre {b.numero} attend ta relecture</h2>
        <p>{v.relecture.veto ? <>Elle est bloquée : {v.relecture.veto}</> : <>La meilleure version obtient {v.relecture.score} / 100. Il en faut {seuil} pour partir sans relecture.</>}</p>
      </div>
      <Texte v={v} />
      <label className="block">Ce qu&apos;il faut corriger<input className="champ mt-1" maxLength={500} value={c} onChange={(e) => setC(e.target.value)} placeholder="Facultatif" /></label>
      <div className="flex flex-wrap gap-3">
        {!v.relecture.veto && <button className="btn" disabled={occupe} onClick={() => agir("accepter")}>Accepter cette lettre</button>}
        <button className="btn-2" disabled={occupe} onClick={() => agir("corriger", { commentaire: c })}>Relancer une correction</button>
      </div>
      <Coulisses versions={b.versions} retenue={b.meilleure} seuil={seuil} appels={b.versions.flatMap((x) => x.appels)} />
    </section>
  );
}

function Texte({ v }: { v: Version }) {
  return (
    <div className="max-w-[65ch] space-y-3 rounded-lg bg-ciel p-5">
      <h3 className="text-xl font-bold">{v.contenu.titre}</h3>
      {v.contenu.blocs.map((b, i) => b.type === "replique" ? <p key={i} className="font-bold text-rouge-fonce">{b.personnage} : {b.texte}</p> : <p key={i}>{b.texte}</p>)}
      {v.contenu.question && <p className="border-t border-ligne pt-3 font-bold">{v.contenu.question.texte}</p>}
    </div>
  );
}

function CarteLettre({ h, l, seuil }: { h: Histoire; l: Lettre; seuil: number }) {
  const v = l.versions.find((x) => x.numero === l.versionRetenue)!;
  return (
    <li className="feuille">
      <div className="grid gap-6 sm:grid-cols-[12rem_1fr]">
        {l.images[0] ? <img src={img(h, l.images[0])} alt="" className="w-full rounded-lg" /> : <div className="grid aspect-[3/2] place-items-center rounded-lg bg-ciel font-titre text-4xl font-extrabold">{l.numero}</div>}
        <div>
          <p className="text-doux">Lettre {l.numero}</p>
          <h3 className="text-2xl font-bold">{l.contenu.titre}</h3>
          <p className="mb-3">{l.contenu.accroche}</p>
          <p className="mb-4">À fabriquer : <strong>{l.contenu.activite.titre}</strong></p>
          <a className="btn-2" href={`/api/histoires/${h.id}/lettres/${l.numero}`} target="_blank" rel="noreferrer">Ouvrir la lettre (PDF)</a>
          {l.reponse && <p className="mt-4"><span className="text-doux">{l.contenu.question?.texte}</span><br /><strong>« {l.reponse} »</strong></p>}
          {l.avertissements.length > 0 && <ul className="mt-3 text-doux">{l.avertissements.map((a, i) => <li key={i}>{a}</li>)}</ul>}
        </div>
      </div>
      <details className="mt-5"><summary className="cursor-pointer font-bold">Lire le texte</summary><div className="mt-3"><Texte v={v} /></div></details>
      <Coulisses versions={l.versions} retenue={l.versionRetenue} seuil={seuil} appels={l.appels} />
    </li>
  );
}

function Coulisses({ versions, retenue, seuil, appels }: { versions: Version[]; retenue: number; seuil: number; appels: Appel[] }) {
  return (
    <details className="mt-3">
      <summary className="cursor-pointer font-bold">Coulisses : {versions.map((v) => v.relecture.veto ? "bloquée" : v.relecture.score).join(" → ")} / 100</summary>
      <p className="my-3 text-doux">{appels.length} appels d&apos;IA, {duree(appels)} de calcul cumulé, {cout(appels)} environ (tarif public). Score minimum : {seuil}.</p>
      <div className="space-y-5">
        {versions.map((v) => (
          <div key={v.numero} className="rounded-lg border border-ligne p-4">
            <p className="mb-2"><strong>Version {v.numero} : {v.relecture.score} / 100</strong>{v.numero === retenue && <span className="font-bold text-menthe"> · retenue</span>}<br /><span className="text-doux">Jugée par {v.relecture.juge}, {duree(v.appels)}, {cout(v.appels)}</span></p>
            {v.relecture.veto && <p className="mb-2 font-bold text-rouge">Bloquée : {v.relecture.veto}</p>}
            <dl className="space-y-2">{v.relecture.notes.map((n) => (
              <div key={n.id}><dt className="flex justify-between gap-4 font-bold"><span>{n.label}</span><span className="shrink-0 tabular-nums">{String(n.points).replace(".", ",")} / {n.max}</span></dt><dd className="text-doux">{n.commentaire}</dd></div>
            ))}</dl>
            {v.relecture.remarques.length > 0 && <><p className="mt-3 font-bold">Remarques du relecteur</p><ul className="list-disc pl-5">{v.relecture.remarques.map((r, i) => <li key={i}>{r}</li>)}</ul></>}
          </div>
        ))}
      </div>
    </details>
  );
}
