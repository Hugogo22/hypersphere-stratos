import { lireImage } from "@/lib/store";

export async function GET(_: Request, { params }: { params: Promise<{ id: string; nom: string }> }) {
  const { id, nom } = await params;
  let b: Buffer | null = null;
  try { b = lireImage(id, nom); } catch { /* identifiant invalide */ }
  if (!b) return new Response("Introuvable", { status: 404 });
  return new Response(new Uint8Array(b), { headers: { "Content-Type": nom.endsWith("png") ? "image/png" : "image/jpeg", "Cache-Control": "private, max-age=31536000" } });
}
