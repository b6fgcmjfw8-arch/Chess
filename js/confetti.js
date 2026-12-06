// confetti.js — dependency-free canvas confetti burst.

const COLORS = ["#ff4b4b", "#ffc800", "#58cc02", "#1cb0f6", "#a560ff", "#ff86d0", "#ff9600"];

/** Rain confetti for ~`ms` milliseconds, then clean up. */
export function confetti(ms = 3200) {
  const canvas = document.createElement("canvas");
  canvas.className = "confetti";
  document.body.appendChild(canvas);
  const ctx = canvas.getContext("2d");
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const W = (canvas.width = innerWidth * dpr), H = (canvas.height = innerHeight * dpr);

  const parts = Array.from({ length: 150 }, (_, i) => ({
    x: (0.5 + (Math.random() - 0.5) * 0.3) * W,           // burst from top-center...
    y: -20 * dpr - Math.random() * H * 0.3,
    vx: (Math.random() - 0.5) * 14 * dpr,
    vy: (2 + Math.random() * 6) * dpr,
    g: (0.12 + Math.random() * 0.1) * dpr,
    w: (6 + Math.random() * 8) * dpr,
    h: (9 + Math.random() * 10) * dpr,
    r: Math.random() * Math.PI * 2,
    vr: (Math.random() - 0.5) * 0.35,
    c: COLORS[i % COLORS.length],
    flip: Math.random() * Math.PI * 2,
  }));

  const start = performance.now();
  function frame(now) {
    const t = now - start;
    ctx.clearRect(0, 0, W, H);
    let alive = false;
    for (const p of parts) {
      p.vy += p.g; p.vx *= 0.99;
      p.x += p.vx; p.y += p.vy; p.r += p.vr; p.flip += 0.15;
      if (p.y < H + 40) alive = true;
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.r);
      ctx.scale(1, Math.cos(p.flip));
      ctx.fillStyle = p.c;
      ctx.globalAlpha = t > ms - 600 ? Math.max(0, (ms - t) / 600) : 1;
      ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
      ctx.restore();
    }
    if (t < ms && alive) requestAnimationFrame(frame);
    else canvas.remove();
  }
  requestAnimationFrame(frame);
}
