import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import bcrypt from "bcryptjs";
import db from "./lib/db.js";

const here = path.dirname(fileURLToPath(import.meta.url));

// Load trek catalogue (idempotent: skips titles that already exist).
export function seedTreks() {
  const treks = JSON.parse(fs.readFileSync(path.join(here, "../seed/treks.json"), "utf8"));
  const insert = db.prepare(`INSERT OR IGNORE INTO treks
    (title, district, category, purpose, duration, best_season, price) VALUES (?,?,?,?,?,?,?)`);
  for (const t of treks) {
    insert.run(
      t.title, t.district ?? null, t.category ?? null, t.purpose ?? null,
      t.duration ?? null, t.best_season ?? null, Number(t.price) || 0
    );
  }
}

// Create the first admin from env vars if none exists.
export async function seedAdmin() {
  const email = (process.env.ADMIN_EMAIL || "").toLowerCase();
  const password = process.env.ADMIN_PASSWORD || "";
  if (!email || !password) return;
  const existing = db.prepare("SELECT id FROM users WHERE email = ?").get(email);
  if (existing) {
    db.prepare("UPDATE users SET role='admin' WHERE id = ?").run(existing.id);
    return;
  }
  const hash = await bcrypt.hash(password, 12);
  db.prepare("INSERT INTO users (name, email, password_hash, role) VALUES (?, ?, ?, 'admin')")
    .run(process.env.ADMIN_NAME || "Admin", email, hash);
  console.log(`Admin account created for ${email}`);
}
