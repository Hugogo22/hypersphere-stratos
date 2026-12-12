import { Path, Polygon, Line, Rect, Svg, Text, View } from "@react-pdf/renderer";

// Château en papier, en millimètres. Tout est tracé par le code : aucune image générée.
const MM = 72 / 25.4;
const TRAIT = "#1d2b4f", DECOR = "#9aa6bf", COLLE = "#dfe3ea";
type Pt = [number, number];

const boite = (x: number, y: number, w: number, h: number) => ({ position: "absolute" as const, left: x * MM, top: y * MM, width: w * MM, height: h * MM });
const Note = ({ x, y, w, t }: { x: number; y: number; w: number; t: string }) => <View style={boite(x, y, w, 8)}><Text style={{ fontSize: 10, fontWeight: 700 }}>{t}</Text></View>;
const Pli = ({ a, b }: { a: Pt; b: Pt }) => <Line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={TRAIT} strokeWidth={0.4} strokeDasharray="2.5 1.8" />;
const poly = (pts: Pt[]) => pts.map((p) => p.join(",")).join(" ");

/** Bord haut en créneaux de 6 mm, de gauche à droite. `n` impair : commence et finit en haut. */
const creneaux = (x: number, y: number, n: number): Pt[] =>
  Array.from({ length: n }, (_, i) => { const h = i % 2 ? y + 6 : y; return [[x + i * 6, h], [x + (i + 1) * 6, h]] as Pt[]; }).flat();

/** Languette dans le contour : pas de trait plein entre le mur et elle, sinon on la couperait. */
const languette = (x: number, haut: number, bas: number, l: number): Pt[] => [[x, haut], [x + l, haut + 4], [x + l, bas - 4], [x, bas]];

/** Fenêtre ou porte arrondie. */
const arche = (x: number, y: number, w: number, h: number) => `M ${x} ${y + h} L ${x} ${y + w / 2} A ${w / 2} ${w / 2} 0 0 1 ${x + w} ${y + w / 2} L ${x + w} ${y + h}`;

function Pierres({ pts }: { pts: Pt[] }) {
  return <>{pts.map(([x, y], i) => <Rect key={i} x={x} y={y} width={7} height={3.5} fill="none" stroke={DECOR} strokeWidth={0.3} />)}</>;
}

export const ETAPES_CHATEAU = [
  { texte: "Colorie le château. Choisis tes couleurs !", avec_adulte: false },
  { texte: "Découpe les 5 morceaux. Suis les traits bleus.", avec_adulte: false },
  { texte: "Coupe les deux côtés et le haut de la porte. Plie-la vers l'avant : c'est le pont !", avec_adulte: true },
  { texte: "Plie les murs sur les tirets. Colle la bande grise : tu as un carré.", avec_adulte: false },
  { texte: "Roule chaque tour. Colle sa bande grise. Colle les tours devant, une de chaque côté. Ajoute les drapeaux !", avec_adulte: false },
];

export function Chateau({ titre }: { titre: string }) {
  const c = 42, x0 = 14, y0 = 32, h = 72, bas = y0 + h;      // quatre murs
  const L = 78, yT = 122, hT = 96, xT = [14, 112];           // deux tours à rouler
  const px = x0 + c + 12, pw = 18, ph = 34;                  // pont-levis, sur le deuxième mur
  const murs: Pt[] = [...[0, 1, 2, 3].flatMap((i) => creneaux(x0 + i * c, y0, 7)), ...languette(x0 + 4 * c, y0 + 8, bas, 10), [x0, bas]];
  const xl = x0 + 4 * c;
  return <>
    <View style={boite(14, 8, 182, 10)}><Text style={{ fontFamily: "Baloo", fontWeight: 800, fontSize: 16 }}>{titre}</Text></View>
    <Svg viewBox="0 0 210 297" style={boite(0, 0, 210, 297)}>
      {/* Murs */}
      <Polygon points={poly(languette(xl, y0 + 8, bas, 10))} fill={COLLE} />
      <Polygon points={poly(murs)} fill="none" stroke={TRAIT} strokeWidth={0.5} />
      {[1, 2, 3, 4].map((i) => <Pli key={i} a={[x0 + i * c, y0 + (i === 4 ? 8 : 0)]} b={[x0 + i * c, bas]} />)}
      {[0, 2, 3].map((i) => <Path key={i} d={arche(x0 + i * c + 16, y0 + 24, 10, 16) + " Z"} fill="none" stroke={DECOR} strokeWidth={0.5} />)}
      <Pierres pts={[[0, 14], [26, 50], [8, 58], [84, 14], [110, 52], [94, 60], [128, 16], [152, 54], [134, 60], [46, 14], [72, 18]].map(([a, b]) => [x0 + a + 3, y0 + b] as Pt)} />
      <Path d={arche(px, bas - ph, pw, ph)} fill="#f3e2bf" stroke={TRAIT} strokeWidth={0.5} />
      {[1, 2].map((i) => <Line key={i} x1={px + i * 6} y1={bas - ph + 5} x2={px + i * 6} y2={bas - 1} stroke={DECOR} strokeWidth={0.3} />)}
      <Pli a={[px, bas]} b={[px + pw, bas]} />

      {/* Tours */}
      {xT.map((x) => <Polygon key={`l${x}`} points={poly(languette(x + L, yT + 8, yT + hT, 8))} fill={COLLE} />)}
      {xT.map((x) => <Polygon key={`t${x}`} points={poly([...creneaux(x, yT, 13), ...languette(x + L, yT + 8, yT + hT, 8), [x, yT + hT]])} fill="none" stroke={TRAIT} strokeWidth={0.5} />)}
      {xT.map((x) => <Pli key={`f${x}`} a={[x + L, yT + 8]} b={[x + L, yT + hT]} />)}
      {xT.flatMap((x) => [22, 52].map((d, i) => <Path key={`${x}-${d}`} d={arche(x + d, yT + 24 + i * 22, 8, 14) + " Z"} fill="none" stroke={DECOR} strokeWidth={0.5} />))}
      {xT.map((x) => <Pierres key={`p${x}`} pts={[[6, 16], [40, 20], [64, 34], [10, 52], [34, 64], [60, 74], [16, 82], [44, 86]].map(([a, b]) => [x + a, yT + b] as Pt)} />)}

      {/* Drapeaux */}
      {[14, 74].map((x) => <Polygon key={x} points={poly([[x, 234], [x + 34, 243], [x + 5, 252], [x + 5, 274], [x, 274]])} fill="#fbe3a6" stroke={TRAIT} strokeWidth={0.5} />)}
    </Svg>
    <Note x={14} y={24} w={120} t="Les murs" />
    <Note x={14} y={114} w={78} t="Une tour" />
    <Note x={112} y={114} w={78} t="L'autre tour" />
    <Note x={14} y={226} w={78} t="Les drapeaux" />
    <View style={boite(134, 236, 62, 40)}><Text style={{ fontSize: 10, lineHeight: 1.5 }}>{"Trait bleu : coupe.\nTirets : plie.\nGris plein : colle.\nTrait gris : colorie."}</Text></View>
  </>;
}
