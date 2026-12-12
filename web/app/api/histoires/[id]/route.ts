import { reparer } from "@/lib/generation";
import { lire } from "@/lib/store";

export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const h = lire((await params).id);
  return h ? Response.json(reparer(h)) : Response.json({ erreur: "Histoire introuvable." }, { status: 404 });
}
