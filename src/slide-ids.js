// Slide identifiers shared by the browser and the build scripts (no imports).

export const slideSlug = title => String(title).toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 60) || "slide";

// Stable ids: the title slug, numbered if a title repeats within the deck.
export function withIds(slides) {
  const seen = new Map();
  return slides.map(slide => {
    const base = slideSlug(slide.t);
    const n = (seen.get(base) ?? 0) + 1;
    seen.set(base, n);
    return { ...slide, id: n === 1 ? base : base + "-" + n };
  });
}
