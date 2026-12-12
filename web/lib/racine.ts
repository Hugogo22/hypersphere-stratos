import fs from "node:fs";
import path from "node:path";

/** Dossier web/, que l'app soit lancée depuis web/ ou depuis la racine du dépôt. */
const ici = process.cwd();
export const RACINE_APP = fs.existsSync(path.join(ici, "web", "package.json")) ? path.join(ici, "web") : ici;
