import fs from "node:fs";
import path from "node:path";
const web = path.join(import.meta.dirname, "..");
fs.cpSync(path.join(web, "demo"), path.join(web, "data"), { recursive: true });
console.log("Histoires de démonstration chargées.");
