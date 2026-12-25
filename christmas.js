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

  let frame = 0;
  if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
    const ctx = canvas.getContext("2d");
    let w, h, flakes;
    const resize = () => {
      w = canvas.width = innerWidth;
      h = canvas.height = innerHeight;
      flakes = Array.from({ length: Math.min(110, Math.round(w / 12)) }, () => ({
        x: Math.random() * w, y: Math.random() * h,
        r: 1 + Math.random() * 2.2, s: 0.25 + Math.random() * 0.7, p: Math.random() * 6.3
      }));
    };
    resize();
    addEventListener("resize", resize);
    const draw = () => {
      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = "rgba(255,255,255,.85)";
      ctx.shadowColor = "rgba(60,80,100,.45)";
      ctx.shadowBlur = 3;
      for (const f of flakes) {
        f.y += f.s; f.p += 0.01; f.x += Math.sin(f.p) * 0.3;
        if (f.y > h + 4) { f.y = -4; f.x = Math.random() * w; }
        ctx.beginPath(); ctx.arc(f.x, f.y, f.r, 0, 6.3); ctx.fill();
      }
      frame = requestAnimationFrame(draw);
    };
    draw();
  }

  // Remove it from pages left open past midnight.
  const watch = setInterval(() => {
    if (isDay()) return;
    cancelAnimationFrame(frame); clearInterval(watch); clearTimeout(fade);
    layer.remove(); note.remove();
  }, 60000);
})();
