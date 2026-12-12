# G2M — Backoffice de démonstration

Prototype de backoffice pour le défi G2M Solutions / Hypersphere.

## Fonctionnalités incluses
- Vue d'ensemble avec indicateurs et histoires à traiter.
- Liste des 10 histoires fictives du brief, recherche et filtre par statut.
- Fiche détail d'une histoire.
- Monitoring illustratif des agents, itérations, scores et coûts.
- File de validation : aperçu d'un chapitre, validation ou demande de correction.
- Mise à jour locale des statuts pendant la session.

## Prérequis
- Node.js 18 ou supérieur
- npm
- Visual Studio Code (ou tout autre éditeur)

## Lancer le projet
1. Décompresser le dossier.
2. Ouvrir le dossier `backoffice-g2m` dans VS Code.
3. Ouvrir le terminal intégré (`Terminal > Nouveau terminal`).
4. Installer les dépendances :

   ```bash
   npm install
   ```

5. Démarrer le serveur :

   ```bash
   npm run dev
   ```

6. Ouvrir l'adresse locale affichée dans le terminal, généralement `http://localhost:5173`.

## Structure
```text
backoffice-g2m/
├── index.html
├── package.json
├── README.md
└── src/
    ├── main.jsx
    └── styles.css
```

## Important : limites du prototype
- Les données sont fictives et définies dans `src/main.jsx`.
- Les actions de validation et de correction modifient seulement l'état React en mémoire ; elles ne sont pas sauvegardées après rechargement.
- Le monitoring est simulé : aucun agent IA réel n'est connecté.
- Aucun envoi de courrier ou d'e-mail n'est effectué.
- Pour une version de production, connecter une API et une base de données (par exemple Supabase), sécuriser l'accès gestionnaire et enregistrer les événements, itérations et coûts réels.
- Le brief interdit d'utiliser des données d'enfants réels pour la démonstration : conserver des profils fictifs.
