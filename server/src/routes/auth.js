import { Router } from "express";
import bcrypt from "bcryptjs";
import db from "../lib/db.js";
import { COOKIE_NAME, signToken, cookieOptions, requireAuth } from "../lib/auth.js";
import { isEmail, str } from "../lib/validate.js";

const router = Router();

const publicUser = (u) => ({ id: u.id, name: u.name, email: u.email, phone: u.phone, role: u.role });

router.post("/register", async (req, res) => {
  const name = str(req.body.name, 100);
  const email = str(req.body.email, 200).toLowerCase();
  const phone = str(req.body.phone, 20);
  const password = typeof req.body.password === "string" ? req.body.password : "";

  if (!name || !isEmail(email)) return res.status(400).json({ error: "Name and a valid email are required." });
  if (password.length < 8) return res.status(400).json({ error: "Password must be at least 8 characters." });

  const exists = db.prepare("SELECT id FROM users WHERE email = ?").get(email);
  if (exists) return res.status(409).json({ error: "An account with this email already exists." });

  const hash = await bcrypt.hash(password, 12);
  const result = db
    .prepare("INSERT INTO users (name, email, phone, password_hash, role) VALUES (?, ?, ?, ?, 'customer')")
    .run(name, email, phone, hash);
  const user = db.prepare("SELECT * FROM users WHERE id = ?").get(result.lastInsertRowid);

  res.cookie(COOKIE_NAME, signToken(user), cookieOptions());
  res.status(201).json({ user: publicUser(user) });
});

router.post("/login", async (req, res) => {
  const email = str(req.body.email, 200).toLowerCase();
  const password = typeof req.body.password === "string" ? req.body.password : "";
  const user = db.prepare("SELECT * FROM users WHERE email = ?").get(email);

  // Same message for unknown email and wrong password, so accounts cannot be probed.
  const ok = user && (await bcrypt.compare(password, user.password_hash));
  if (!ok) return res.status(401).json({ error: "Incorrect email or password." });

  res.cookie(COOKIE_NAME, signToken(user), cookieOptions());
  res.json({ user: publicUser(user) });
});

router.post("/logout", (req, res) => {
  const { maxAge, ...opts } = cookieOptions();
  res.clearCookie(COOKIE_NAME, opts);
  res.json({ ok: true });
});

router.get("/me", requireAuth, (req, res) => {
  const user = db.prepare("SELECT * FROM users WHERE id = ?").get(req.auth.userId);
  if (!user) return res.status(401).json({ error: "Account not found." });
  res.json({ user: publicUser(user) });
});

export default router;
