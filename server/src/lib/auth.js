import jwt from "jsonwebtoken";

export const COOKIE_NAME = "uk_hills_token";
const SECRET = process.env.JWT_SECRET || "dev-only-secret-change-me";

if (process.env.NODE_ENV === "production" && SECRET === "dev-only-secret-change-me") {
  throw new Error("Set JWT_SECRET in production.");
}

export function signToken(user) {
  return jwt.sign({ sub: user.id, role: user.role }, SECRET, { expiresIn: "7d" });
}

export function cookieOptions() {
  const prod = process.env.NODE_ENV === "production";
  return {
    httpOnly: true,
    sameSite: prod ? "none" : "lax", // "none" lets a separate frontend domain send the cookie
    secure: prod,
    maxAge: 7 * 24 * 60 * 60 * 1000,
    path: "/",
  };
}

// Requires a logged-in user (customer or admin).
export function requireAuth(req, res, next) {
  const token = req.cookies?.[COOKIE_NAME];
  if (!token) return res.status(401).json({ error: "Please log in to continue." });
  try {
    const payload = jwt.verify(token, SECRET);
    req.auth = { userId: payload.sub, role: payload.role };
    next();
  } catch {
    res.status(401).json({ error: "Your session has expired. Please log in again." });
  }
}

// Requires the admin role. Use after requireAuth-equivalent check.
export function requireAdmin(req, res, next) {
  requireAuth(req, res, () => {
    if (req.auth.role !== "admin") {
      return res.status(403).json({ error: "Admins only." });
    }
    next();
  });
}
