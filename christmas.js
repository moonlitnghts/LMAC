// Christmas overlay: shows only on December 25, 2026 (Maine time).
// Preview on any day by adding ?christmas to the page address.
(() => {
  "use strict";
  const today = new Intl.DateTimeFormat("en-CA", { timeZone: "America/New_York", year: "numeric", month: "2-digit", day: "2-digit" });
  const preview = new URLSearchParams(location.search).has("christmas");
  const isDay = () => preview || today.format(new Date()) === "2026-12-25";
  if (!isDay()) return;

  const layer = document.createElement("div");
  layer.setAttribute("aria-hidden", "true");
  layer.style.cssText = "position:fixed;inset:0;pointer-events:none;z-index:9999;overflow:hidden";

  const canvas = document.createElement("canvas");
  canvas.style.cssText = "width:100%;height:100%;display:block";
  layer.appendChild(canvas);

  const colors = ["#ffd58a", "#c8493a", "#ffd58a", "#5f8f6b"];
  const lights = document.createElement("div");
  lights.style.cssText = "position:absolute;top:0;left:0;right:0;display:flex;justify-content:space-between;border-top:1px solid #263a32;padding:0 8px";
  const count = Math.min(48, Math.ceil(innerWidth / 34));
  for (let i = 0; i < count; i++) {
    const b = document.createElement("span");
    const c = colors[i % colors.length];
    b.style.cssText = `width:6px;height:9px;border-radius:50%;background:${c};box-shadow:0 0 8px 2px ${c}88;margin-top:${i % 2 ? 4 : 1}px`;
    lights.appendChild(b);
  }
  layer.appendChild(lights);

  const note = document.createElement("div");
  note.textContent = "Merry Christmas from LMAC Customs";
  note.style.cssText = "position:fixed;left:50%;bottom:calc(16px + env(safe-area-inset-bottom,0px));transform:translateX(-50%);z-index:9999;pointer-events:none;white-space:nowrap;background:#263a32;color:#fbf6ea;border:1px solid #d9b56c;border-radius:999px;padding:9px 20px;font:400 clamp(14px,3.8vw,18px) Italiana,Georgia,serif;letter-spacing:.04em;box-shadow:0 4px 18px #0004;transition:opacity 1s";

  document.body.append(layer, note);
  const fade = setTimeout(() => { note.style.opacity = "0"; }, 8000);

  // Snow. Gentler for visitors who ask for reduced motion, and anyone can switch it off.
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const ctx = canvas.getContext("2d");
  // Draw one soft flake once and reuse it: much faster on phones than blurring each frame.
  const sprite = document.createElement("canvas");
  sprite.width = sprite.height = 32;
  const sc = sprite.getContext("2d");
  const glow = sc.createRadialGradient(16, 16, 0, 16, 16, 16);
  glow.addColorStop(0, "rgba(255,255,255,1)");
  glow.addColorStop(0.45, "rgba(255,255,255,.95)");
  glow.addColorStop(0.65, "rgba(95,120,145,.45)");
  glow.addColorStop(1, "rgba(95,120,145,0)");
  sc.fillStyle = glow;
  sc.fillRect(0, 0, 32, 32);

  let frame = 0, last = 0, w = 0, h = 0, flakes = [];
  const resize = () => {
    const newWidth = canvas.clientWidth !== w;
    w = canvas.width = canvas.clientWidth;
    h = canvas.height = canvas.clientHeight;
    // Phone address bars change only the height, so keep the same flakes then.
    if (!newWidth) return;
    const n = Math.round(Math.min(180, w / 9) * (calm ? 0.5 : 1));
    flakes = Array.from({ length: n }, () => ({
      x: Math.random() * w, y: Math.random() * h,
      r: 1.8 + Math.random() * 2.8, s: 0.4 + Math.random() * 0.7, p: Math.random() * 6.3
    }));
  };
  const draw = (now) => {
    // Move by elapsed time so the speed stays even if frames are dropped.
    const step = Math.min((now - (last || now)) / 16.7, 3) * (calm ? 0.5 : 1);
    last = now;
    ctx.clearRect(0, 0, w, h);
    for (const f of flakes) {
      f.y += f.s * step; f.p += 0.01 * step; f.x += Math.sin(f.p) * 0.3 * step;
      if (f.y > h + 6) { f.y = -6; f.x = Math.random() * w; }
      ctx.drawImage(sprite, f.x - f.r, f.y - f.r, f.r * 2, f.r * 2);
    }
    frame = requestAnimationFrame(draw);
  };

  const stop = document.createElement("button");
  stop.type = "button";
  stop.textContent = "Stop snow";
  stop.style.cssText = "position:fixed;right:10px;bottom:calc(64px + env(safe-area-inset-bottom,0px));z-index:9999;background:#263a32cc;color:#fbf6ea;border:0;border-radius:999px;padding:6px 12px;font:12px 'DM Sans',sans-serif;cursor:pointer";
  stop.onclick = () => { cancelAnimationFrame(frame); canvas.remove(); stop.remove(); };

  const start = () => {
    if (!layer.isConnected) return;
    resize();
    addEventListener("resize", resize);
    document.body.appendChild(stop);
    frame = requestAnimationFrame(draw);
  };
  // Wait for the photos to load first so the snow starts smoothly.
  if (document.readyState === "complete") start();
  else addEventListener("load", start, { once: true });

  // Remove it from pages left open past midnight.
  const watch = setInterval(() => {
    if (isDay()) return;
    cancelAnimationFrame(frame); clearInterval(watch); clearTimeout(fade);
    layer.remove(); note.remove(); stop.remove();
  }, 60000);
})();
