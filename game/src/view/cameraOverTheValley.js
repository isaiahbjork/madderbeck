// The camera: where in the valley the map window looks and how close. World px are 16 a tile;
// the map window is 616 x 426 logical px inside the 768 x 480 frame.
import { TILE } from '../art/kit.js';

export const MAP_W = 616, MAP_H = 426;

export function newCamera(world) {
  return { x: 10 * TILE, y: 4 * TILE, zoom: 1.5, worldW: world.W * TILE, worldH: world.H * TILE };
}

export function keepInBounds(cam) {
  cam.zoom = Math.max(MAP_W / cam.worldW, Math.min(3, cam.zoom));
  const vw = MAP_W / cam.zoom, vh = MAP_H / cam.zoom;
  cam.x = Math.max(0, Math.min(cam.worldW - vw, cam.x));
  cam.y = Math.max(0, Math.min(cam.worldH - vh, cam.y));
}

export function lookAtTile(cam, tx, ty) {
  cam.x = tx * TILE - MAP_W / cam.zoom / 2;
  cam.y = ty * TILE - MAP_H / cam.zoom / 2;
  keepInBounds(cam);
}

export function worldToScreen(cam, tx, ty) {
  return { x: (tx * TILE - cam.x) * cam.zoom, y: (ty * TILE - cam.y) * cam.zoom };
}

export function screenToTile(cam, sx, sy) {
  return { x: (sx / cam.zoom + cam.x) / TILE, y: (sy / cam.zoom + cam.y) / TILE };
}

export function zoomAbout(cam, sx, sy, factor) {
  const before = screenToTile(cam, sx, sy);
  cam.zoom *= factor;
  keepInBounds(cam);
  const after = screenToTile(cam, sx, sy);
  cam.x += (before.x - after.x) * TILE;
  cam.y += (before.y - after.y) * TILE;
  keepInBounds(cam);
}

// The tiles the camera can see (with a margin), for culling trees and folk.
export function visibleTiles(cam, margin = 2) {
  return {
    x0: cam.x / TILE - margin, y0: cam.y / TILE - margin,
    x1: (cam.x + MAP_W / cam.zoom) / TILE + margin, y1: (cam.y + MAP_H / cam.zoom) / TILE + margin,
  };
}
