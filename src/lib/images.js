// Image lookup from the bundled assets. Vite resolves these to hashed URLs at build time.
const trekImages = import.meta.glob("../assets/Images/*.webp", {
  eager: true,
  query: "?url",
  import: "default",
});
const rootImages = import.meta.glob("../assets/*.{jpg,png}", {
  eager: true,
  query: "?url",
  import: "default",
});

const clean = (s) => s.toLowerCase().replace(/[^a-z]/g, "");

const trekIndex = Object.entries(trekImages).map(([path, url]) => {
  const name = path
    .split("/")
    .pop()
    .replace(/\.webp$/, "");
  return { key: clean(name.replace(/_/g, " ")), url };
});

// Finds a photo for a trek by matching its name, e.g. "Kedarkantha Trek" -> Kedarkantha.webp.
export function trekImage(title = "") {
  const t = clean(title);
  let best = null;
  for (const item of trekIndex) {
    if (
      item.key &&
      t.includes(item.key) &&
      (!best || item.key.length > best.key.length)
    )
      best = item;
  }
  return best?.url || trekIndex[0]?.url;
}

// Adventure photos are stored by file name in adventures.json.
export function assetImage(fileName) {
  const hit = Object.entries(rootImages).find(([p]) =>
    p.endsWith("/" + fileName),
  );
  return hit ? hit[1] : undefined;
}

export const heroImage = () =>
  trekImages["../assets/Images/Kedarkantha.webp"] || trekIndex[0]?.url;
