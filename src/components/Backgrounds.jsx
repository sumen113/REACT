import { useEffect, useRef } from "react";

// A few simple interactive backgrounds drawn on a 2D canvas. Each one is a
// small object with start(w, h), tick(ctx, w, h, dt, pointer, t) and an
// optional press(x, y). The colour comes from the theme (--text).

const ink = () =>
  getComputedStyle(document.documentElement).getPropertyValue("--text").trim() ||
  "#3fbf55";

const rgba = (hex, a) => {
  let h = hex.replace(/^#/, "");
  if (h.length === 3) h = h.replace(/./g, (c) => c + c);
  const n = parseInt(h, 16);
  if (Number.isNaN(n)) return `rgba(63,191,85,${a})`;
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`;
};

const rand = (a, b) => a + Math.random() * (b - a);

// dots joined by lines when they get close; the cursor joins in and pulls them
const network = () => {
  let dots = [];
  return {
    start(w, h) {
      const n = Math.min(110, Math.round((w * h) / 15000));
      dots = Array.from({ length: n }, () => ({
        x: rand(0, w),
        y: rand(0, h),
        vx: rand(-0.25, 0.25),
        vy: rand(-0.25, 0.25),
      }));
    },
    tick(ctx, w, h, dt, p, c) {
      const link = Math.min(150, Math.max(90, w / 10));
      const nodes = p.on ? [...dots, { x: p.x, y: p.y, cursor: true }] : dots;
      for (const d of dots) {
        d.x += d.vx * dt * 0.06;
        d.y += d.vy * dt * 0.06;
        if (d.x < 0 || d.x > w) d.vx *= -1;
        if (d.y < 0 || d.y > h) d.vy *= -1;
        if (p.on) {
          const dx = p.x - d.x;
          const dy = p.y - d.y;
          const dist = Math.hypot(dx, dy);
          if (dist < 220 && dist > 1) {
            d.x += (dx / dist) * dt * 0.018;
            d.y += (dy / dist) * dt * 0.018;
          }
        }
      }
      ctx.lineWidth = 1;
      for (let i = 0; i < nodes.length; i++) {
        for (let j = i + 1; j < nodes.length; j++) {
          const a = nodes[i];
          const b = nodes[j];
          const dist = Math.hypot(a.x - b.x, a.y - b.y);
          const reach = a.cursor || b.cursor ? link * 1.5 : link;
          if (dist < reach) {
            ctx.strokeStyle = rgba(c, (1 - dist / reach) * 0.55);
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.stroke();
          }
        }
      }
      ctx.fillStyle = rgba(c, 0.85);
      for (const d of dots) {
        ctx.beginPath();
        ctx.arc(d.x, d.y, 2, 0, 6.283);
        ctx.fill();
      }
    },
  };
};

// a grid of dots that get pushed away from the cursor and spring back
const grid = () => {
  let dots = [];
  let gap = 34;
  return {
    start(w, h) {
      gap = w < 600 ? 28 : 34;
      dots = [];
      for (let y = gap / 2; y < h + gap; y += gap) {
        for (let x = gap / 2; x < w + gap; x += gap) {
          dots.push({ hx: x, hy: y, x, y, vx: 0, vy: 0 });
        }
      }
    },
    tick(ctx, w, h, dt, p, c) {
      const k = Math.min(dt, 40) / 16;
      for (const d of dots) {
        if (p.on) {
          const dx = d.x - p.x;
          const dy = d.y - p.y;
          const dist = Math.hypot(dx, dy);
          if (dist < 130 && dist > 0.5) {
            const f = (1 - dist / 130) * 3.2 * k;
            d.vx += (dx / dist) * f;
            d.vy += (dy / dist) * f;
          }
        }
        d.vx += (d.hx - d.x) * 0.06 * k;
        d.vy += (d.hy - d.y) * 0.06 * k;
        d.vx *= 0.82;
        d.vy *= 0.82;
        d.x += d.vx * k;
        d.y += d.vy * k;
        const off = Math.hypot(d.x - d.hx, d.y - d.hy);
        ctx.fillStyle = rgba(c, Math.min(0.9, 0.3 + off / 40));
        ctx.beginPath();
        ctx.arc(d.x, d.y, 1.6 + Math.min(off / 18, 2.2), 0, 6.283);
        ctx.fill();
      }
    },
  };
};

// rings that spread out from the cursor as it moves, and from every click
const ripples = () => {
  let rings = [];
  let lastX = -999;
  let lastY = -999;
  const add = (x, y, big) => rings.push({ x, y, r: 0, max: big ? 320 : 170, big });
  return {
    start() {
      rings = [];
    },
    press(x, y) {
      add(x, y, true);
    },
    tick(ctx, w, h, dt, p) {
      const c = ink();
      if (p.on && Math.hypot(p.x - lastX, p.y - lastY) > 46) {
        add(p.x, p.y, false);
        lastX = p.x;
        lastY = p.y;
      }
      rings = rings.filter((r) => r.r < r.max);
      ctx.lineWidth = 2;
      for (const r of rings) {
        r.r += dt * (r.big ? 0.22 : 0.14);
        ctx.strokeStyle = rgba(c, (1 - r.r / r.max) * 0.7);
        ctx.beginPath();
        ctx.arc(r.x, r.y, r.r, 0, 6.283);
        ctx.stroke();
      }
    },
  };
};

// stars that drift past and speed up and stretch when the cursor is near
const stars = () => {
  let list = [];
  return {
    start(w, h) {
      const n = Math.min(240, Math.round((w * h) / 7000));
      list = Array.from({ length: n }, () => ({
        x: rand(0, w),
        y: rand(0, h),
        z: rand(0.3, 1),
      }));
    },
    tick(ctx, w, h, dt, p, c) {
      ctx.lineCap = "round";
      for (const s of list) {
        let vx = -0.03 * s.z;
        let vy = 0;
        if (p.on) {
          const dx = s.x - p.x;
          const dy = s.y - p.y;
          const dist = Math.hypot(dx, dy);
          if (dist < 260 && dist > 1) {
            const f = (1 - dist / 260) * 0.35 * s.z;
            vx += (dx / dist) * f;
            vy += (dy / dist) * f;
          }
        }
        const nx = s.x + vx * dt;
        const ny = s.y + vy * dt;
        ctx.strokeStyle = rgba(c, 0.25 + s.z * 0.6);
        ctx.lineWidth = 0.8 + s.z * 1.6;
        ctx.beginPath();
        ctx.moveTo(s.x, s.y);
        ctx.lineTo(nx - vx * 6, ny - vy * 6);
        ctx.stroke();
        s.x = nx;
        s.y = ny;
        if (s.x < -10 || s.x > w + 10 || s.y < -10 || s.y > h + 10) {
          s.x = w + 5;
          s.y = rand(0, h);
        }
      }
    },
  };
};

export const BACKGROUNDS = { network, grid, ripples, stars };

export default function Background({ kind }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const make = BACKGROUNDS[kind];
    const canvas = canvasRef.current;
    if (!make || !canvas) return;
    const ctx = canvas.getContext("2d");
    const fx = make();
    const pointer = { x: 0, y: 0, on: false };
    let w = 0;
    let h = 0;
    let color = ink();
    let raf;
    let last = performance.now();

    const still = () =>
      document.documentElement.dataset.motion === "off" ||
      matchMedia("(prefers-reduced-motion: reduce)").matches;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      color = ink();
      fx.start(w, h);
    };

    const draw = (now) => {
      raf = requestAnimationFrame(draw);
      const dt = Math.min(now - last, 50);
      last = now;
      if (document.hidden) return;
      ctx.clearRect(0, 0, w, h);
      fx.tick(ctx, w, h, still() ? 0 : dt, pointer, color);
    };

    const move = (e) => {
      pointer.x = e.clientX;
      pointer.y = e.clientY;
      pointer.on = true;
    };
    const leave = () => (pointer.on = false);
    const press = (e) => fx.press && fx.press(e.clientX, e.clientY);

    resize();
    window.addEventListener("resize", resize);
    window.addEventListener("pointermove", move, { passive: true });
    window.addEventListener("pointerdown", press, { passive: true });
    document.addEventListener("mouseleave", leave);
    raf = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerdown", press);
      document.removeEventListener("mouseleave", leave);
    };
  }, [kind]);

  return <canvas ref={canvasRef} className="particles-container bg-canvas" aria-hidden="true" />;
}
