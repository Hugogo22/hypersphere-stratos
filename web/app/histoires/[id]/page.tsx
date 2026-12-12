import { notFound } from "next/navigation";
import { Suivi } from "@/components/Suivi";
import { reglages, reparer } from "@/lib/generation";
import { lire } from "@/lib/store";

export const dynamic = "force-dynamic";

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const h = lire((await params).id);
  if (!h) notFound();
  return <Suivi initiale={reparer(h)} seuil={reglages().seuil} />;
}
