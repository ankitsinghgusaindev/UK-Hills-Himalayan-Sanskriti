import { api } from "./api";

const loadScript = (src) =>
  new Promise((resolve, reject) => {
    if (document.querySelector(`script[src="${src}"]`)) return resolve();
    const s = document.createElement("script");
    s.src = src;
    s.onload = resolve;
    s.onerror = () => reject(new Error("Could not load the payment gateway."));
    document.body.appendChild(s);
  });

// Starts payment for a booking and resolves with the confirmed booking.
export async function payForBooking(bookingId) {
  const order = await api("/payments/create-order", { method: "POST", body: { bookingId } });

  // Local development without Razorpay keys: confirm instantly, no money moves.
  if (order.testMode) {
    const v = await api("/payments/verify", {
      method: "POST",
      body: { bookingId, razorpay_order_id: order.orderId, razorpay_payment_id: "test_" + Date.now(), razorpay_signature: "test" },
    });
    return v.booking;
  }

  await loadScript("https://checkout.razorpay.com/v1/checkout.js");
  return new Promise((resolve, reject) => {
    const rzp = new window.Razorpay({
      key: order.keyId,
      amount: order.amount,
      currency: order.currency,
      order_id: order.orderId,
      name: "UK Hills",
      description: `Booking ${order.booking.reference}`,
      prefill: { name: order.booking.name, email: order.booking.email, contact: order.booking.phone },
      theme: { color: "#00c3ff" },
      handler: async (r) => {
        try {
          const v = await api("/payments/verify", {
            method: "POST",
            body: {
              bookingId,
              razorpay_order_id: r.razorpay_order_id,
              razorpay_payment_id: r.razorpay_payment_id,
              razorpay_signature: r.razorpay_signature,
            },
          });
          resolve(v.booking);
        } catch (e) {
          reject(e);
        }
      },
      modal: { ondismiss: () => reject(new Error("Payment was cancelled. Your booking is saved; you can pay from My Trips.")) },
    });
    rzp.open();
  });
}
