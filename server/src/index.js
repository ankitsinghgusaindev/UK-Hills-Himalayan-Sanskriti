import "dotenv/config";
import express from "express";
import cookieParser from "cookie-parser";
import cors from "cors";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { seedTreks, seedAdmin } from "./seed.js";
import authRoutes from "./routes/auth.js";
import trekRoutes from "./routes/treks.js";
import bookingRoutes from "./routes/bookings.js";
import paymentRoutes from "./routes/payments.js";
import adminRoutes from "./routes/admin.js";

const app = express();
const PORT = process.env.PORT || 4000;
const IS_PROD = process.env.NODE_ENV === "production";

app.set("trust proxy", 1); // required behind Render / Railway / Nginx for secure cookies
app.use(express.json({ limit: "100kb" }));
app.use(cookieParser());
app.use(cors({
  origin: process.env.CLIENT_ORIGIN || "http://localhost:5173",
  credentials: true, // allow the session cookie across origins in dev
}));

app.get("/api/health", (req, res) => res.json({ ok: true }));
app.use("/api/auth", authRoutes);
app.use("/api/treks", trekRoutes);
app.use("/api/bookings", bookingRoutes);
app.use("/api/payments", paymentRoutes);
app.use("/api/admin", adminRoutes);

app.use("/api", (req, res) => res.status(404).json({ error: "Not found." }));

// In production, the same server also serves the built React app (one deployable unit).
const here = path.dirname(fileURLToPath(import.meta.url));
const distDir = path.join(here, "../../dist");
if (IS_PROD && fs.existsSync(distDir)) {
  app.use(express.static(distDir));
  app.get(/^\/(?!api).*/, (req, res) => res.sendFile(path.join(distDir, "index.html")));
}

// Generic error handler so stack traces never reach the client.
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: "Something went wrong. Please try again." });
});

seedTreks();
await seedAdmin();

app.listen(PORT, () => console.log(`UK Hills API running on port ${PORT}`));
