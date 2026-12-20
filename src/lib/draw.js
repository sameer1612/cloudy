import { W, H } from './layout.js';

export const DPR = 2;

export const PALETTES = {
  Lagoon: ['#1b998b', '#2e86ab', '#5bc0be', '#4f8fc0', '#7fc8e0', '#3fb08f'],
  Ember: ['#e4572e', '#f3a712', '#d1495b', '#e98a3c', '#c8553d', '#f0c05a'],
  Orchard: ['#6a994e', '#d0524f', '#f2a541', '#8cb369', '#b5539b', '#a7c957'],
  Mono: null, // uses theme colours
};

const cssVar = (n) => getComputedStyle(document.documentElement).getPropertyValue(n).trim();

export function draw(canvas, placed, { font, palette }) {
  const ctx = canvas.getContext('2d');
  ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  ctx.fillStyle = cssVar('--card') || '#fff';
  ctx.fillRect(0, 0, W, H);
  const colors = PALETTES[palette] || [cssVar('--foreground'), cssVar('--primary'), cssVar('--muted-foreground')];
  for (const p of placed) {
    ctx.save();
    ctx.font = `700 ${p.size}px "${font}"`;
    ctx.fillStyle = colors[p.ci % colors.length];
    ctx.textBaseline = 'alphabetic';
    ctx.translate(p.x, p.y);
    if (p.rot) ctx.rotate(-Math.PI / 2);
    ctx.fillText(p.text, -p.tw / 2, (p.asc - p.desc) / 2);
    ctx.restore();
  }
}
