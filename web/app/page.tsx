import Link from "next/link";
import { reparer } from "@/lib/generation";
import { lister } from "@/lib/store";
import { NB_LETTRES, type Statut } from "@/lib/types";

export const dynamic = "force-dynamic";

const ATTENTE: Record<Statut, string> = {
  univers_en_cours: "L'univers se prépare",
  univers_a_valider: "Un univers à découvrir",
  lettre_en_cours: "Une lettre s'écrit",
  lettre_a_relire: "Une lettre à relire",
  attente_reponse: "Une question attend sa réponse",
  terminee: "Saison terminée",
  erreur: "Génération à relancer",
};

export default function Accueil() {
  const histoires = lister().map(reparer);
  return (
    <>
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <h1 className="text-4xl font-extrabold">Mes histoires</h1>
        {histoires.length > 0 && <Link href="/nouvelle" className="btn">Nouvelle histoire</Link>}
      </div>
      {histoires.length === 0 ? (
        <div className="feuille max-w-2xl">
          <h2 className="mb-2 text-2xl font-bold">Aucune histoire pour l&apos;instant</h2>
          <p className="mb-6">Réponds à quelques questions sur ton enfant. Tu recevras un univers à sa mesure, puis une première lettre à imprimer.</p>
          <Link href="/nouvelle" className="btn">Créer la première histoire</Link>
        </div>
      ) : (
        <ul className="grid gap-5 sm:grid-cols-2">
          {histoires.map((h) => {
            const image = h.lettres.at(-1)?.images.find(Boolean) ?? h.imageReference;
            return (
              <li key={h.id}>
                <Link href={`/histoires/${h.id}`} className="block h-full overflow-hidden rounded-xl border border-ligne bg-white hover:border-encre">
                  {image && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={`/api/histoires/${h.id}/images/${image}`} alt="" className="aspect-[16/9] w-full object-cover" />
                  )}
                  <div className="p-5">
                    <h2 className="text-2xl font-bold">{h.univers?.titre ?? `L'histoire de ${h.reponses.enfants[0].prenom}`}</h2>
                    <p className="text-doux">{h.reponses.enfants.map((e) => e.prenom).join(", ")} · {h.reponses.univers}</p>
                    <p className="mt-4 flex flex-wrap justify-between gap-2">
                      <strong>{ATTENTE[h.statut]}</strong>
                      <span className="tabular-nums">{h.lettres.length} / {NB_LETTRES} lettres</span>
                    </p>
                  </div>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}
