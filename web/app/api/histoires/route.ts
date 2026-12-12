import { randomUUID } from "node:crypto";
import { lancerUnivers } from "@/lib/generation";
import { ecrire } from "@/lib/store";
import { validerReponses } from "@/lib/validation";

export async function POST(req: Request) {
  const v = validerReponses(await req.json().catch(() => null));
  if ("erreur" in v) return Response.json({ erreur: v.erreur }, { status: 400 });
  const id = randomUUID();
  ecrire({
    id, creeLe: new Date().toISOString(), reponses: v.reponses, statut: "univers_en_cours", etape: "",
    versionUnivers: 0, ajouts: [], lettres: [], appels: [],
  });
  lancerUnivers(id);
  return Response.json({ id });
}
