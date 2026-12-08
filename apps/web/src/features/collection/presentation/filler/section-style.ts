import type { CSSProperties } from "react";

/** The colour of a section (1 to 8), as CSS: a soft band behind its title with the series colour as its edge, and the plain edge for a list row or dot. Tokens live in `globals.css`. */
export const bandStyle = (hue: number): CSSProperties => ({ background: `var(--sec-${hue}-bg)`, color: "var(--sec-text)", borderInlineStart: `6px solid var(--viz-${hue})` });
export const edgeStyle = (hue: number): CSSProperties => ({ borderInlineStartColor: `var(--viz-${hue})` });
export const dotStyle = (hue: number): CSSProperties => ({ background: `var(--viz-${hue})` });
