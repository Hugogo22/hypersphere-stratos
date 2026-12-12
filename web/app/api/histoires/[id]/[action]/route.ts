import { accepterBrouillon, enCours, lancerLettre, lancerUnivers } from "@/lib/generation";
import { lire, modifier } from "@/lib/store";
import { validerReponses } from "@/lib/validation";

const refus = (erreur: string, status = 409) => Response.json({ erreur }, { status });

export async function POST(req: Request, { params }: { params: Promise<{ id: string; action: string }> }) {
  const { id, action } = await params;
  const h = lire(id);
  if (!h) return refus("Histoire introuvable.", 404);
  if (enCours(id)) return refus("Une génération est déjà en cours.");
  const corps = (await req.json().catch(() => ({}))) as Record<string, unknown>;
  const commentaire = typeof corps.commentaire === "string" ? corps.commentaire.trim().slice(0, 500) : "";
  const avantLettres = h.lettres.length === 0 && (h.statut === "univers_a_valider" || (h.statut === "erreur" && h.phaseEnErreur === "univers"));

  switch (action) {
    case "regenerer": {
      if (!avantLettres) return refus("L'univers est déjà validé.");
      let reponses = h.reponses;
      if (corps.reponses) {
        const v = validerReponses(corps.reponses);
        if ("erreur" in v) return refus(v.erreur, 400);
        reponses = v.reponses;
      }
      modifier(id, (x) => { x.reponses = reponses; x.commentaireUnivers = commentaire || undefined; });
      lancerUnivers(id);
      break;
    }
    case "valider":
      if (h.statut !== "univers_a_valider") return refus("Aucun univers à valider.");
      lancerLettre(id);
      break;
    case "reponse": {
      const reponse = typeof corps.reponse === "string" ? corps.reponse.trim().slice(0, 600) : "";
      if (h.statut !== "attente_reponse") return refus("Aucune question en attente.");
      if (!reponse) return refus("Écris la réponse de l'enfant.", 400);
      modifier(id, (x) => { x.lettres[x.lettres.length - 1].reponse = reponse; });
      lancerLettre(id);
      break;
    }
    case "accepter":
      if (h.statut !== "lettre_a_relire" || !accepterBrouillon(id)) return refus("Cette lettre ne peut pas être acceptée.");
      break;
    case "corriger":
      if (h.statut !== "lettre_a_relire") return refus("Aucune lettre à relire.");
      lancerLettre(id, commentaire || undefined);
      break;
    case "reessayer":
      if (h.statut !== "erreur") return refus("Rien à relancer.");
      if (h.phaseEnErreur === "lettre") lancerLettre(id); else lancerUnivers(id);
      break;
    default:
      return refus("Action inconnue.", 404);
  }
  return Response.json({ ok: true });
}
