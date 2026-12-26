/* Adds the animated scene to the home hero. Does not touch app data or logic. */
(function () {
  const app = document.getElementById("app");
  const still = window.matchMedia("(prefers-reduced-motion: reduce)");

  function gear(cx, cy, r, teeth, dur, dir, offset) {
    let d = "";
    const step = (Math.PI * 2) / teeth;
    for (let i = 0; i < teeth; i++) {
      [[0, r - 9], [0.18, r + 8], [0.48, r + 8], [0.66, r - 9]].forEach(([f, rr], k) => {
        const a = (i + f) * step;
        d += (i || k ? "L" : "M") + (rr * Math.cos(a)).toFixed(1) + " " + (rr * Math.sin(a)).toFixed(1);
      });
    }
    d += "Z";
    const hole = `<circle r="${r * 0.36}" fill="#d9d5ea"/><circle r="${r * 0.14}" fill="#fff"/>`;
    const spin = still.matches ? "" :
      `<animateTransform attributeName="transform" type="rotate" from="${offset}" to="${offset + 360 * dir}" dur="${dur}s" repeatCount="indefinite"/>`;
    return `<g transform="translate(${cx} ${cy})">
      <path d="${d}" transform="translate(10 14) rotate(${offset})" fill="#8b84b4" opacity=".28"/>
      <g transform="rotate(${offset})">${spin}<path d="${d}" fill="url(#hmPearl)" stroke="#fff" stroke-width="2"/>${hole}</g></g>`;
  }

  const TRACK = "M330 -60 C250 80 420 110 390 200 C360 290 190 250 200 350 C212 462 450 470 470 355 C488 250 340 215 390 200 C470 176 540 130 660 20";

  function scene() {
    return `<svg viewBox="0 0 640 440" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs>
        <linearGradient id="hmPearl" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#cdc8e0"/></linearGradient>
        <linearGradient id="hmGold" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff1b8"/><stop offset=".5" stop-color="#e7ac36"/><stop offset="1" stop-color="#9a6410"/></linearGradient>
        <filter id="hmBlur" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="14"/></filter>
      </defs>
      <g class="hm-world">
        <path d="${TRACK}" fill="none" stroke="#a855f7" stroke-width="54" opacity=".5" filter="url(#hmBlur)">
          ${still.matches ? "" : '<animate attributeName="opacity" values=".25;.7;.25" dur="5s" repeatCount="indefinite"/>'}
        </path>
        <path d="${TRACK}" transform="translate(14 18)" fill="none" stroke="#7d76a8" stroke-width="44" opacity=".22"/>
        <path d="${TRACK}" fill="none" stroke="#fff" stroke-width="46"/>
        <path class="hm-track" d="${TRACK}" fill="none" stroke="#d6d1e8" stroke-width="22"/>
        ${gear(512, 108, 56, 14, 14, 1, 0)}
        ${gear(590, 182, 38, 10, 10, -1, 9)}
        ${gear(105, 250, 46, 12, 12, -1, 4)}
        <g class="hm-coin" transform="translate(390 200)">
          <ellipse cx="14" cy="6" rx="28" ry="9" fill="#5b5488" opacity=".3"/>
          <g class="hm-face" transform="translate(0 -26)">
            <circle r="28" fill="url(#hmGold)"/><circle r="19" fill="none" stroke="#fff3c4" stroke-width="3"/>
            <path d="M-19 0H19M0 -19V19" stroke="#b77a18" stroke-width="3"/>
          </g>
        </g>
      </g></svg>`;
  }

  let frame = 0;
  function mount() {
    const card = app.querySelector(".hero-card");
    if (!card || card.querySelector(".hero-stage")) return;
    cancelAnimationFrame(frame);
    const stage = document.createElement("div");
    stage.className = "hero-stage";
    stage.innerHTML = scene();
    card.prepend(stage);
    if (still.matches) return;

    const track = stage.querySelector(".hm-track");
    const coin = stage.querySelector(".hm-coin");
    const face = stage.querySelector(".hm-face");
    const world = stage.querySelector(".hm-world");
    const len = track.getTotalLength();
    let tx = 0, ty = 0, x = 0, y = 0, visible = true;

    new IntersectionObserver(([e]) => (visible = e.isIntersecting)).observe(card);
    card.addEventListener("pointermove", (e) => {
      const r = card.getBoundingClientRect();
      tx = ((e.clientX - r.left) / r.width - 0.5) * -16;
      ty = ((e.clientY - r.top) / r.height - 0.5) * -12;
    });
    card.addEventListener("pointerleave", () => (tx = ty = 0));

    (function tick(t) {
      if (!stage.isConnected) return;
      if (visible) {
        const p = track.getPointAtLength((((t || 0) / 9000) % 1) * len);
        coin.setAttribute("transform", `translate(${p.x} ${p.y})`);
        const turn = Math.cos((t || 0) / 320);
        face.setAttribute("transform", `translate(0 -26) scale(${0.3 + 0.7 * Math.abs(turn)} 1)`);
        x += (tx - x) * 0.06; y += (ty - y) * 0.06;
        world.setAttribute("transform", `translate(${x} ${y})`);
      }
      frame = requestAnimationFrame(tick);
    })();
  }

  new MutationObserver(mount).observe(app, { childList: true, subtree: true });
  mount();
})();
