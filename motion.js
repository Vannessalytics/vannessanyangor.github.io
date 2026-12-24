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
  const navSpots = nav
    ? [...nav.querySelectorAll('.nav-links a[href^="#"]')].map((a) => [a, document.getElementById(a.getAttribute("href").slice(1))]).filter(([, s]) => s)
    : [];
  let navHere = null;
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
      // The header is one screen tall now: progress is how far it has scrolled away.
      const hp = clamp(-hero.getBoundingClientRect().top / Math.max(1, hero.offsetHeight), 0, 1);
      window.__hp = hp;
      hero.style.setProperty("--hp", hp.toFixed(3));
      const stillHere = hero.getBoundingClientRect().bottom > vh * 1.02; // gone before the robot jumps away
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
        window.__workActive = best; // the guide robot turns toward this one
      }
    }

    // Menu: the link for the section you're reading is underlined.
    if (navSpots.length) {
      let here = null;
      navSpots.forEach(([a, s]) => {
        if (s.getBoundingClientRect().top <= vh * 0.45) here = a;
      });
      if (here !== navHere) {
        navSpots.forEach(([a]) => a.classList.toggle("here", a === here));
        navHere = here;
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
  // Films added by script only autoplay once they are muted in code, not just by attribute.
  function startFilms() {
    document.querySelectorAll("video[autoplay]").forEach((v) => {
      v.muted = true;
      if (v.paused) v.play().catch(() => {});
    });
  }
  bindTiles();
  startFilms();
  document.addEventListener("rows:drawn", () => {
    bindTiles();
    startFilms();
  });

  // Films over original artwork play only while pointed at.
  document.addEventListener("pointerover", (e) => {
    const host = e.target.closest && e.target.closest(".tile, .cs-plate, .plate-item");
    const film = host && host.querySelector("video.hover-film");
    if (film && film.paused) film.play().catch(() => {});
  });
  document.addEventListener("pointerout", (e) => {
    const host = e.target.closest && e.target.closest(".tile, .cs-plate, .plate-item");
    if (!host || host.contains(e.relatedTarget)) return;
    const film = host.querySelector("video.hover-film");
    if (film) film.pause();
  });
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

  /* ---------- header: the floating project cards lean toward the pointer; the numbers count up ---------- */

  if (hero && fine && !reduce) {
    hero.addEventListener("pointermove", (e) => {
      hero.style.setProperty("--px", ((e.clientX / window.innerWidth) * 2 - 1).toFixed(3));
      hero.style.setProperty("--py", ((e.clientY / window.innerHeight) * 2 - 1).toFixed(3));
    });
  }
  document.querySelectorAll("[data-count]").forEach((el) => {
    const to = Number(el.dataset.count);
    if (reduce || !to) return;
    const start = performance.now() + 700;
    const tick = (now) => {
      const k = clamp((now - start) / 1300, 0, 1);
      el.textContent = Math.round((1 - Math.pow(1 - k, 3)) * to);
      if (k < 1) requestAnimationFrame(tick);
    };
    el.textContent = "0";
    requestAnimationFrame(tick);
  });

  /* ---------- the project carousel: drag it, use the arrows or the keyboard; it drifts on its own when left alone ---------- */

  const scroller = document.getElementById("art-scroller");
  const strip = document.getElementById("art-track");
  if (scroller && strip) {
    const half = () => strip.scrollWidth / 2;
    let pos = 1;
    let vel = 0; // pixels per frame, from a drag that was let go
    let glideTo = null;
    let drag = null;
    let pausedUntil = 0;
    let over = false;
    let seen = false;
    window.__stripDir = 0;

    // The row is drawn twice, so jumping back by half its width is invisible.
    const wrap = () => {
      const h = half();
      if (h <= 0) return;
      if (pos >= h) { pos -= h; if (glideTo != null) glideTo -= h; }
      else if (pos < 0) { pos += h; if (glideTo != null) glideTo += h; }
    };
    const set = () => {
      wrap();
      scroller.scrollLeft = pos;
    };
    const nudge = (dir) => {
      window.__stripDir = dir;
      pausedUntil = performance.now() + 4000;
    };
    const step = () => {
      const card = strip.querySelector(".art-card");
      return card ? (card.offsetWidth + 22) * 2 : 600;
    };

    scroller.addEventListener("pointerdown", (e) => {
      if (e.pointerType !== "mouse" || e.button !== 0) return;
      drag = { x: e.clientX, moved: 0 };
      vel = 0;
      glideTo = null;
    });
    window.addEventListener("pointermove", (e) => {
      if (!drag) return;
      const dx = e.clientX - drag.x;
      drag.x = e.clientX;
      drag.moved += Math.abs(dx);
      // Only a real drag switches the cards off; a plain click must still land on the card and open it.
      if (drag.moved > 6) scroller.classList.add("dragging");
      pos -= dx;
      vel = -dx;
      set();
      if (dx) nudge(dx < 0 ? 1 : -1);
    });
    window.addEventListener("pointerup", () => {
      if (!drag) return;
      scroller.classList.remove("dragging");
      // A real drag shouldn't also open the card it ended on.
      // The blocker clears itself straight after, so it can't swallow a later, real click.
      if (drag.moved > 6) {
        const block = (e) => (e.preventDefault(), e.stopPropagation());
        scroller.addEventListener("click", block, { capture: true, once: true });
        setTimeout(() => scroller.removeEventListener("click", block, { capture: true }), 0);
      }
      drag = null;
    });
    scroller.addEventListener("dragstart", (e) => e.preventDefault());
    // Native sideways scrolling (trackpads, shift + wheel, touch) keeps our position in step.
    scroller.addEventListener("scroll", () => {
      if (drag || glideTo != null) return;
      const d = scroller.scrollLeft - Math.round(pos);
      if (Math.abs(d) > 1) {
        pos = scroller.scrollLeft;
        nudge(d > 0 ? 1 : -1);
        wrap();
        if (scroller.scrollLeft !== Math.round(pos)) scroller.scrollLeft = pos;
      }
    }, { passive: true });
    document.querySelectorAll(".art-arrow").forEach((b) =>
      b.addEventListener("click", () => {
        const dir = Number(b.dataset.dir);
        glideTo = (glideTo != null ? glideTo : pos) + dir * step();
        nudge(dir);
      })
    );
    scroller.addEventListener("keydown", (e) => {
      if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
      e.preventDefault();
      const dir = e.key === "ArrowRight" ? 1 : -1;
      glideTo = (glideTo != null ? glideTo : pos) + (dir * step()) / 2;
      nudge(dir);
    });
    scroller.addEventListener("pointerenter", () => (over = true));
    scroller.addEventListener("pointerleave", () => (over = false));
    new IntersectionObserver((es) => (seen = es[0].isIntersecting)).observe(scroller);

    // The card nearest the middle of the row is the one the guide robot offers to open.
    let picked = null;
    const pick = () => {
      const r = scroller.getBoundingClientRect();
      const mid = r.left + r.width * 0.5;
      let best = null;
      let bestD = Infinity;
      strip.querySelectorAll(".art-card").forEach((c) => {
        const cr = c.getBoundingClientRect();
        const d = Math.abs(cr.left + cr.width / 2 - mid);
        if (d < bestD) { bestD = d; best = c; }
      });
      if (best !== picked) {
        if (picked) picked.classList.remove("bot-pick");
        if (best) best.classList.add("bot-pick");
        picked = best;
      }
    };

    let lastT = performance.now();
    const loop = (now) => {
      const dt = Math.min(3, (now - lastT) / 16.7);
      lastT = now;
      if (seen && !drag) {
        if (glideTo != null) {
          pos += (glideTo - pos) * (1 - Math.pow(0.84, dt));
          if (Math.abs(glideTo - pos) < 0.5) { pos = glideTo; glideTo = null; }
          set();
        } else if (Math.abs(vel) > 0.2) {
          pos += vel * dt;
          vel *= Math.pow(0.92, dt);
          set();
        } else if (!reduce && !over && document.activeElement?.closest?.("#art-scroller") == null && now > pausedUntil) {
          pos += 0.45 * dt;
          set();
        }
        pick();
      }
      window.__stripDir *= Math.pow(0.97, dt);
      requestAnimationFrame(loop);
    };
    set();
    requestAnimationFrame(loop);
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
