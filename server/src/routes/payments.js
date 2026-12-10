import { Router } from "express";
import crypto from "node:crypto";
import db from "../lib/db.js";
import { requireAuth } from "../lib/auth.js";
import { int } from "../lib/validate.js";

const router = Router();
router.use(requireAuth);

const KEY_ID = process.env.RAZORPAY_KEY_ID || "";
const KEY_SECRET = process.env.RAZORPAY_KEY_SECRET || "";
const LIVE = Boolean(KEY_ID && KEY_SECRET);
const IS_PROD = process.env.NODE_ENV === "production";

if (IS_PROD && !LIVE) throw new Error("Razorpay keys are required in production.");

// Step 1: create a Razorpay order for an unpaid booking the user owns.
router.post("/create-order", async (req, res) => {
  const booking = db.prepare("SELECT * FROM bookings WHERE id = ? AND user_id = ?")
    .get(int(req.body.bookingId), req.auth.userId);
  if (!booking) return res.status(404).json({ error: "Booking not found." });
  if (booking.payment_status === "paid") return res.status(409).json({ error: "This booking is already paid." });

  let orderId;
  if (LIVE) {
    const auth = Buffer.from(`${KEY_ID}:${KEY_SECRET}`).toString("base64");
    const r = await fetch("https://api.razorpay.com/v1/orders", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Basic ${auth}` },
      body: JSON.stringify({
        amount: booking.total_amount, // paise
        currency: "INR",
        receipt: booking.reference,
        notes: { booking_id: String(booking.id) },
      }),
    });
    if (!r.ok) return res.status(502).json({ error: "Could not start payment. Please try again." });
    orderId = (await r.json()).id;
  } else {
    orderId = "order_test_" + crypto.randomBytes(8).toString("hex");
  }

  db.prepare("UPDATE bookings SET razorpay_order_id = ?, updated_at = datetime('now') WHERE id = ?")
    .run(orderId, booking.id);

  res.json({
    orderId,
    amount: booking.total_amount,
    currency: "INR",
    keyId: LIVE ? KEY_ID : "test",
    testMode: !LIVE,
    booking: { id: booking.id, reference: booking.reference, name: booking.full_name, email: booking.email, phone: booking.phone },
  });
});

// Step 2: verify the payment signature, then confirm the booking.
router.post("/verify", (req, res) => {
  const { bookingId, razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body || {};
  const booking = db.prepare("SELECT * FROM bookings WHERE id = ? AND user_id = ?")
    .get(int(bookingId), req.auth.userId);
  if (!booking) return res.status(404).json({ error: "Booking not found." });
  if (booking.razorpay_order_id !== razorpay_order_id) {
    return res.status(400).json({ error: "Order mismatch." });
  }

  if (LIVE) {
    const expected = crypto
      .createHmac("sha256", KEY_SECRET)
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest("hex");
    const valid =
      expected.length === String(razorpay_signature || "").length &&
      crypto.timingSafeEqual(Buffer.from(expected), Buffer.from(String(razorpay_signature)));
    if (!valid) {
      db.prepare("UPDATE bookings SET payment_status = 'failed', updated_at = datetime('now') WHERE id = ?").run(booking.id);
      return res.status(400).json({ error: "Payment could not be verified." });
    }
  } else if (IS_PROD) {
    return res.status(500).json({ error: "Payments are not configured." });
  }

  db.prepare(`UPDATE bookings SET payment_status = 'paid', booking_status = 'confirmed',
      razorpay_payment_id = ?, updated_at = datetime('now') WHERE id = ?`)
    .run(razorpay_payment_id || "test_payment", booking.id);

  const updated = db.prepare("SELECT * FROM bookings WHERE id = ?").get(booking.id);
  res.json({ booking: updated });
});

export default router;
