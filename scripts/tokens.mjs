const formats = {
  color: /^#[0-9a-f]{6}$/i,
  dimension: /^(?:\d+|\d*\.\d+)(px|rem)$/,
  duration: /^\d+ms$/,
  font: /^[a-z ,_-]+$/i,
  keyword: /^(none|ease-out)$/,
};
export function resolve(...groups) {
  const values = new Map();
  for (const group of groups)
    for (const [type, entries] of Object.entries(group))
      for (const [key, value] of Object.entries(entries)) {
        if (!/^[a-z][a-z0-9-]*$/.test(key) || values.has(key))
          throw Error("duplicate or invalid " + key);
        values.set(key, { type, value });
      }
  function visit(key, path = []) {
    if (path.includes(key)) throw Error("cycle " + key);
    const item = values.get(key);
    if (!item) throw Error("unknown " + key);
    const { type, value } = item;
    const ref = typeof value === "string" && value.match(/^\{(.+)\}$/);
    if (ref) {
      const result = visit(ref[1], [...path, key]);
      if (values.get(ref[1]).type !== type) throw Error("type " + key);
      return result;
    }
    if (
      !(type === "number"
        ? Number.isFinite(value)
        : typeof value === "string" &&
          Object.hasOwn(formats, type) &&
          formats[type].test(value))
    )
      throw Error("type " + key);
    return value;
  }
  return Object.fromEntries([...values.keys()].map((k) => [k, visit(k)]));
}
const rgb = (h) =>
  h
    .slice(1)
    .match(/../g)
    .map((x) => parseInt(x, 16));
const lum = (h) =>
  rgb(h).reduce(
    (s, v, i) =>
      s +
      [0.2126, 0.7152, 0.0722][i] *
        (v / 255 <= 0.04045 ? v / 3294.6 : ((v / 255 + 0.055) / 1.055) ** 2.4),
    0.05,
  );
export const ratio = (a, b) =>
  Math.max(lum(a), lum(b)) / Math.min(lum(a), lum(b));
export function mix(a, b, t) {
  return (
    "#" +
    rgb(a)
      .map((x, i) =>
        Math.round(x * (1 - t) + rgb(b)[i] * t)
          .toString(16)
          .padStart(2, "0"),
      )
      .join("")
  );
}
export function palette(base, t, dark) {
  resolve({ color: { base } });
  const target = dark ? t.white : t.black;
  // Without a hue, a dark base vanishes on a dark page, so a grey brand takes the text color of each theme.
  const ink = new Set(rgb(base)).size > 1 ? base : t.text;
  const subtle = mix(t.bg, ink, 0.08),
    selected = mix(t.bg, ink, 0.14);
  const backgrounds = [t.bg, t.canvas, t.surface, t.raised, subtle, selected];
  let fg = ink;
  for (
    let i = 1;
    i <= 100 && backgrounds.some((bg) => ratio(fg, bg) < 4.5);
    i++
  )
    fg = mix(ink, target, i / 100);
  const brand = {
    base,
    foreground: fg,
    hover: mix(fg, target, 0.18),
    active: mix(fg, target, 0.35),
    focus: fg,
    selected,
    subtle,
    disabled: mix(ink, t.bg, 0.6),
  };
  for (const bg of backgrounds)
    for (const c of [fg, brand.hover, brand.active, t.text])
      if (ratio(c, bg) < 4.5) throw Error("contrast " + c);
  return brand;
}
