import { forwardRef, useEffect, useState } from 'react';
import { H, W, layout } from '../lib/layout.js';
import { DPR, draw } from '../lib/draw.js';

/** Canvas that lays out and draws the cloud. Reports hover info through onHover. */
const Cloud = forwardRef(function Cloud({ words, font, orient, shape, seed, palette, onPlaced, onHover }, ref) {
  const [placed, setPlaced] = useState([]);
  const [themeTick, setThemeTick] = useState(0);

  // Layout: wait for the font so measurements are right.
  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        await document.fonts.load(`700 24px "${font}"`, 'Aa');
      } catch {
        /* fall back to whatever is available */
      }
      if (cancelled) return;
      const result = layout(words, { font, orient, shape, seed });
      setPlaced(result);
      onPlaced?.(result.length);
    })();
    return () => {
      cancelled = true;
    };
  }, [words, font, orient, shape, seed]); // eslint-disable-line react-hooks/exhaustive-deps

  // Redraw when the layout, palette or theme changes.
  useEffect(() => {
    if (ref.current) draw(ref.current, placed, { font, palette });
  }, [placed, font, palette, themeTick, ref]);

  // Follow light/dark changes.
  useEffect(() => {
    const bump = () => setTimeout(() => setThemeTick((n) => n + 1), 0);
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    mq.addEventListener('change', bump);
    const mo = new MutationObserver(bump);
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    return () => {
      mq.removeEventListener('change', bump);
      mo.disconnect();
    };
  }, []);

  const handleMove = (e) => {
    const r = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - r.left) / r.width) * W;
    const y = ((e.clientY - r.top) / r.height) * H;
    const hit = placed.find((p) => Math.abs(x - p.x) <= p.bw / 2 && Math.abs(y - p.y) <= p.bh / 2);
    e.currentTarget.style.cursor = hit ? 'pointer' : 'default';
    onHover?.(hit || null);
  };

  return (
    <canvas
      ref={ref}
      width={W * DPR}
      height={H * DPR}
      role="img"
      aria-label="Word cloud image"
      onMouseMove={handleMove}
      onMouseLeave={() => onHover?.(null)}
    />
  );
});

export default Cloud;
