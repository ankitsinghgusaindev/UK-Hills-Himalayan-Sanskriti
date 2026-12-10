import { Router } from "express";
import db from "../lib/db.js";
import { requireAdmin } from "../lib/auth.js";
import { str, int, isEmail } from "../lib/validate.js";

const router = Router();
router.use(requireAdmin);

// ---------- Dashboard ----------
router.get("/stats", (req, res) => {
  const q = (sql) => db.prepare(sql).get();
  res.json({
    customers: q("SELECT COUNT(*) n FROM users WHERE role='customer'").n,
    bookings: q("SELECT COUNT(*) n FROM bookings").n,
    confirmed: q("SELECT COUNT(*) n FROM bookings WHERE booking_status='confirmed'").n,
    pendingPayment: q("SELECT COUNT(*) n FROM bookings WHERE payment_status='pending'").n,
    revenuePaise: q("SELECT COALESCE(SUM(total_amount),0) n FROM bookings WHERE payment_status='paid'").n,
    gstPaise: q("SELECT COALESCE(SUM(gst_amount),0) n FROM bookings WHERE payment_status='paid'").n,
    guides: q("SELECT COUNT(*) n FROM guides").n,
    hotels: q("SELECT COUNT(*) n FROM hotels").n,
    drivers: q("SELECT COUNT(*) n FROM drivers").n,
  });
});

// ---------- Customers ----------
router.get("/customers", (req, res) => {
  const rows = db.prepare(`
    SELECT u.id, u.name, u.email, u.phone, u.created_at,
      COUNT(b.id) AS booking_count,
      COALESCE(SUM(CASE WHEN b.payment_status='paid' THEN b.total_amount ELSE 0 END),0) AS total_paid
    FROM users u LEFT JOIN bookings b ON b.user_id = u.id
    WHERE u.role = 'customer'
    GROUP BY u.id ORDER BY u.created_at DESC`).all();
  res.json({ customers: rows });
});

// ---------- Bookings (trips) ----------
router.get("/bookings", (req, res) => {
  const where = [];
  const args = [];
  if (req.query.status) { where.push("b.booking_status = ?"); args.push(str(req.query.status, 20)); }
  if (req.query.payment) { where.push("b.payment_status = ?"); args.push(str(req.query.payment, 20)); }
  if (req.query.q) {
    where.push("(b.reference LIKE ? OR b.full_name LIKE ? OR b.email LIKE ? OR b.trek_title LIKE ?)");
    const like = `%${str(req.query.q, 100)}%`;
    args.push(like, like, like, like);
  }
  const sql = `
    SELECT b.*, g.name AS guide_name, h.name AS hotel_name, d.name AS driver_name
    FROM bookings b
    LEFT JOIN guides g ON g.id = b.guide_id
    LEFT JOIN hotels h ON h.id = b.hotel_id
    LEFT JOIN drivers d ON d.id = b.driver_id
    ${where.length ? "WHERE " + where.join(" AND ") : ""}
    ORDER BY b.created_at DESC`;
  res.json({ bookings: db.prepare(sql).all(...args) });
});

// Update status and assign guide / hotel / driver to a trip.
router.patch("/bookings/:id", (req, res) => {
  const id = int(req.params.id, 1);
  const current = db.prepare("SELECT * FROM bookings WHERE id = ?").get(id);
  if (!current) return res.status(404).json({ error: "Booking not found." });

  const b = req.body || {};
  const allowed = {
    booking_status: ["pending", "confirmed", "cancelled", "completed"],
    payment_status: ["pending", "paid", "failed", "refunded"],
  };
  const next = { ...current };
  for (const [field, values] of Object.entries(allowed)) {
    if (b[field] !== undefined) {
      if (!values.includes(b[field])) return res.status(400).json({ error: `Invalid ${field}.` });
      next[field] = b[field];
    }
  }
  for (const field of ["guide_id", "hotel_id", "driver_id"]) {
    if (b[field] !== undefined) next[field] = b[field] === null ? null : int(b[field], 1);
  }

  db.prepare(`UPDATE bookings SET booking_status=?, payment_status=?, guide_id=?, hotel_id=?, driver_id=?,
      updated_at=datetime('now') WHERE id=?`)
    .run(next.booking_status, next.payment_status, next.guide_id, next.hotel_id, next.driver_id, id);

  res.json({ booking: db.prepare("SELECT * FROM bookings WHERE id = ?").get(id) });
});

// ---------- Generic resource CRUD for guides, hotels, drivers ----------
// Each resource defines the only fields an admin may write (whitelist).
const RESOURCES = {
  guides: {
    table: "guides",
    fields: {
      name: { type: "text", required: true },
      phone: { type: "text", required: true },
      email: { type: "email" },
      experience_years: { type: "int" },
      languages: { type: "text" },
      specialties: { type: "text" },
      certification: { type: "text" },
      daily_rate: { type: "int" },
      status: { type: "enum", values: ["active", "inactive"] },
      notes: { type: "text" },
    },
  },
  hotels: {
    table: "hotels",
    fields: {
      name: { type: "text", required: true },
      kind: { type: "enum", values: ["hotel", "homestay"], required: true },
      location: { type: "text" },
      district: { type: "text" },
      phone: { type: "text" },
      email: { type: "email" },
      rooms: { type: "int" },
      price_per_night: { type: "int" },
      amenities: { type: "text" },
      status: { type: "enum", values: ["active", "inactive"] },
      notes: { type: "text" },
    },
  },
  drivers: {
    table: "drivers",
    fields: {
      name: { type: "text", required: true },
      phone: { type: "text", required: true },
      license_number: { type: "text" },
      vehicle_type: { type: "text" },
      vehicle_number: { type: "text" },
      seats: { type: "int" },
      price_per_day: { type: "int" },
      status: { type: "enum", values: ["active", "inactive"] },
      notes: { type: "text" },
    },
  },
};

function cleanInput(def, body, partial = false) {
  const out = {};
  for (const [key, rule] of Object.entries(def.fields)) {
    if (body[key] === undefined) {
      if (!partial && rule.required) return { error: `${key} is required.` };
      continue;
    }
    const raw = body[key];
    switch (rule.type) {
      case "text": out[key] = str(raw, 500); break;
      case "int": out[key] = int(raw, 0, 100000000); break;
      case "email":
        if (raw && !isEmail(raw)) return { error: `${key} must be a valid email.` };
        out[key] = str(raw, 200); break;
      case "enum":
        if (!rule.values.includes(raw)) return { error: `${key} is invalid.` };
        out[key] = raw; break;
    }
    if (rule.required && !out[key]) return { error: `${key} is required.` };
  }
  return { data: out };
}

for (const [route, def] of Object.entries(RESOURCES)) {
  router.get(`/${route}`, (req, res) => {
    res.json({ [route]: db.prepare(`SELECT * FROM ${def.table} ORDER BY id DESC`).all() });
  });

  router.post(`/${route}`, (req, res) => {
    const { data, error } = cleanInput(def, req.body || {});
    if (error) return res.status(400).json({ error });
    const cols = Object.keys(data);
    const result = db
      .prepare(`INSERT INTO ${def.table} (${cols.join(",")}) VALUES (${cols.map(() => "?").join(",")})`)
      .run(...cols.map((c) => data[c]));
    const row = db.prepare(`SELECT * FROM ${def.table} WHERE id = ?`).get(result.lastInsertRowid);
    res.status(201).json({ item: row });
  });

  router.put(`/${route}/:id`, (req, res) => {
    const id = int(req.params.id, 1);
    const exists = db.prepare(`SELECT id FROM ${def.table} WHERE id = ?`).get(id);
    if (!exists) return res.status(404).json({ error: "Record not found." });
    const { data, error } = cleanInput(def, req.body || {}, true);
    if (error) return res.status(400).json({ error });
    const cols = Object.keys(data);
    if (cols.length) {
      db.prepare(`UPDATE ${def.table} SET ${cols.map((c) => `${c}=?`).join(",")} WHERE id=?`)
        .run(...cols.map((c) => data[c]), id);
    }
    res.json({ item: db.prepare(`SELECT * FROM ${def.table} WHERE id = ?`).get(id) });
  });

  router.delete(`/${route}/:id`, (req, res) => {
    const id = int(req.params.id, 1);
    // Keep history: unlink from bookings before deleting the record.
    const col = { guides: "guide_id", hotels: "hotel_id", drivers: "driver_id" }[route];
    db.prepare(`UPDATE bookings SET ${col} = NULL WHERE ${col} = ?`).run(id);
    db.prepare(`DELETE FROM ${def.table} WHERE id = ?`).run(id);
    res.json({ ok: true });
  });
}

export default router;
