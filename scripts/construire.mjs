// Fabrique la page publique : uniquement la version chiffrée. Usage : node scripts/construire.mjs
// Source privée, hors du dépôt : ~/.t3/private/restaurant-source/app.html. Clé : coffre familial (Trousseau).
import crypto from "node:crypto";
import zlib from "node:zlib";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { execFileSync } from "node:child_process";

const R = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
const src = fs.readFileSync(path.join(os.homedir(), ".t3/private/restaurant-source/app.html"));
if (!src.includes("syncFromAgendaFamille")) throw new Error("Source inattendue : rien n'est fabriqué");
const v = JSON.parse(fs.readFileSync(path.join(os.homedir(), "Documents/agenda-famille/vault.enc.json"), "utf8"));
const mdp = execFileSync(path.join(os.homedir(), ".t3/bin/t3-vault"), ["get", "voyages-coffre", "--field", "password"], { encoding: "utf8" }).trim();
if (!mdp) throw new Error("Mot de passe du coffre introuvable");
const cle = crypto.pbkdf2Sync(mdp, Buffer.from(v.salt, "base64"), v.iter, 32, "sha256");
// Contrôle : cette clé ouvre bien l'Agenda Famille (même mot de passe pour les deux apps).
const ct = Buffer.from(v.ct, "base64"), d = crypto.createDecipheriv("aes-256-gcm", cle, Buffer.from(v.iv, "base64"));
d.setAuthTag(ct.subarray(-16)); JSON.parse(Buffer.concat([d.update(ct.subarray(0, -16)), d.final()]).toString());

const iv = crypto.randomBytes(12), c = crypto.createCipheriv("aes-256-gcm", cle, iv);
const out = Buffer.concat([iv, c.update(zlib.gzipSync(src, { level: 9 })), c.final(), c.getAuthTag()]);
fs.writeFileSync(path.join(R, "app.enc.bin"), out);
const ver = crypto.createHash("sha256").update(out).digest("hex").slice(0, 12);
fs.writeFileSync(path.join(R, "index.html"), fs.readFileSync(path.join(R, "scripts/page.html"), "utf8")
  .replaceAll("__VERSION__", ver).replace("__SEL__", v.salt).replace("__ITER__", String(v.iter)));
fs.writeFileSync(path.join(R, "sw.js"), fs.readFileSync(path.join(R, "scripts/sw.js"), "utf8").replaceAll("__VERSION__", ver));
console.log("Page chiffrée fabriquée, version", ver);
