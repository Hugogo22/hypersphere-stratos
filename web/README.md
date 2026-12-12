# La lettre dont l'enfant est le héros : app parent

Un parent répond à un questionnaire. L'app crée un **univers fixe**, puis une lettre PDF à la fois. Chaque lettre se termine par une question ouverte ; la réponse de l'enfant déclenche l'écriture de la suivante (12 par saison).

## Lancer

Il faut Node.js 20.12 ou plus récent, et Claude Code installé et connecté à un compte Claude.

```bash
cd web
npm install
cp .env.example .env.local   # puis coller la clé Gemini dedans
npm run dev                  # http://localhost:3000
```

- Sans clé Gemini, l'app marche : Claude relit à la place de Gemini, et les images deviennent des cadres à dessiner.
- **Histoire de secours** : `npm run demo` copie dans `data/` deux versions déjà générées de l'histoire de Nina. Elles partent de la même lettre 1, avec deux réponses différentes. Les PDF s'ouvrent sans réseau. Cette commande remet ces deux histoires dans leur état d'origine.

## Comment ça marche

```
Questionnaire → [Claude] univers fixe → le parent valide ou recommence
Réponse de l'enfant → [Claude] écrit → [code + Gemini] notent → score suffisant ? → [Gemini] dessine → PDF
                          ↑__________ remarques __________________| non
```

| Fichier | Rôle |
|---|---|
| `prompts/univers.ts` | Prompt 1 : l'univers et la trame de la saison |
| `prompts/lettre.ts` | Prompt 2 : la lettre suivante, la question et le lien avec le château |
| `prompts/relecture.ts`, `lib/grille.ts` | Prompt 3 et grille sur 100 |
| `lib/generation.ts` | La boucle : écrire, noter, corriger, illustrer |
| `lib/questions.ts` | Textes du questionnaire et fiche d'exemple |
| `lib/niveaux.ts` | Longueur, phrases et taille de police par niveau de lecture |
| `lib/pdf.tsx`, `lib/activites/` | Mise en page et château en papier (tracé par le code, sans image générée) |

Règles imposées par le code, pas seulement demandées à l'IA :
- l'univers validé n'est plus modifié, les nouveautés s'ajoutent dans une liste à part ;
- thèmes des questions : costume, univers, amis, objet, action, pouvoir ; « pouvoir » une fois par saison au plus, jamais deux fois le même thème de suite ;
- une peur à éviter signalée par le relecteur bloque la lettre, quel que soit son score ;
- longueur, phrases et part lue par l'enfant sont mesurées et plafonnent la note de niveau ;
- sous le score minimum après 3 versions, la lettre passe « à relire » par un adulte.

Réglages dans `.env.local` : `SCORE_MINIMUM`, `VERSIONS_MAXIMUM`, modèles.

## Mesures du 12 décembre 2026

Histoire de démonstration : scores 92, 92 et 89 sur 100, acceptées dès la première version, pour 0,16 à 0,20 $ estimés par lettre. La durée et le coût de chaque lettre sont affichés dans « Coulisses ».

Essais faits avec la grille précédente, avant de donner plus de poids à la simplicité : une lettre volontairement ratée a obtenu 1 sur 100, et une lettre contenant les peurs interdites a été bloquée.

**La boucle améliore-t-elle le texte ?**
- Brouillon volontairement affaibli (début plat, fin moralisatrice, question vague) : **51, puis 87 sur 100** après une correction.
- Lettre déjà bonne, seuil monté à 95 : 92, 89, 92. La boucle n'apporte alors rien, d'où le seuil de 80.

Ces essais portent sur une seule histoire : ils montrent que le mécanisme fonctionne, pas une moyenne.

## Limites

- Prototype local, sans comptes ni mot de passe. Le serveur n'écoute que sur cet ordinateur.
- Claude passe par Claude Code et l'abonnement de la personne connectée, avec ses limites d'usage. Un service public devrait utiliser l'API Claude.
- Le texte des lettres est envoyé à Claude et à Gemini : **uniquement des enfants fictifs**.
- Les coûts sont des estimations aux tarifs publics.
- Pour la démo, l'activité est toujours le même château. Il est vérifié à l'écran seulement : l'imprimer à 100 % et le monter avant de s'en servir.
- Reste à faire : lien avec le backoffice, envoi postal, relances.

## Outils et licences

| Outil | Usage | Licence |
|---|---|---|
| Claude Sonnet, via Claude Code | Univers et lettres | Service Anthropic |
| Gemini `gemini-3.8-flash` | Relecture et contrôle des images | Service Google |
| Gemini `gemini-nano-banana-3` | Illustrations | Service Google |
| Next.js, React, Tailwind CSS, `@react-pdf/renderer` | App et PDF | MIT |
| `@google/genai` | Accès à Gemini | Apache 2.0 |
| Polices Andika et Baloo 2 (Fontsource) | Écran et PDF | SIL OFL 1.1 |
