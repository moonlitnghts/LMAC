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
  const skipOn = ["pointerdown", "keydown", "wheel", "touchmove"];
  const running = [];
  let done = false;

  clearTimeout(window.splashFailsafe);
  try { localStorage.setItem("lmacIntro", "1"); } catch (e) { /* private mode */ }

  const finish = () => {
    if (done) return;
    done = true;
    clearTimeout(limit);
    skipOn.forEach((type) => removeEventListener(type, finish));
    removeEventListener("resize", finish);
    root.classList.remove("splash-on");
    running.forEach((a) => a.cancel());
  };
  let limit = setTimeout(finish, 8000);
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
    clearTimeout(limit);
    limit = setTimeout(finish, 4500);
    play(logo, show, 0, 450);
    play(tagline, hide, 850, 250);
    play(header, show, 950, 300);
    // Measure only when the move begins, after the phone's layout has settled.
    play(logo, show, 1100, 1).finished.then(glideToHeader, () => {});
  };

  const glideToHeader = () => {
    if (done) return;
    const from = logo.getBoundingClientRect();
    const to = target.getBoundingClientRect();
    // The header logo belongs on the left. If it isn't there, skip the move.
    // Only fly if the numbers make sense: a smaller logo, at the top left.
    if (!to.width || to.left < 0 || to.left > root.clientWidth / 3 || to.top > 160 || to.width > from.width * 0.8) return finish();
    // Turning the phone mid-flight ends the intro.
    addEventListener("resize", finish);
    const centre = "translate(-50%, -50%)";
    const move = `${centre} translate(${to.left - from.left}px, ${to.top - from.top}px) scale(${to.width / from.width})`;
    const glide = play(logo, [{ opacity: 1, transform: centre }, { opacity: 1, transform: move }], 0, 700, "cubic-bezier(.65,0,.25,1)");
    play(veil, hide, 0, 700);
    play(dark, show, 450, 200);
    play(light, hide, 520, 180);
    glide.finished.then(finish, () => {});
  };

  // An in-app launch can resize the page while it opens. Wait until the
  // screen is visible and its size has held still before starting.
  const whenSettled = (then) => {
    let last = "";
    let since = performance.now();
    const check = (now) => {
      if (done) return;
      const size = `${innerWidth}x${innerHeight}`;
      if (size !== last || document.visibilityState !== "visible") { last = size; since = now; }
      if (now - since >= 300) then();
      else requestAnimationFrame(check);
    };
    requestAnimationFrame(check);
  };

  Promise.all([light, dark, tagline, target].map((img) => img.decode().catch(() => {})))
    .then(() => whenSettled(start));
})();
