// All API calls go through here. The session lives in an httpOnly cookie,
// so the browser sends it automatically (credentials: "include").
const BASE = import.meta.env.VITE_API_BASE || "/api";

export async function api(path, { method = "GET", body } = {}) {
  const res = await fetch(`${BASE}${path}`, {
    method,
    credentials: "include",
    headers: body ? { "Content-Type": "application/json" } : {},
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || "Something went wrong. Please try again.");
  return data;
}
