/* Semester page: kinetic headline, phone, shapes, tickers, numbered cards. Home page is not touched. */
(function (global) {
  "use strict";

  const CATS = [
    ["mid_sem", "Mid-Sem"], ["end_sem", "End-Sem"], ["lab_record", "Labs"],
    ["class_notes", "Notes"], ["youtube", "Videos"], ["project", "Projects"],
  ];
  const esc = (v) => String(v == null ? "" : v).replace(/[&<>"']/g, (c) =>
    ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const pad = (n) => String(n).padStart(2, "0");
  let cleanup = null;

  function gearPath(r, teeth) {
    let d = "";
    const step = (Math.PI * 2) / teeth;
    for (let i = 0; i < teeth; i++) {
      [[0, r * 0.82], [0.18, r], [0.5, r], [0.68, r * 0.82]].forEach(([f, rr], k) => {
        const a = (i + f) * step;
        d += (i || k ? "L" : "M") + (rr * Math.cos(a)).toFixed(1) + " " + (rr * Math.sin(a)).toFixed(1);
      });
    }
    return d + "Z";
  }

  /* Our own mascot: a gear with eyes. */
  const buddy = () => `
    <svg class="sv-buddy" viewBox="-110 -110 220 220" aria-hidden="true">
      <path class="sv-spin" d="${gearPath(104, 12)}" fill="#141414" stroke="#141414" stroke-width="8" stroke-linejoin="round"/>
      <circle r="62" fill="#262626"/>
      <g class="sv-eyes">
        <ellipse cx="-24" cy="-6" rx="19" ry="23" fill="#fff"/><ellipse cx="24" cy="-6" rx="19" ry="23" fill="#fff"/>
        <g class="sv-pupils"><circle cx="-22" cy="-3" r="10" fill="#141414"/><circle cx="26" cy="-3" r="10" fill="#141414"/>
          <circle cx="-19" cy="-7" r="3.5" fill="#fff"/><circle cx="29" cy="-7" r="3.5" fill="#fff"/></g>
      </g>
      <path d="M-14 30 Q0 42 14 30" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/>
    </svg>`;

  const shape = (cls, fill, teeth) => `
    <svg class="sv-shape ${cls}" viewBox="-52 -52 104 104" aria-hidden="true">
      <path d="${gearPath(48, teeth)}" fill="${fill}" stroke="${fill}" stroke-width="7" stroke-linejoin="round"/>
      <circle r="11" fill="#f7d40a"/>
    </svg>`;

  const ticker = (text, cls) => {
    const run = `<span>${(esc(text) + " ✦ ").repeat(8)}</span>`;
    return `<div class="sv-ticker ${cls || ""}" aria-hidden="true"><div>${run}${run}</div></div>`;
  };

  const letters = (word) => word.split("").map((c, i) => `<span style="--i:${i}">${c}</span>`).join("");

  const phone = (inner, cls) => `
    <div class="sv-phone ${cls || ""}"><div class="sv-screen"><i class="sv-island"></i>${inner}</div></div>`;

  function markup(sem, semId, subjects, isAdmin) {
    const n = subjects.length;
    const total = subjects.reduce((a, s) => a + (s.materialCount || 0), 0);
    const switcher = [1, 2, 3, 4, 5, 6, 7, 8].map((i) =>
      `<a href="#/semester/${i}" class="sv-tab ${semId === i ? "active" : ""}" ${semId === i ? 'aria-current="page"' : ""}>Sem ${i}</a>`).join("");

    const bubbles = n
      ? subjects.map((s, i) => `
          <button type="button" class="sv-bubble c${i % 3}" data-peek="${i}">
            <b>${esc(s.code || pad(i + 1))}</b><span>${esc(s.name)}</span>
          </button>`).join("")
      : [1, 2, 3].map((i) => `<div class="sv-bubble c${i - 1}"><b>${pad(i)}</b><span>Coming soon</span></div>`).join("");

    const cards = n
      ? subjects.map((s, i) => `
          <a class="sv-card" href="#/subject/${encodeURIComponent(s.id)}" style="--d:${i % 3}">
            <strong class="sv-num">${pad(i + 1)}</strong>
            <div>
              <small>${esc(s.code)} · ${esc(s.credits || "3")} Credits</small>
              <h3>${esc(s.name)}</h3>
              <p>${esc(s.description || "Question papers, notes, lab records, videos and projects.")}</p>
              <span class="sv-open">${s.materialCount || 0} items · Open →</span>
            </div>
          </a>`).join("")
      : [["Subjects", "Your subjects for this semester will appear here."],
         ["Notes & Papers", "Question papers, class notes and lab records stay with each subject."],
         ["Videos & Projects", "Study videos and project files will be listed subject-wise."]]
          .map(([h, p], i) => `
          <div class="sv-card" style="--d:${i}">
            <strong class="sv-num">${pad(i + 1)}</strong>
            <div><small>Coming soon</small><h3>${h}</h3><p>${p}</p></div>
          </div>`).join("");

    return `
    <div class="container sv">
      <nav class="sv-tabs" aria-label="Choose semester">${switcher}</nav>

      <section class="sv-hero">
        <h1 class="sv-word" aria-label="${esc(sem.title)}">${letters("SEMESTER")}</h1>
        <div class="sv-block">
          <div class="sv-side l">${ticker(sem.subtitle || sem.title)}</div>
          <div class="sv-side r">${ticker("B.Tech Mechanical Engineering")}</div>
          <div class="sv-copy">
            <p>✦ ${esc(sem.description)}</p>
            <button type="button" class="sv-pill" data-jump>View Subjects</button>
          </div>
          <div class="sv-meta">
            <p>( ${esc(sem.status)} )</p>
            <p>${n} ${n === 1 ? "subject" : "subjects"} · ${total} study items</p>
            <p><a href="#/search">Search materials</a>${isAdmin ? ` · <a href="#/admin">Manage subjects</a>` : ""}</p>
          </div>
        </div>
        ${shape("s1", "#141414", 9)}${shape("s2", "#ee3524", 7)}${shape("s3", "#141414", 6)}${shape("s4", "#ee3524", 11)}
        ${phone(`<div class="sv-big">SEM ${semId}</div>${buddy()}<button type="button" class="sv-start" data-jump>Get Started</button>`, "hero")}
      </section>

      ${ticker(`( ${sem.title} ) ( Mechanical Engineering ) ( MechJourney )`, "wide")}

      <section class="sv-what" data-reveal>
        <div class="sv-line a"><span>What's next</span><i></i><button type="button" class="sv-pill" data-jump>Subjects</button></div>
        <h2><span>WHAT'S</span><span class="red">IN SEM ${semId}</span></h2>
        <div class="sv-window"><em>✱</em><em>(</em><div>${buddy()}</div><em>)</em></div>
        <h2><span>INSIDE</span></h2>
        <div class="sv-line b"><i></i><a class="sv-pill" href="#/search">Start Exploring</a><i></i></div>
      </section>

      <section class="sv-stage" data-reveal id="svSubjects">
        ${phone(`
          <div class="sv-app">
            <h3>Subjects</h3>
            <p>${n ? "Tap a subject to see its breakdown" : "No subjects added yet"}</p>
            <div class="sv-rail">${bubbles}</div>
            <div class="sv-tags"><span>Notes</span><span>Papers</span><span>Labs</span><span>Videos</span></div>
          </div>
          <div class="sv-sheet" hidden></div>`, "big")}
      </section>

      <h2 class="sv-heading">All subjects (${n})</h2>
      <section class="sv-cards">${cards}</section>

      <div class="sv-giant" aria-hidden="true"><svg viewBox="0 0 600 200" preserveAspectRatio="none"><text x="0" y="190" textLength="600" lengthAdjust="spacingAndGlyphs">SEM ${semId}</text></svg></div>
    </div>`;
  }

  function sheet(sub) {
    const c = sub.counts || {};
    const list = CATS.map(([k, label]) => ({ label, v: c[k] || 0 })).sort((a, b) => b.v - a.v);
    return `
      <button type="button" class="sv-x" aria-label="Close">✕</button>
      <h3>${esc(sub.name)}<br>Breakdown</h3>
      <div class="sv-blooms">${list.map((x, i) => `
        <div class="sv-bloom b${i}">
          <svg viewBox="-52 -52 104 104" aria-hidden="true"><path d="${gearPath(50, i ? 8 : 10)}" stroke-width="6" stroke-linejoin="round"/></svg>
          <b data-count="${x.v}">0</b><small>${x.label}</small>
        </div>`).join("")}
      </div>
      <a class="sv-start" href="#/subject/${encodeURIComponent(sub.id)}">Open Subject</a>`;
  }

  function render(root, sem, subjects, opts) {
    if (cleanup) cleanup();
    const semId = Number(opts.semId);
    root.innerHTML = markup(sem, semId, subjects, opts.isAdmin);
    const page = root.querySelector(".sv");
    const still = global.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const tabs = page.querySelector(".sv-tabs");
    const tab = tabs.querySelector(".active");
    if (tab) tabs.scrollLeft = tab.offsetLeft - (tabs.clientWidth - tab.offsetWidth) / 2;

    const io = new IntersectionObserver((es) => es.forEach((e) => {
      if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
    }), { threshold: 0.15 });
    page.querySelectorAll("[data-reveal], .sv-card").forEach((el) => io.observe(el));

    page.querySelectorAll("[data-jump]").forEach((b) => b.addEventListener("click", () =>
      page.querySelector("#svSubjects").scrollIntoView({ behavior: still ? "auto" : "smooth", block: "center" })));

    const panel = page.querySelector(".sv-sheet");
    let countFrame = 0;
    page.querySelectorAll("[data-peek]").forEach((b) => b.addEventListener("click", () => {
      cancelAnimationFrame(countFrame);
      panel.innerHTML = sheet(subjects[Number(b.dataset.peek)]);
      panel.hidden = false;
      panel.querySelector(".sv-x").addEventListener("click", () => { panel.hidden = true; b.focus(); });
      const nums = panel.querySelectorAll("[data-count]");
      const t0 = performance.now();
      (function step(t) {
        const p = still ? 1 : Math.min(1, Math.max(0, (t - t0) / 900));
        nums.forEach((el) => (el.textContent = Math.round(el.dataset.count * p)));
        if (p < 1) countFrame = requestAnimationFrame(step);
      })(t0);
    }));

    /* scroll: headline drifts up, footer word stretches */
    const hero = page.querySelector(".sv-hero");
    const giant = page.querySelector(".sv-giant");
    const onScroll = () => {
      if (!page.isConnected) return cleanup && cleanup();
      if (still) return;
      hero.style.setProperty("--scroll", Math.min(1, global.scrollY / 500).toFixed(3));
      const r = giant.getBoundingClientRect();
      const p = Math.min(1, Math.max(0, (global.innerHeight - r.top) / (r.height || 1)));
      giant.style.setProperty("--grow", (0.2 + 0.8 * p).toFixed(3));
    };
    /* pupils follow the pointer or finger */
    const onPointer = (e) => page.querySelectorAll(".sv-buddy").forEach((s) => {
      const r = s.getBoundingClientRect();
      const x = Math.max(-1, Math.min(1, (e.clientX - r.left - r.width / 2) / 250));
      const y = Math.max(-1, Math.min(1, (e.clientY - r.top - r.height / 2) / 250));
      s.querySelector(".sv-pupils").style.transform = `translate(${x * 7}px, ${y * 8}px)`;
    });
    global.addEventListener("scroll", onScroll, { passive: true });
    if (!still) global.addEventListener("pointermove", onPointer, { passive: true });
    onScroll();

    cleanup = () => {
      io.disconnect();
      cancelAnimationFrame(countFrame);
      global.removeEventListener("scroll", onScroll);
      global.removeEventListener("pointermove", onPointer);
      cleanup = null;
    };
  }

  global.SemesterView = { render };
})(window);
