import path from "node:path";
import { Document, Font, Image, Page, StyleSheet, Text, View, renderToBuffer } from "@react-pdf/renderer";
import { Chateau, ETAPES_CHATEAU } from "./activites/planches";
import { NIVEAUX } from "./niveaux";
import { RACINE_APP } from "./racine";
import { lireImage } from "./store";
import { NB_LETTRES, type Histoire, type Lettre } from "./types";

const police = (p: string, f: string) => path.join(RACINE_APP, "node_modules", "@fontsource", p, "files", f);
Font.register({ family: "Andika", fonts: [
  { src: police("andika", "andika-latin-400-normal.woff") },
  { src: police("andika", "andika-latin-700-normal.woff"), fontWeight: 700 },
] });
Font.register({ family: "Baloo", src: police("baloo-2", "baloo-2-latin-800-normal.woff"), fontWeight: 800 });
Font.registerHyphenationCallback((m) => [m]);

const ENCRE = "#1d2b4f", ROUGE = "#b52f24", GRIS = "#5a6684";
const s = StyleSheet.create({
  page: { paddingTop: 34, paddingBottom: 42, paddingHorizontal: 50, fontFamily: "Andika", fontSize: 12, lineHeight: 1.4, color: ENCRE },
  bord: { position: "absolute", top: 0, left: 0, right: 0, height: 10, flexDirection: "row" },
  pied: { position: "absolute", top: 806, left: 50, right: 50, fontSize: 9, lineHeight: 1.2, color: GRIS },
  titre: { fontFamily: "Baloo", fontWeight: 800, fontSize: 24, lineHeight: 1.15 },
  image: { width: "100%", height: 215, objectFit: "cover", borderRadius: 8 },
});

/** Les polices ne contiennent pas les espaces fines insécables : on les remplace par des insécables. */
const fr = (t: string) => t.replace(/[  ]/g, " ").replace(/ ([!?:;»])/g, " $1").replace(/« /g, "« ");
export type Src = { data: Buffer; format: "png" | "jpg" } | null;

function Bord() {
  return <View style={s.bord} fixed>{Array.from({ length: 24 }, (_, i) => <View key={i} style={{ flex: 1, backgroundColor: i % 4 === 0 ? ROUGE : i % 4 === 2 ? ENCRE : "#ffffff" }} />)}</View>;
}
function Pied({ t }: { t: string }) {
  return <Text style={s.pied} fixed render={({ pageNumber }) => `${fr(t)} · page ${pageNumber}`} />;
}
function Illustration({ src }: { src: Src }) {
  return (
    <View style={{ marginVertical: 8 }} wrap={false}>
      {src ? <Image src={src} style={s.image} /> : (
        <View style={{ height: 190, borderWidth: 1.5, borderStyle: "dashed", borderColor: GRIS, borderRadius: 8, alignItems: "center", justifyContent: "center" }}>
          <Text style={{ color: GRIS }}>Dessine ici ce que tu viens de lire</Text>
        </View>
      )}
    </View>
  );
}

function LettrePdf({ h, l, pageVide }: { h: Histoire; l: Lettre; pageVide: boolean }) {
  const c = l.contenu, n = NIVEAUX[h.reponses.niveau], a = c.activite;
  const src = (nom?: string): Src => { const data = lireImage(h.id, nom); return data && { data, format: data[0] === 0xff ? "jpg" : "png" }; };
  const places = c.illustrations.map((x) => Math.min(Math.max(0, x.apres_bloc), c.blocs.length - 1));
  const pied = `${h.univers!.titre} · Lettre ${l.numero} sur ${NB_LETTRES}`;
  const prenoms = h.univers!.personnages.filter((p) => p.est_enfant).map((p) => p.nom);

  return (
    <Document title={fr(c.titre)} language="fr">
      <Page size="A4" style={s.page}>
        <Bord /><Pied t={pied} />
        <Text style={{ color: GRIS }}>{fr(`Pour ${h.reponses.enfants[0].prenom}, lettre ${l.numero}`)}</Text>
        <Text style={{ fontFamily: "Baloo", fontWeight: 800, fontSize: 32, lineHeight: 1.12, marginTop: 8, marginBottom: 10 }}>{fr(c.accroche)}</Text>
        <Text style={{ ...s.titre, color: ROUGE, marginBottom: 6 }}>{fr(c.titre)}</Text>
        <Text style={{ fontSize: 10, color: GRIS, marginBottom: 12 }}>{fr(`Le parent lit le texte fin. ${prenoms.join(", ")} : les grosses lignes sont pour vous !`)}</Text>
        {c.blocs.map((b, i) => (
          <View key={i}>
            {b.type === "replique" ? (
              <View wrap={false} style={{ marginVertical: 4, paddingVertical: 4, paddingHorizontal: 12, backgroundColor: "#fdf1d2", borderRadius: 8 }}>
                <Text style={{ fontSize: 9, color: GRIS }}>{b.personnage}</Text>
                <Text style={{ fontWeight: 700, fontSize: n.police, lineHeight: 1.45 }}>{fr(b.texte)}</Text>
              </View>
            ) : <Text style={{ marginVertical: 4 }} orphans={2} widows={2}>{fr(b.texte)}</Text>}
            {places.map((p, k) => (p === i ? <Illustration key={k} src={src(l.images[k])} /> : null))}
          </View>
        ))}
        {c.question ? (
          <View wrap={false} style={{ marginTop: 12, borderWidth: 2, borderColor: ENCRE, borderRadius: 10, padding: 14 }}>
            <Text style={{ color: GRIS, fontSize: 11 }}>À toi de décider la suite</Text>
            <Text style={{ ...s.titre, fontSize: 19, lineHeight: 1.25, marginVertical: 6 }}>{fr(c.question.texte)}</Text>
            <Text style={{ fontSize: 11, color: GRIS }}>Écris ou dessine ta réponse. Elle sera dans la prochaine lettre.</Text>
            <View style={{ height: 90 }} />
          </View>
        ) : <Text style={{ ...s.titre, textAlign: "center", marginTop: 24 }}>Fin</Text>}
      </Page>

      <Page size="A4" style={s.page}>
        <Bord /><Pied t={pied} />
        <Text style={{ color: GRIS }}>À fabriquer</Text>
        <Text style={{ ...s.titre, fontSize: 30, marginVertical: 8 }}>{fr(a.titre)}</Text>
        <Text style={{ fontSize: 15, marginBottom: 18 }}>{fr(a.lien_histoire)}</Text>
        <Text style={{ ...s.titre, fontSize: 17, marginBottom: 4 }}>Il te faut</Text>
        <Text style={{ marginBottom: 18 }}>Des crayons de couleur, des ciseaux à bouts ronds et de la colle</Text>
        {ETAPES_CHATEAU.map((e, i) => (
          <View key={i} wrap={false} style={{ flexDirection: "row", gap: 12, marginBottom: 12 }}>
            <Text style={{ ...s.titre, fontSize: 24, width: 24, color: ROUGE }}>{i + 1}</Text>
            <View style={{ flex: 1 }}><Text style={{ fontSize: 14 }}>{fr(e.texte)}</Text>{e.avec_adulte && <Text style={{ fontSize: 10, color: GRIS }}>À faire avec un adulte</Text>}</View>
          </View>
        ))}
      </Page>
      {pageVide && <Page size="A4" style={s.page}><Bord /><Pied t={pied} /><Text style={{ ...s.titre, textAlign: "center", marginTop: 40 }}>Page libre pour tes dessins</Text></Page>}

      <Page size="A4" style={{ fontFamily: "Andika", fontSize: 10, color: ENCRE }}>
        <Chateau titre={fr(a.titre)} />
      </Page>
    </Document>
  );
}

const nbPages = (b: Buffer) => (b.toString("latin1").match(/\/Type\s*\/Page(?![s\w])/g) ?? []).length;

/** La planche à découper est toujours sur une page impaire : rien d'utile n'est imprimé à son dos. */
export async function creerPdf(h: Histoire, l: Lettre): Promise<Buffer> {
  const b = await renderToBuffer(<LettrePdf h={h} l={l} pageVide={false} />);
  return nbPages(b) % 2 === 1 ? b : renderToBuffer(<LettrePdf h={h} l={l} pageVide />);
}
