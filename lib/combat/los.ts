import { cellKey } from "./distance";
import type { Coordinate } from "./types";

/**
 * Grid cells on a Bresenham line between two points (inclusive).
 * Uses integer grid coordinates; suitable for 5 ft cells.
 */
export function lineCells(from: Coordinate, to: Coordinate): Coordinate[] {
  const cells: Coordinate[] = [];
  let x0 = from.x;
  let y0 = from.y;
  const x1 = to.x;
  const y1 = to.y;
  const dx = Math.abs(x1 - x0);
  const dy = Math.abs(y1 - y0);
  const sx = x0 < x1 ? 1 : -1;
  const sy = y0 < y1 ? 1 : -1;
  let err = dx - dy;

  while (true) {
    cells.push({ x: x0, y: y0 });
    if (x0 === x1 && y0 === y1) break;
    const e2 = err * 2;
    if (e2 > -dy) {
      err -= dy;
      x0 += sx;
    }
    if (e2 < dx) {
      err += dx;
      y0 += sy;
    }
  }
  return cells;
}

/**
 * True when no full-cover obstacle lies between the two cells.
 * Origin and destination cells are ignored for blocking checks.
 */
export function hasLineOfSight(
  from: Coordinate,
  to: Coordinate,
  blocked: ReadonlySet<string>,
): boolean {
  const line = lineCells(from, to);
  for (let i = 1; i < line.length - 1; i += 1) {
    if (blocked.has(cellKey(line[i]))) return false;
  }
  return true;
}
