import { shapeFromRows, type PixelShape } from "./pixel";

/**
 * Card suits drawn as pixel art, so they sit naturally next to the pixel
 * display face (which has no suit glyphs, so browsers would otherwise swap in
 * a smooth system font). One path per suit, shared by the site (<Suit>) and
 * the generated social images. `#` is a filled pixel.
 */

const GRIDS = {
  "♠": [
    "....#....",
    "...###...",
    "..#####..",
    ".#######.",
    "#########",
    "#########",
    ".##.#.##.",
    "....#....",
    "...###...",
  ],
  "♥": [
    ".##...##.",
    "####.####",
    "#########",
    "#########",
    ".#######.",
    "..#####..",
    "...###...",
    "....#....",
  ],
  "♦": [
    "...#...",
    "..###..",
    "..###..",
    ".#####.",
    "#######",
    ".#####.",
    "..###..",
    "..###..",
    "...#...",
  ],
  "♣": [
    "...###...",
    "..#####..",
    "..#####..",
    ".##.#.##.",
    "#########",
    "#########",
    ".##.#.##.",
    "....#....",
    "...###...",
  ],
  "★": [
    "....#....",
    "...###...",
    "...###...",
    "#########",
    ".#######.",
    "..#####..",
    "..##.##..",
    ".##...##.",
    ".#.....#.",
  ],
} as const;

export type SuitSymbol = keyof typeof GRIDS;

export type SuitShape = PixelShape;

const SHAPES = Object.fromEntries(
  Object.entries(GRIDS).map(([suit, rows]) => [suit, shapeFromRows(rows)]),
) as Record<SuitSymbol, SuitShape>;

export function isSuit(value: string): value is SuitSymbol {
  return value in SHAPES;
}

/** Unknown symbols fall back to a spade. */
export function suitShape(suit: string): SuitShape {
  return isSuit(suit) ? SHAPES[suit] : SHAPES["♠"];
}
