"use client";
import { useRouter } from "next/navigation";
import { Questionnaire } from "@/components/Questionnaire";

export default function Nouvelle() {
  const router = useRouter();
  return (
    <>
      <h1 className="mb-8 text-4xl font-extrabold">Une nouvelle histoire</h1>
      <Questionnaire bouton="Créer son univers" onEnvoi={async (r) => {
        const rep = await fetch("/api/histoires", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(r) });
        const j = await rep.json();
        if (!rep.ok) return j.erreur as string;
        router.push(`/histoires/${j.id}`);
        return null;
      }} />
    </>
  );
}
