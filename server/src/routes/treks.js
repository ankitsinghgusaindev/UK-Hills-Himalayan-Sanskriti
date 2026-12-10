import { Router } from "express";
import db from "../lib/db.js";

const router = Router();

// Public: list active treks for the Packages page.
router.get("/", (req, res) => {
  const rows = db.prepare("SELECT * FROM treks WHERE active = 1 ORDER BY district, title").all();
  res.json({ treks: rows });
});

export default router;
