/* Scroll choreography — runs after site.js has drawn the page.
   Everything here is driven by the reader's own scrolling and pointing.
   Without it the pages still read top to bottom; pinned sections simply sit still. */

(function () {
  const page = document.body.dataset.page || "";
  if (page === "studio") return;

  const root = document.documentElement;
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
  root.classList.add("motion");

  // Progress of an element pinned with position: sticky inside a taller parent (0 at start, 1 at end).
  function pinProgress(el) {
    const r = el.getBoundingClientRect();
    const run = r.height - window.innerHeight;
    return run > 0 ? clamp(-r.top / run, 0, 1) : clamp(1 - r.top / window.innerHeight, 0, 1);
  }

  /* ---------- words that light up as you read ---------- */

  const lit = [];
  document.querySelectorAll(".lightup").forEach((el) => {
    const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    const nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);
    nodes.forEach((node) => {
      const frag = document.createDocumentFragment();
      node.textContent.split(/(\s+)/).forEach((part) => {
        if (!part) return;
        if (/^\s+$/.test(part)) frag.append(part);
        else frag.append(Object.assign(document.createElement("span"), { className: "sw", textContent: part }));
      });
      node.replaceWith(frag);
    });
    lit.push({ el, words: [...el.querySelectorAll(".sw")] });
  });

  /* ---------- headlines: letters rise into place, raised off the page ---------- */

  const jumpIO = new IntersectionObserver(
    (entries) => entries.forEach((e) => e.isIntersecting && (e.target.classList.add("in"), jumpIO.unobserve(e.target))),
    { threshold: 0.3 }
  );
  document.querySelectorAll(".jump").forEach((el) => {
    if (el.classList.contains("lightup")) return; // the contact line lights word by word instead
    let i = 0;
    const walk = (node) => {
      [...node.childNodes].forEach((child) => {
        if (child.nodeType === Node.TEXT_NODE) {
          const frag = document.createDocumentFragment();
          child.textContent.split(/(\s+)/).forEach((word) => {
            if (!word) return;
            if (/^\s+$/.test(word)) return frag.append(" ");
            const w = Object.assign(document.createElement("span"), { className: "wd" });
            w.style.whiteSpace = "nowrap";
            [...word].forEach((c) => {
              const s = Object.assign(document.createElement("span"), { className: "ch", textContent: c });
              s.style.setProperty("--i", i++);
              w.append(s);
            });
            frag.append(w);
          });
          child.replaceWith(frag);
        } else if (child.nodeType === Node.ELEMENT_NODE && child.tagName !== "BR") walk(child);
      });
    };
    walk(el);
    if (reduce) el.classList.add("in");
    else jumpIO.observe(el);
  });

  const heroTitle = document.querySelector(".hero-copy h1");
  if (heroTitle && fine && !reduce) {
    heroTitle.style.transformStyle = "preserve-3d";
    window.addEventListener(
      "pointermove",
      (e) => {
        const x = e.clientX / window.innerWidth - 0.5;
        const y = e.clientY / window.innerHeight - 0.5;
        heroTitle.style.transform = `perspective(900px) rotateY(${(x * 10).toFixed(2)}deg) rotateX(${(-y * 8).toFixed(2)}deg)`;
      },
      { passive: true }
    );
  }

  /* ---------- pieces that react to scroll ---------- */

  const hero = document.getElementById("hero");
  const hots = [...document.querySelectorAll(".hot")];
  const plateItems = [...document.querySelectorAll(".plate-item")];
  const caps = [...document.querySelectorAll(".cap")];
  const counter = document.getElementById("w-cur");
  const tilts = [...document.querySelectorAll(".story-plate .tilt, .plate-item .tilt, .cs-plate .tilt")];
  const band = document.getElementById("process");
  const words = document.getElementById("words");
  const wordEls = words ? [...words.children] : [];
  const arts = [...document.querySelectorAll(".window .art")];
  const steps = [...document.querySelectorAll(".band-steps i")];
  const flow = document.querySelector(".flow");
  const marks = [...document.querySelectorAll(".hero-mark, .page-mark, .cs-word")];
  const nav = document.getElementById("site-nav");
  let active = -1;
  let ticking = false;
  let lastY = window.scrollY;

  function frame() {
    ticking = false;
    const vh = window.innerHeight;
    const y = window.scrollY;
    const dy = y - lastY;
    lastY = y;

    if (nav) {
      nav.classList.toggle("solid", y > 40);
      if (y > 400 && dy > 6) nav.classList.add("away");
      else if (dy < -6 || y < 400) nav.classList.remove("away");
    }

    // Hero: the copy and wordmark make way as the robot turns and its callouts appear one by one.
    if (hero) {
      const hp = pinProgress(hero);
      window.__hp = hp;
      hero.style.setProperty("--hp", hp.toFixed(3));
      const stillHere = hero.getBoundingClientRect().bottom > vh * 0.75;
      hots.forEach((h, n) => h.classList.toggle("on", stillHere && hp > 0.28 + n * 0.17));
    }

    // Wordmarks drift slower than the page, like a backdrop.
    marks.forEach((m) => {
      const r = m.getBoundingClientRect();
      if (r.bottom < 0 || r.top > vh) return;
      m.style.transform = `translate3d(0, ${((r.top + r.height / 2 - vh / 2) * -0.18).toFixed(1)}px, 0)`;
    });

    // Every device tilts towards flat as it reaches the middle of the screen, then away again.
    tilts.forEach((t) => {
      const r = t.getBoundingClientRect();
      if (r.bottom < -200 || r.top > vh + 200) return;
      // A pinned device never moves on screen, so it turns with progress through its section instead.
      const pinned = t.closest(".cs-stick");
      let d = clamp((r.top + r.height / 2 - vh / 2) / vh, -1, 1);
      if (pinned && getComputedStyle(pinned).position === "sticky") {
        const body = pinned.parentElement.getBoundingClientRect();
        d = clamp(((vh / 2 - body.top) / body.height) * 2 - 1, -1, 1) * 0.8;
      }
      t.style.setProperty("--rx", `${(d * 38).toFixed(2)}deg`);
      t.style.setProperty("--ry", `${(d * -22).toFixed(2)}deg`);
      t.style.setProperty("--rz", `${(d * 7).toFixed(2)}deg`);
      t.style.setProperty("--s", (1 - Math.abs(d) * 0.16).toFixed(3));
    });

    // Selected work: the caption on the left follows whichever device is closest to centre.
    if (plateItems.length) {
      let best = 0;
      let bestD = Infinity;
      plateItems.forEach((it, n) => {
        const r = it.getBoundingClientRect();
        const d = Math.abs(r.top + r.height / 2 - vh / 2);
        if (d < bestD) {
          bestD = d;
          best = n;
        }
      });
      if (best !== active) {
        caps.forEach((c, n) => {
          c.classList.toggle("on", n === best);
          c.classList.toggle("past", n < best);
          c.querySelector(".more").tabIndex = n === best ? 0 : -1;
        });
        if (counter) counter.textContent = String(best + 1).padStart(2, "0");
        active = best;
      }
    }

    // How I work: vertical scroll slides the words sideways through the window and draws the line art.
    if (band && words) {
      const p = pinProgress(band);
      const n = wordEls.length;
      const pos = p * (n - 1);
      const idx = Math.round(pos);
      const centre = (el) => el.offsetLeft + el.offsetWidth / 2;
      const a = wordEls[Math.floor(pos)];
      const b = wordEls[Math.min(n - 1, Math.floor(pos) + 1)];
      const x = centre(a) + (centre(b) - centre(a)) * (pos - Math.floor(pos));
      words.style.transform = `translate3d(${(words.parentElement.clientWidth / 2 - x).toFixed(1)}px, 0, 0)`;
      wordEls.forEach((w, k) => w.classList.toggle("on", k === idx));
      steps.forEach((s, k) => s.classList.toggle("on", k === idx));
      arts.forEach((art, k) => {
        art.classList.toggle("on", k === idx);
        const local = clamp((pos - k + 0.5) / 0.85, 0, 1);
        art.style.setProperty("--draw", local.toFixed(3));
      });
      band.style.setProperty("--tone", idx);
    }

    // Case study: the line linking the steps draws itself as you read down.
    if (flow) {
      const r = flow.getBoundingClientRect();
      flow.style.setProperty("--flow", clamp((vh * 0.6 - r.top) / r.height, 0, 1).toFixed(3));
    }

    lit.forEach(({ el, words: ws }) => {
      const r = el.getBoundingClientRect();
      if (r.bottom < 0 || r.top > vh) return;
      const k = clamp((vh * 0.88 - r.top) / (r.height + vh * 0.3), 0, 1);
      const on = Math.round(k * ws.length);
      ws.forEach((w, i) => w.classList.toggle("lit", i < on));
    });
  }

  function request() {
    if (!ticking) {
      ticking = true;
      requestAnimationFrame(frame);
    }
  }
  window.addEventListener("scroll", request, { passive: true });
  window.addEventListener("resize", request);
  frame();

  /* ---------- gallery: reveal, parallax and tilt on every picture ---------- */

  let tiles = [];
  const tileIO = new IntersectionObserver(
    (entries) => entries.forEach((e) => e.isIntersecting && (e.target.classList.add("in"), tileIO.unobserve(e.target))),
    { threshold: 0.15 }
  );
  function bindTiles() {
    tiles = [...document.querySelectorAll(".tile")];
    tiles.forEach((t, i) => {
      t.style.transitionDelay = `${(i % 3) * 90}ms`;
      if (reduce) t.classList.add("in");
      else tileIO.observe(t);
      const img = t.querySelector(".tile-img");
      if (!fine || !img || img.dataset.bound) return;
      img.dataset.bound = "1";
      img.addEventListener("pointermove", (e) => {
        const r = img.getBoundingClientRect();
        img.style.setProperty("--ty", `${(((e.clientX - r.left) / r.width - 0.5) * 10).toFixed(2)}deg`);
        img.style.setProperty("--tx", `${(-((e.clientY - r.top) / r.height - 0.5) * 8).toFixed(2)}deg`);
      });
      img.addEventListener("pointerleave", () => {
        img.style.setProperty("--tx", "0deg");
        img.style.setProperty("--ty", "0deg");
      });
    });
  }
  function parallaxTiles() {
    const vh = window.innerHeight;
    tiles.forEach((t) => {
      const r = t.getBoundingClientRect();
      if (r.bottom < 0 || r.top > vh) return;
      const k = (r.top + r.height / 2 - vh / 2) / vh;
      t.style.setProperty("--par", `${(k * -36).toFixed(1)}px`);
    });
  }
  bindTiles();
  document.addEventListener("rows:drawn", bindTiles);
  window.addEventListener("scroll", () => requestAnimationFrame(parallaxTiles), { passive: true });
  parallaxTiles();

  /* ---------- a soft glow that follows the pointer across the dark sections ---------- */

  if (fine) {
    document.querySelectorAll(".proof, .band, .contact, .walk").forEach((el) =>
      el.addEventListener("pointermove", (e) => {
        const r = el.getBoundingClientRect();
        el.style.setProperty("--gx", `${e.clientX - r.left}px`);
        el.style.setProperty("--gy", `${el.classList.contains("band") ? e.clientY : e.clientY - r.top}px`);
      })
    );
  }

  /* ---------- Plate / Gauge ---------- */

  const work = document.getElementById("work");
  document.querySelectorAll(".toggle button").forEach((b) =>
    b.addEventListener("click", () => {
      document.querySelectorAll(".toggle button").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
      if (work) work.classList.toggle("plain", b.dataset.mode === "plate");
    })
  );

  /* ---------- index rows: a device follows the pointer ---------- */

  const peek = document.getElementById("peek");
  if (peek && fine && window.Portfolio) {
    const P = window.Portfolio;
    let x = 0;
    let y = 0;
    let px = 0;
    let py = 0;
    let shown = -1;
    let running = false;
    const follow = () => {
      const vx = x - px;
      px += vx * 0.16;
      py += (y - py) * 0.16;
      peek.style.transform = `translate3d(${px.toFixed(1)}px, ${py.toFixed(1)}px, 0) rotate(${clamp(vx * 0.12, -12, 12).toFixed(2)}deg)`;
      if (Math.abs(x - px) + Math.abs(y - py) > 0.3) requestAnimationFrame(follow);
      else running = false;
    };
    document.addEventListener(
      "pointermove",
      (e) => {
        const row = e.target.closest && e.target.closest(".row");
        if (!row) {
          peek.classList.remove("on");
          return;
        }
        const i = Number(row.dataset.i);
        if (i !== shown) {
          const p = P.projects[i];
          peek.innerHTML = p.cover
            ? `<div class="device"><div class="screen"><img src="${P.esc(p.cover)}" alt=""></div></div>`
            : `<div class="device"><div class="screen">${P.coverArt(p, i)}</div></div>`;
          shown = i;
        }
        x = e.clientX;
        y = e.clientY;
        if (!peek.classList.contains("on")) {
          px = x;
          py = y;
          peek.classList.add("on");
        }
        if (!running) {
          running = true;
          requestAnimationFrame(follow);
        }
      },
      { passive: true }
    );
  }

  /* ---------- soft page changes ---------- */

  if (!reduce) {
    document.addEventListener("click", (e) => {
      const a = e.target.closest && e.target.closest("a[href]");
      if (!a || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      if ((a.target && a.target !== "_self") || a.hasAttribute("download")) return;
      const url = new URL(a.href, window.location.href);
      if (url.origin !== window.location.origin) return;
      if (url.pathname === window.location.pathname && url.search === window.location.search) return;
      e.preventDefault();
      root.classList.add("leaving");
      setTimeout(() => (window.location.href = url.href), 380);
    });
    window.addEventListener("pageshow", (e) => {
      if (e.persisted) root.classList.remove("leaving");
    });
  }
})();
