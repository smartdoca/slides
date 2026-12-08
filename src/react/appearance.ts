export type ColorMode = "light" | "dark";

let sample: CanvasRenderingContext2D | null | undefined;
const cache = new Map<string, string>();

/** The canvas, SVG and HTML renderers all receive the same temporary paint. */
export function viewColor(
  color: string | undefined,
  mode: ColorMode,
  role: "text" | "surface",
) {
  if (mode !== "dark" || !color || /^(?:none|transparent|currentcolor)$/i.test(color))
    return color;
  const key = role + color;
  const cached = cache.get(key);
  if (cached) return cached;
  if (sample === undefined && typeof document !== "undefined")
    sample = document.createElement("canvas").getContext("2d");
  let normalized = color.toLowerCase();
  if (sample) {
    sample.fillStyle = "#abcdef";
    sample.fillStyle = color;
    if (sample.fillStyle === "#abcdef" && normalized !== "#abcdef") return color;
    normalized = sample.fillStyle;
  }
  const hex = /^#([a-f0-9]{3}|[a-f0-9]{6})$/i.exec(normalized)?.[1];
  const digits = hex?.length === 3 ? [...hex].map(digit => digit + digit).join("") : hex;
  const parts = digits
    ? [0, 2, 4].map(offset => parseInt(digits.slice(offset, offset + 2), 16))
    : /^rgba?\(/.test(normalized) ? normalized.match(/\d*\.?\d+/g)?.map(Number) : undefined;
  if (!parts) return color;
  const [r = 0, g = 0, b = 0, alpha = 1] = parts;
  const channels = [r, g, b];
  const low = Math.min(...channels), high = Math.max(...channels);
  const center = (low + high) / 2, halfRange = (high - low) / 2;
  const lightness = role === "text" ? Math.max(199, 244 - center * 0.2) : 82 - center * 0.23;
  const scale = halfRange ? Math.min(1, lightness / halfRange, (255 - lightness) / halfRange) : 0;
  const result = `rgba(${channels.map(channel => Math.round(lightness + (channel - center) * scale)).join(",")},${alpha})`;
  if (cache.size >= 4096) cache.clear();
  cache.set(key, result);
  return result;
}
