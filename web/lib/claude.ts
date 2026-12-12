import { spawn } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import type { Appel } from "./types";

/** CLAUDE_BIN, puis le PATH, puis la version livrée avec l'app Claude pour Windows. */
function trouverClaude(): string {
  if (process.env.CLAUDE_BIN) return process.env.CLAUDE_BIN;
  const noms = process.platform === "win32" ? ["claude.exe"] : ["claude"];
  const dossiers = [...(process.env.PATH ?? "").split(path.delimiter), path.join(os.homedir(), ".local", "bin")];
  for (const d of dossiers) for (const n of noms) {
    if (d && fs.existsSync(path.join(d, n))) return path.join(d, n);
  }
  const base = path.join(process.env.LOCALAPPDATA ?? "", "Claude-Data");
  const trouves: { f: string; t: number }[] = [];
  const explorer = (d: string, n: number) => {
    if (!fs.existsSync(d)) return;
    for (const e of fs.readdirSync(d, { withFileTypes: true })) {
      const p = path.join(d, e.name);
      if (e.isFile() && e.name === "claude.exe") trouves.push({ f: p, t: fs.statSync(p).mtimeMs });
      else if (e.isDirectory() && n > 0) explorer(p, n - 1);
    }
  };
  try {
    if (process.env.LOCALAPPDATA && fs.existsSync(base)) {
      for (const compte of fs.readdirSync(base)) explorer(path.join(base, compte, "claude-code"), 2);
    }
  } catch { /* dossier illisible : on continue */ }
  trouves.sort((a, b) => b.t - a.t);
  if (trouves[0]) return trouves[0].f;
  throw new Error("Claude Code est introuvable. Installe-le ou renseigne CLAUDE_BIN dans web/.env.local.");
}

export async function demanderClaude<T>(o: { etape: string; systeme: string; prompt: string; schema: object }): Promise<{ data: T; appel: Appel }> {
  const bin = trouverClaude();
  const modele = process.env.CLAUDE_MODEL || "sonnet";
  // On part d'un environnement propre : ni session Claude Code parente, ni clé API.
  const env = Object.fromEntries(Object.entries(process.env)
    .filter(([k]) => !/^(CLAUDE|ANTHROPIC_)/.test(k) && k !== "GEMINI_API_KEY")) as NodeJS.ProcessEnv;
  const debut = Date.now();

  const sortie = await new Promise<string>((ok, ko) => {
    const p = spawn(bin, [
      "-p", "--output-format", "json", "--tools", "", "--safe-mode", "--no-session-persistence",
      "--model", modele, "--effort", process.env.CLAUDE_EFFORT || "low",
      "--system-prompt", o.systeme, "--json-schema", JSON.stringify(o.schema),
    ], { env, cwd: os.tmpdir(), windowsHide: true });
    let out = "", err = "";
    const minuteur = setTimeout(() => { p.kill(); ko(new Error("Claude n'a pas répondu en 5 minutes.")); }, 300_000);
    p.stdout.setEncoding("utf8").on("data", (d) => (out += d));
    p.stderr.setEncoding("utf8").on("data", (d) => (err += d));
    p.on("error", (e) => { clearTimeout(minuteur); ko(new Error(`Impossible de lancer Claude Code : ${e.message}`)); });
    p.on("close", (code) => {
      clearTimeout(minuteur);
      if (out.trim()) ok(out); else ko(new Error(`Claude Code s'est arrêté (code ${code}). ${err.slice(0, 300)}`));
    });
    p.stdin.on("error", () => { /* signalé par close */ });
    p.stdin.end(o.prompt, "utf8");
  });

  const r = JSON.parse(sortie);
  if (r.is_error || !r.structured_output) throw new Error(`Réponse de Claude inutilisable : ${String(r.result ?? r.subtype).slice(0, 300)}`);
  return {
    data: r.structured_output as T,
    appel: {
      etape: o.etape, modele: Object.keys(r.modelUsage ?? {})[0] ?? modele,
      dureeMs: Date.now() - debut, coutUsd: r.total_cost_usd ?? 0,
    },
  };
}
