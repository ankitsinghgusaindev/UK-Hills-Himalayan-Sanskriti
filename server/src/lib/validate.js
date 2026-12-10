export const isEmail = (v) => typeof v === "string" && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
export const isPhone = (v) => typeof v === "string" && /^[+0-9 ()-]{7,20}$/.test(v);
export const isDate = (v) => typeof v === "string" && /^\d{4}-\d{2}-\d{2}$/.test(v) && !isNaN(Date.parse(v));
export const str = (v, max = 500) => (typeof v === "string" ? v.trim().slice(0, max) : "");
export const int = (v, min = 0, max = 1000) => {
  const n = parseInt(v, 10);
  return Number.isFinite(n) ? Math.min(Math.max(n, min), max) : min;
};
