import { Router } from "express";
import db from "../lib/db.js";
import { requireAuth } from "../lib/auth.js";
import { computeAmounts } from "../lib/pricing.js";
import { isEmail, isPhone, isDate, str, int } from "../lib/validate.js";

const router = Router();
router.use(requireAuth); // every booking route needs a logged-in customer

const makeReference = () =>
  "UKH-" + Date.now().toString(36).toUpperCase() + Math.random().toString(36).slice(2, 6).toUpperCase();

// Create a booking (status pending, unpaid). The client then starts payment.
router.post("/", (req, res) => {
  const b = req.body || {};
  const trekTitle = str(b.destination || b.trekTitle, 200);
  const fullName = str(b.fullName, 100);
  const email = str(b.email, 200).toLowerCase();
  const phone = str(b.phone, 20);
  const travelDate = str(b.travelDate, 10);
  const returnDate = str(b.returnDate, 10);
  const adults = int(b.adults, 1, 50);
  const children = int(b.children, 0, 50);

  if (!trekTitle || !fullName || !isEmail(email) || !isPhone(phone)) {
    return res.status(400).json({ error: "Please fill in your name, valid email and phone." });
  }
  if (!isDate(travelDate) || !isDate(returnDate) || returnDate < travelDate) {
    return res.status(400).json({ error: "Please choose valid travel and return dates." });
  }

  const trek = db.prepare("SELECT * FROM treks WHERE title = ?").get(trekTitle);
  const pricePerPerson = trek ? trek.price : 0;
  if (!trek) return res.status(400).json({ error: "This trip is not available for online booking." });

  const amounts = computeAmounts({ pricePerPerson, adults, children });
  const reference = makeReference();

  const result = db
    .prepare(`INSERT INTO bookings (
      reference, user_id, trek_id, trek_title, tour_type, traveler_type,
      full_name, email, phone, budget, travel_date, return_date, adults, children,
      accommodation, transportation, special_request,
      base_amount, gst_rate, gst_amount, total_amount
    ) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`)
    .run(
      reference, req.auth.userId, trek?.id ?? null, trekTitle,
      str(b.tourType, 50), str(b.travelerType, 50),
      fullName, email, phone, int(b.budget, 0, 100000000),
      travelDate, returnDate, adults, children,
      str(b.accommodation, 50), str(b.transportation, 10), str(b.specialRequest, 1000),
      amounts.base_amount, amounts.gst_rate, amounts.gst_amount, amounts.total_amount
    );

  const booking = db.prepare("SELECT * FROM bookings WHERE id = ?").get(result.lastInsertRowid);
  res.status(201).json({ booking });
});

// The logged-in customer's own bookings only.
router.get("/mine", (req, res) => {
  const rows = db
    .prepare("SELECT * FROM bookings WHERE user_id = ? ORDER BY created_at DESC")
    .all(req.auth.userId);
  res.json({ bookings: rows });
});

router.get("/:id", (req, res) => {
  const booking = db.prepare("SELECT * FROM bookings WHERE id = ? AND user_id = ?")
    .get(int(req.params.id), req.auth.userId);
  if (!booking) return res.status(404).json({ error: "Booking not found." });
  res.json({ booking });
});

export default router;
