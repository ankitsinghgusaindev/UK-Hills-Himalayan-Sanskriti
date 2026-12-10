// SQLite via Node's built-in node:sqlite (Node >= 22.13). No native build step needed.
import { DatabaseSync } from "node:sqlite";
import fs from "node:fs";
import path from "node:path";

const dbPath = process.env.DB_PATH || "./data/uk-hills.db";
fs.mkdirSync(path.dirname(dbPath), { recursive: true });

export const db = new DatabaseSync(dbPath);
db.exec("PRAGMA foreign_keys = ON;");
db.exec("PRAGMA journal_mode = WAL;");

db.exec(`
CREATE TABLE IF NOT EXISTS users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  phone TEXT,
  password_hash TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'customer' CHECK (role IN ('customer','admin')),
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS treks (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  title TEXT NOT NULL UNIQUE,
  district TEXT,
  category TEXT,
  purpose TEXT,
  duration TEXT,
  best_season TEXT,
  price INTEGER NOT NULL DEFAULT 0,          -- base price per person, in INR
  active INTEGER NOT NULL DEFAULT 1,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS guides (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  phone TEXT NOT NULL,
  email TEXT,
  experience_years INTEGER DEFAULT 0,
  languages TEXT,
  specialties TEXT,
  certification TEXT,
  daily_rate INTEGER DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'active',
  notes TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS hotels (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  kind TEXT NOT NULL DEFAULT 'hotel' CHECK (kind IN ('hotel','homestay')),
  location TEXT,
  district TEXT,
  phone TEXT,
  email TEXT,
  rooms INTEGER DEFAULT 0,
  price_per_night INTEGER DEFAULT 0,
  amenities TEXT,
  status TEXT NOT NULL DEFAULT 'active',
  notes TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS drivers (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  phone TEXT NOT NULL,
  license_number TEXT,
  vehicle_type TEXT,
  vehicle_number TEXT,
  seats INTEGER DEFAULT 0,
  price_per_day INTEGER DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'active',
  notes TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS bookings (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  reference TEXT NOT NULL UNIQUE,
  user_id INTEGER NOT NULL REFERENCES users(id),
  trek_id INTEGER REFERENCES treks(id),
  trek_title TEXT NOT NULL,
  tour_type TEXT,
  traveler_type TEXT,
  full_name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT NOT NULL,
  budget INTEGER,
  travel_date TEXT NOT NULL,
  return_date TEXT NOT NULL,
  adults INTEGER NOT NULL DEFAULT 1,
  children INTEGER NOT NULL DEFAULT 0,
  accommodation TEXT,
  transportation TEXT,
  special_request TEXT,
  guide_id INTEGER REFERENCES guides(id),
  hotel_id INTEGER REFERENCES hotels(id),
  driver_id INTEGER REFERENCES drivers(id),
  base_amount INTEGER NOT NULL,              -- paise
  gst_rate REAL NOT NULL,
  gst_amount INTEGER NOT NULL,               -- paise
  total_amount INTEGER NOT NULL,             -- paise
  payment_status TEXT NOT NULL DEFAULT 'pending'
    CHECK (payment_status IN ('pending','paid','failed','refunded')),
  booking_status TEXT NOT NULL DEFAULT 'pending'
    CHECK (booking_status IN ('pending','confirmed','cancelled','completed')),
  razorpay_order_id TEXT,
  razorpay_payment_id TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_bookings_user ON bookings(user_id);
`);

export default db;
