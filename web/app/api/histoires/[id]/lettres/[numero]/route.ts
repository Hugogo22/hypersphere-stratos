import { creerPdf } from "@/lib/pdf";
import { lire } from "@/lib/store";

export async function GET(_: Request, { params }: { params: Promise<{ id: string; numero: string }> }) {
  const { id, numero } = await params;
  const h = lire(id);
  const l = h?.lettres.find((x) => x.numero === Number(numero));
  if (!h || !l) return new Response("Lettre introuvable", { status: 404 });
  const pdf = await creerPdf(h, l);
  return new Response(new Uint8Array(pdf), {
    headers: { "Content-Type": "application/pdf", "Content-Disposition": `inline; filename="lettre-${l.numero}.pdf"`, "Cache-Control": "no-store" },
  });
}
