// Logo intro: fade in over the photo, then glide into the header.
(() => {
  "use strict";
  const root = document.documentElement;
  if (!root.classList.contains("splash-on")) return;

  const q = (s) => document.querySelector(s);
  const logo = q(".splash-logo");
  const light = q(".splash-light");
  const dark = q(".splash-dark");
  const tagline = q(".splash-tagline");
  const veil = q(".splash-veil");
  const header = q("#header");
  const target = q(".header .brand-logo");
  const skipOn = ["pointerdown", "keydown", "wheel", "touchmove", "resize"];
  const running = [];
  let done = false;

  clearTimeout(window.splashFailsafe);
  try { localStorage.setItem("lmacIntro", "1"); } catch (e) { /* private mode */ }

  const finish = () => {
    if (done) return;
    done = true;
    clearTimeout(limit);
    skipOn.forEach((type) => removeEventListener(type, finish));
    root.classList.remove("splash-on");
    running.forEach((a) => a.cancel());
  };
  const limit = setTimeout(finish, 4500);
  skipOn.forEach((type) => addEventListener(type, finish, { passive: true }));

  const play = (el, frames, delay, duration, easing = "ease") => {
    const a = el.animate(frames, { delay, duration, easing, fill: "forwards" });
    running.push(a);
    return a;
  };
  const show = [{ opacity: 0 }, { opacity: 1 }];
  const hide = [{ opacity: 1 }, { opacity: 0 }];

  const start = () => {
    if (done) return;
    if (scrollY > 10) return finish();
    const from = logo.getBoundingClientRect();
    const to = target.getBoundingClientRect();
    const move = `translate(${to.left - from.left}px, ${to.top - from.top}px) scale(${to.width / from.width})`;
    // Pin to the measured spot so the move is a single clean transform.
    logo.style.cssText = `left:${from.left}px;top:${from.top}px;width:${from.width}px;transform:none`;

    play(logo, show, 0, 450);
    play(tagline, hide, 850, 250);
    play(header, show, 950, 300);
    const glide = play(logo, [{ transform: "none" }, { transform: move }], 1100, 700, "cubic-bezier(.65,0,.25,1)");
    play(veil, hide, 1100, 700);
    play(dark, show, 1550, 200);
    play(light, hide, 1620, 180);
    glide.finished.then(finish, () => {});
  };

  Promise.all([light, dark, tagline, target].map((img) => img.decode().catch(() => {}))).then(start);
})();
