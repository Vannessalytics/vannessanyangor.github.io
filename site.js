/* Vannessa Nyang'or portfolio — shared rendering.
   Every page reads window.PORTFOLIO_CONFIG (site-config.js) and draws itself from it.
   Motion lives in motion.js; the 3D robot lives in robot.js. */

(function () {
  const config = window.PORTFOLIO_CONFIG || { projects: [] };
  const projects = (config.projects || []).filter((p) => p.published !== false);
  const page = document.body.dataset.page || "";

  /* ---------- helpers ---------- */

  function esc(value) {
    return String(value == null ? "" : value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function pad(n) {
    return String(n).padStart(2, "0");
  }

  function projectUrl(p) {
    return `project.html?id=${encodeURIComponent(p.id)}`;
  }

  function metricHeadline(p) {
    const m = p.metric || {};
    return m.to || m.value || "";
  }

  function materials(p, n) {
    const tags = (p.tags || []).slice(0, n || 3);
    return tags.length ? `${tags.join(", ")}.` : `${p.category}.`;
  }

  function getYouTubeId(url) {
    if (!url) return null;
    try {
      const parsed = new URL(url, window.location.href);
      const host = parsed.hostname.replace(/^www\.|^m\./, "");
      if (host === "youtu.be") return parsed.pathname.split("/").filter(Boolean)[0] || null;
      if (host.endsWith("youtube.com") || host.endsWith("youtube-nocookie.com")) {
        if (parsed.pathname === "/watch") return parsed.searchParams.get("v");
        const parts = parsed.pathname.split("/").filter(Boolean);
        const i = parts.findIndex((part) => ["embed", "shorts", "live"].includes(part));
        if (i !== -1 && parts[i + 1]) return parts[i + 1];
      }
    } catch (error) {
      return null;
    }
    return null;
  }

  // One wordmark, stretched to the full width of its box whatever the font metrics.
  function wordmark(text, cls) {
    return `<svg class="wordmark ${cls || ""}" viewBox="0 0 1000 220" preserveAspectRatio="none" aria-hidden="true"><text x="0" y="206" textLength="1000" lengthAdjust="spacingAndGlyphs">${esc(text)}</text></svg>`;
  }

  /* ---------- generated screens (used when a project has no cover image) ---------- */

  const ACCENTS = ["#ff6b5b", "#7c6cff", "#13b5a6", "#ffa51f", "#3d8bff", "#f45db3"];

  function accent(index) {
    return ACCENTS[index % ACCENTS.length];
  }

  function coverArt(p, index) {
    const a = accent(index);
    const headline = esc(metricHeadline(p));
    const label = esc((p.metric || {}).label || "");
    const tags = (p.tags || []).slice(0, 3).map(esc);
    const steps = (p.steps || []).slice(0, 4);
    return `
<svg viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${esc(p.title)} screen">
  <rect width="1600" height="1000" fill="#fbfbfc"/>
  <rect width="1600" height="72" fill="#f1f1f4"/>
  <circle cx="44" cy="36" r="9" fill="#ff6b5b"/><circle cx="74" cy="36" r="9" fill="#ffc53d"/><circle cx="104" cy="36" r="9" fill="#2fcf7a"/>
  <rect x="420" y="20" width="760" height="32" rx="16" fill="#fff"/>
  <text x="800" y="42" text-anchor="middle" font-family="Geist Mono, monospace" font-size="17" fill="#8b8e97">vannessa / ${esc(p.id)}</text>
  <rect x="0" y="72" width="300" height="928" fill="#f6f6f8"/>
  <rect x="40" y="120" width="160" height="16" rx="8" fill="#0e0f12"/>
  ${[0, 1, 2, 3, 4]
    .map((n) => `<rect x="40" y="${190 + n * 56}" width="${200 - (n % 3) * 34}" height="12" rx="6" fill="${n === 1 ? a : "#d9dae0"}"/>`)
    .join("")}
  <text x="380" y="190" font-family="Geist Mono, monospace" font-size="22" fill="${a}">${esc(p.category)}</text>
  <text x="372" y="${headline.length > 7 ? 360 : 380}" font-family="Anton, Impact, sans-serif" font-size="${headline.length > 7 ? 170 : 220}" fill="#0e0f12">${headline}</text>
  <text x="380" y="440" font-family="Geist, sans-serif" font-size="28" fill="#6b6e77">${label.length > 62 ? label.slice(0, 61) + "…" : label}</text>
  <rect x="380" y="480" width="1140" height="10" rx="5" fill="#e7e8ec"/>
  <rect x="380" y="480" width="${420 + (index * 173) % 700}" height="10" rx="5" fill="${a}"/>
  ${steps
    .map(
      (s, n) => `
  <g transform="translate(380 ${548 + n * 92})">
    <rect width="1140" height="72" rx="14" fill="#fff" stroke="#ececf0" stroke-width="2"/>
    <circle cx="40" cy="36" r="15" fill="${a}"/><path d="M33 36l5 5 9-10" fill="none" stroke="#fff" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>
    <text x="78" y="45" font-family="Geist, sans-serif" font-size="26" fill="#1c1d22">${esc(s.title).slice(0, 60)}</text>
  </g>`
    )
    .join("")}
  ${tags
    .map(
      (t, n) =>
        `<g transform="translate(${380 + n * 250} ${steps.length ? 548 + steps.length * 92 + 20 : 560})"><rect width="230" height="48" rx="24" fill="#0e0f12" fill-opacity=".06"/><text x="115" y="32" text-anchor="middle" font-family="Geist Mono, monospace" font-size="18" fill="#3b3d45">${t.length > 18 ? t.slice(0, 17) + "…" : t}</text></g>`
    )
    .join("")}
</svg>`;
  }

  function coverHtml(p, index) {
    // Keep the picture and let the film fade in over it on hover (used where the original artwork stays).
    if (p.coverVideo && p.coverVideoOnHover && p.cover) {
      return `<img src="${esc(p.cover)}" alt="" loading="lazy"><video class="hover-film" src="${esc(p.coverVideo)}" muted loop playsinline preload="none" aria-hidden="true"></video>`;
    }
    // A short looping film, muted, with the still picture shown until it starts.
    if (p.coverVideo) {
      return `<video src="${esc(p.coverVideo)}" poster="${esc(p.cover || "")}" autoplay muted loop playsinline preload="metadata" aria-hidden="true"></video>`;
    }
    if (p.cover) {
      return `<img src="${esc(p.cover)}" alt="" loading="lazy" onerror="this.replaceWith(document.createRange().createContextualFragment(window.__coverFallback(${index})))">`;
    }
    return coverArt(p, index);
  }

  window.__coverFallback = (index) => coverArt(projects[index] || { id: "project", title: "Project", category: "Automation", metric: {} }, index);

  // A project shown as a physical device inside a measuring frame (the "gauge").
  function plateHtml(p, index, n) {
    const m = p.metric || {};
    const value = m.from ? `${m.from} → ${m.to}` : m.value || "";
    return `
      <figure class="plate" style="--accent:${accent(index)}">
        <div class="gauge" aria-hidden="true">
          <span class="g-top">${pad(n == null ? index + 1 : n)} ${esc(p.id).toUpperCase()} · ${esc(p.category).toUpperCase()} · ${esc(p.year)}</span>
          ${value ? `<span class="g-side">${esc(value)}</span>` : ""}
          ${m.label ? `<span class="g-foot">${esc(m.label)}</span>` : ""}
          <i class="tk tl"></i><i class="tk tr"></i><i class="tk bl"></i><i class="tk br"></i>
        </div>
        <div class="tilt"><div class="device"><div class="screen">${coverHtml(p, index)}</div></div></div>
      </figure>`;
  }

  /* ---------- the fallback robot (shown only if WebGL is unavailable) ---------- */

  function aiSVG() {
    return `
<svg class="ai-flat" viewBox="0 0 400 400" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="AI assistant robot">
  <defs>
    <radialGradient id="aiShell" cx=".35" cy=".3" r=".9"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#d9dbe4"/></radialGradient>
    <linearGradient id="aiEye" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#a9fbff"/><stop offset="1" stop-color="#5ad8ff"/></linearGradient>
  </defs>
  <path d="M60 400 C64 300 120 262 200 260 C280 262 336 300 340 400 Z" fill="url(#aiShell)"/>
  <circle cx="200" cy="336" r="26" fill="none" stroke="#7c6cff" stroke-width="6"/>
  <line x1="200" y1="70" x2="200" y2="40" stroke="#c9cbd6" stroke-width="6" stroke-linecap="round"/>
  <circle cx="200" cy="34" r="11" fill="#ff6b5b"/>
  <circle cx="92" cy="160" r="26" fill="#f45db3"/><circle cx="308" cy="160" r="26" fill="#7c6cff"/>
  <rect x="92" y="66" width="216" height="186" rx="90" fill="url(#aiShell)"/>
  <rect x="118" y="118" width="164" height="90" rx="44" fill="#0b0d1c"/>
  <rect x="156" y="142" width="26" height="36" rx="13" fill="url(#aiEye)"/>
  <rect x="218" y="142" width="26" height="36" rx="13" fill="url(#aiEye)"/>
  <path d="M184 190 Q200 200 216 190" fill="none" stroke="#8ff5c9" stroke-width="5" stroke-linecap="round"/>
</svg>`;
  }

  /* ---------- shared chrome ---------- */

  function renderNav() {
    const host = document.getElementById("site-nav");
    if (!host) return;
    const home = page === "home" ? "" : "index.html";
    // Everything lives on the home page now; About is the one other page.
    const links = [
      ["Projects", `${home}#picks`, "", ""],
      ["Work", "work.html", "work", "wide"],
      ["Proof", "proof.html", "proof", "wide"],
      ["All projects", `${home}#library`, "", "mid"],
      ["Experience", "experience.html", "experience", "wide"],
      ["About", "about.html", "about", "wide"]
    ];
    host.className = "nav";
    host.innerHTML = `
      <a class="brand" href="index.html" aria-label="${esc(config.name)}, home"><img class="brand-bot" src="${page === "home" ? "robot-bright-head.png" : "robot-deep-head.png"}" alt="" width="34" height="34">${esc(config.name || "Vannessa Nyang’or")}</a>
      <nav class="nav-links" aria-label="Main">
        ${links.map(([label, href, key, cls]) => `<a class="${cls}" href="${href}"${key && key === page ? ' aria-current="page"' : ""}>${label}</a>`).join("")}
        <a class="nav-pill ghost" href="${esc(config.resumeFile || "#")}" download>Résumé</a>
        <a class="nav-pill" href="mailto:${esc((config.contact || {}).email)}">Email me</a>
      </nav>`;
  }

  // A small index down the right edge of the home page: one dot per section, the current one lit.
  function renderRail() {
    const sections = [...document.querySelectorAll("[data-rail]")];
    if (sections.length < 3) return;
    const rail = document.createElement("nav");
    rail.className = "rail";
    rail.setAttribute("aria-label", "Sections on this page");
    rail.innerHTML = sections
      .map((s) => `<a href="#${s.id}" data-for="${s.id}"><span>${esc(s.dataset.rail)}</span><i></i></a>`)
      .join("");
    document.body.append(rail);
    const links = [...rail.querySelectorAll("a")];
    const update = () => {
      const mid = window.innerHeight * 0.45;
      let current = sections[0];
      sections.forEach((s) => {
        if (s.getBoundingClientRect().top <= mid) current = s;
      });
      links.forEach((a) => a.classList.toggle("on", a.dataset.for === current.id));
      rail.classList.toggle("dark", !!current.closest(".band, .contact"));
    };
    window.addEventListener("scroll", update, { passive: true });
    update();
  }

  function renderFooter() {
    const host = document.getElementById("site-footer");
    if (!host) return;
    const c = config.contact || {};
    host.className = "contact";
    host.id = "contact";
    host.setAttribute("data-bot", "0.5 0.66 0.8 0 0.38");
    host.setAttribute("data-pose", "cheer");
    host.setAttribute("data-rail", "Contact");
    host.setAttribute("data-color", "violet");
    host.innerHTML = `
      <div class="contact-inner">
        <p class="contact-note">Open to operations and systems roles. I reply within one working day.</p>
        <h2 class="lightup">Ready to make complex work run clearly? Let’s build better systems.</h2>
        <div class="contact-actions">
          <a class="pill light" href="mailto:${esc(c.email)}">Email ${esc(c.email)}</a>
          ${c.linkedinUrl ? `<a class="pill ghost" href="${esc(c.linkedinUrl)}" target="_blank" rel="noopener">LinkedIn</a>` : ""}
          ${c.githubUrl ? `<a class="pill ghost" href="${esc(c.githubUrl)}" target="_blank" rel="noopener">GitHub</a>` : ""}
          <a class="pill ghost" href="${esc(config.resumeFile || "#")}" download>Résumé</a>
        </div>
      </div>
      ${wordmark("VANNESSA", "foot-mark")}
      <div class="foot-bottom">
        <span>${esc(c.location || "")}</span>
        <nav aria-label="Footer"><a href="index.html#library">All projects</a><a href="about.html">About</a></nav>
        <span>© ${new Date().getFullYear()} ${esc(config.name || "")}</span>
      </div>`;
  }

  // Gallery tile: the project's picture with its name set large underneath, so it's clear where it goes.
  // Sizes follow a repeating editorial rhythm (wide, narrow, then three across) instead of a uniform grid.
  const RHYTHM = ["w7", "w5", "w5", "w7", "w4", "w4", "w4"];
  function tileHtml(p, n) {
    const index = projects.indexOf(p);
    const m = p.metric || {};
    const value = m.from ? `${m.from} → ${m.to}` : m.value || "";
    return `
      <a class="tile ${RHYTHM[n % RHYTHM.length]}" href="${projectUrl(p)}" style="--accent:${accent(index)}">
        <div class="tile-img">${coverHtml(p, index)}${p.videoUrl || p.walkVideo ? '<span class="tile-video">Video</span>' : ""}<span class="tile-go">Open case study</span></div>
        <div class="tile-cap">
          <span class="tile-meta">${esc(p.category)} · ${esc(p.year)}</span>
          <h3>${esc(p.title)}.</h3>
          ${p.summary ? `<p class="tile-d">${esc(p.summary)}</p>` : ""}
          ${value ? `<p class="tile-k"><b>${esc(value)}</b> ${esc(m.label || "")}</p>` : ""}
        </div>
      </a>`;
  }

  function rowHtml(p) {
    const index = projects.indexOf(p);
    const links = [(p.videoUrl || p.walkVideo) && "Video", p.repoUrl && !config.codeOnRequest && "Code", p.liveUrl && "Live"].filter(Boolean).join(" + ");
    return `
      <li>
        <a class="row" href="${projectUrl(p)}" data-i="${index}">
          <span class="r-n">${pad(index + 1)}</span>
          <span class="r-t">${esc(p.title)}</span>
          <span class="r-m">${esc(materials(p, 2))}</span>
          <span class="r-c">${esc(p.category)}${links ? ` <em>${links}</em>` : ""}</span>
          <span class="r-k">${esc(metricHeadline(p))}</span>
          <span class="r-y">${esc(p.year)}</span>
        </a>
      </li>`;
  }

  /* ---------- home ---------- */

  function renderHome() {
    const featured = projects.filter((p) => p.featured);
    const others = projects.filter((p) => !p.featured);

    const heroMark = document.getElementById("hero-mark");
    if (heroMark) heroMark.innerHTML = wordmark("VANNESSA");

    // Four featured builds float around the guide in the header, each one a link to its page.
    const float = document.getElementById("hero-float");
    if (float) {
      float.innerHTML = featured
        .filter((p) => p.cover)
        .slice(0, 4)
        .map(
          (p, n) => `
        <a class="float-card f${n + 1}" href="${projectUrl(p)}" style="--i:${n}">
          <img src="${esc(p.cover)}" alt="" loading="eager">
          <span>${esc(p.title)}</span>
        </a>`
        )
        .join("");
    }

    // A gliding row of every project, each card opening its own page; the row is drawn twice so the loop is seamless.
    const track = document.getElementById("art-track");
    if (track) {
      const art = projects.filter((p) => p.cover);
      // Each picture drifts on its own delay so the row ripples; projects with a robot film play it instead.
      const card = (p, copy, n) => `
        <a class="art-card" href="${projectUrl(p)}" aria-label="${esc(p.title)}" style="--d:${(-n * 1.7).toFixed(1)}s"${copy ? ' tabindex="-1" aria-hidden="true"' : ""}>
          <span class="art-card-img">${
            p.coverVideo
              ? `<video src="${esc(p.coverVideo)}" poster="${esc(p.cover)}" autoplay muted loop playsinline preload="metadata"></video>`
              : `<img src="${esc(p.cover)}" alt="" loading="lazy">`
          }</span>
          <span class="art-card-t">${esc(p.title)}<small>${esc(p.category)}</small></span>
        </a>`;
      track.innerHTML = art.map((p, n) => card(p, false, n)).join("") + art.map((p, n) => card(p, true, n)).join("");

      // A light 3D tilt toward the pointer while it's over a card.
      track.addEventListener("pointermove", (e) => {
        const c = e.target.closest(".art-card");
        if (!c) return;
        const r = c.getBoundingClientRect();
        c.style.setProperty("--tx", ((e.clientX - r.left) / r.width - 0.5).toFixed(3));
        c.style.setProperty("--ty", ((e.clientY - r.top) / r.height - 0.5).toFixed(3));
      });
      track.addEventListener("pointerout", (e) => {
        const c = e.target.closest(".art-card");
        if (c && !c.contains(e.relatedTarget)) { c.style.removeProperty("--tx"); c.style.removeProperty("--ty"); }
      });
    }

    // Story plates: three real builds shown beside the statements.
    document.querySelectorAll("[data-story-plate]").forEach((el) => {
      const p = projects.find((x) => x.id === el.dataset.storyPlate) || featured[0];
      if (!p) return;
      const i = projects.indexOf(p);
      el.innerHTML = `<a href="${projectUrl(p)}" aria-label="${esc(p.title)}">${plateHtml(p, i)}</a>`;
    });

    const plates = document.getElementById("plates");
    const captions = document.getElementById("captions");
    if (plates && captions) {
      plates.innerHTML = featured
        .map((p, n) => {
          const i = projects.indexOf(p);
          return `
        <div class="plate-item" data-n="${n}">
          <a href="${projectUrl(p)}" aria-label="${esc(p.title)}: read the case study">${plateHtml(p, i, n + 1)}</a>
          <div class="plate-cap">
            <h3>${esc(p.title)}.<span>${esc(materials(p))}</span></h3>
            <p>${esc(p.summary)}</p>
            <a class="more" href="${projectUrl(p)}">Read the case study</a>
          </div>
        </div>`;
        })
        .join("");
      captions.innerHTML = featured
        .map(
          (p, n) => `
        <div class="cap${n === 0 ? " on" : ""}" data-n="${n}">
          <h3>${esc(p.title)}.<span>${esc(materials(p))}</span></h3>
          <p>${esc(p.summary)}</p>
          <p class="cap-role">${esc(p.role)}, ${esc(p.context).toLowerCase()}, ${esc(p.year)}</p>
          <a class="more" href="${projectUrl(p)}" tabindex="-1">Read the case study</a>
        </div>`
        )
        .join("");
      const total = document.getElementById("w-total");
      if (total) total.textContent = pad(featured.length);
    }

    document.querySelectorAll("[data-all-count]").forEach((el) => (el.textContent = `See all ${projects.length} projects`));
    document.querySelectorAll("[data-all-total]").forEach((el) => {
      el.textContent = projects.length;
      el.dataset.count = projects.length;
    });

    const rows = document.getElementById("rows");
    if (rows) rows.innerHTML = others.map(tileHtml).join("");
    const count = document.getElementById("index-count");
    if (count) count.textContent = projects.length;
  }

  /* ---------- library ---------- */

  function renderLibrary() {
    const list = document.getElementById("library-list");
    const filters = document.getElementById("filters");
    const search = document.getElementById("search");
    if (!list || !filters) return;

    const mark = document.getElementById("page-mark");
    if (mark) mark.innerHTML = wordmark("INDEX");

    const params = new URLSearchParams(window.location.search);
    let current = params.get("cat") || "All";
    let query = "";

    const cats = ["All", ...(config.categories || [])].filter(
      (c) => c === "All" || projects.some((p) => p.category === c)
    );

    function draw() {
      filters.querySelectorAll("button").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.cat === current)));
      const q = query.trim().toLowerCase();
      const shown = projects.filter((p) => {
        if (current !== "All" && p.category !== current) return false;
        if (!q) return true;
        return [p.title, p.summary, p.context, p.category, ...(p.tags || [])].join(" ").toLowerCase().includes(q);
      });
      list.innerHTML = shown.map(tileHtml).join("");
      document.getElementById("empty").hidden = shown.length > 0;
      document.dispatchEvent(new CustomEvent("rows:drawn"));
    }

    filters.innerHTML = cats
      .map((c) => {
        const n = c === "All" ? projects.length : projects.filter((p) => p.category === c).length;
        return `<button type="button" data-cat="${esc(c)}" aria-pressed="false">${esc(c)}<sup>${n}</sup></button>`;
      })
      .join("");
    filters.addEventListener("click", (e) => {
      const b = e.target.closest("button");
      if (!b) return;
      current = b.dataset.cat;
      const url = new URL(window.location.href);
      if (current === "All") url.searchParams.delete("cat");
      else url.searchParams.set("cat", current);
      history.replaceState(null, "", url);
      draw();
    });
    if (search) search.addEventListener("input", () => { query = search.value; draw(); });
    draw();
  }

  /* ---------- case study ---------- */

  function renderCase() {
    const host = document.getElementById("case");
    if (!host) return;
    const id = new URLSearchParams(window.location.search).get("id");
    const i = projects.findIndex((p) => p.id === id);
    if (i === -1) {
      host.innerHTML = `<div class="missing"><h1>That project isn’t here.</h1><p>It may have been renamed or hidden.</p><a class="pill dark" href="index.html#library">Open the index</a></div>`;
      return;
    }
    const p = projects[i];
    const prev = projects[(i - 1 + projects.length) % projects.length];
    const next = projects[(i + 1) % projects.length];
    document.title = `${p.title} | ${config.name}`;
    const desc = document.querySelector('meta[name="description"]');
    if (desc) desc.setAttribute("content", p.summary);

    // A recorded walkthrough hosted with the site comes first; it waits on its poster until the visitor presses play.
    const videoId = getYouTubeId(p.videoUrl);
    const video = p.walkVideo
      ? `<video controls playsinline preload="none" poster="${esc(p.walkPoster || p.cover || "")}" aria-label="${esc(p.title)} workflow walkthrough"><source src="${esc(p.walkVideo)}" type="video/mp4"></video>`
      : videoId
      ? `<iframe src="https://www.youtube-nocookie.com/embed/${esc(videoId)}" title="${esc(p.title)} walkthrough" loading="lazy" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe>`
      : `<div class="video-soon"><span class="play" aria-hidden="true"></span><b>The walkthrough video is being recorded.</b><span>It will play here once it’s on YouTube.</span></div>`;

    const link = (url, label) =>
      url
        ? `<a class="pill dark" href="${esc(url)}" target="_blank" rel="noopener">${label}</a>`
        : `<span class="pill muted" title="Not published yet">${label} soon</span>`;

    // Code is kept private and shared on request: the button opens an email with the project named.
    const codeLink = (q) => {
      if (!config.codeOnRequest) return link(q.repoUrl, "Source code");
      const subject = encodeURIComponent(`Code request: ${q.title}`);
      const body = encodeURIComponent(`Hi Vannessa,\n\nI'd like to see the code for ${q.title}. My GitHub username is: \n\nThanks,\n`);
      return `<a class="pill outline" href="mailto:${esc((config.contact || {}).email)}?subject=${subject}&body=${body}">Request the code</a>`;
    };

    host.innerHTML = `
      <header class="cs-head" data-pose="think" data-color="sky" data-bot="0.8 0.5 0.62 0.5 1 -0.8" data-bot-m="0.8 0.8 0.42 0.4 1">
        <div class="cs-mark">${wordmark(p.title.split(" ")[0].toUpperCase(), "cs-word")}</div>
        <div class="cs-title">
          <a class="back" href="index.html#library">All projects</a>
          <h1>${esc(p.title)}.<span>${esc(materials(p, 4))}</span></h1>
          <p class="lede">${esc(p.summary)}</p>
          <div class="cs-links">
            <a class="pill dark" href="#walkthrough">Watch the walkthrough</a>
            ${p.liveUrl ? link(p.liveUrl, "Live demo") : ""}
            ${codeLink(p)}
          </div>
        </div>
      </header>
      <div class="cs-body" data-bot="0.08 0.8 0.3 0.9 0">
        <div class="cs-text">
          <dl class="spec">
            <div><dt>Role</dt><dd>${esc(p.role)}</dd></div>
            <div><dt>Status</dt><dd>${esc(p.status)}</dd></div>
            <div><dt>Category</dt><dd>${esc(p.category)}</dd></div>
            <div><dt>Year</dt><dd>${esc(p.year)}</dd></div>
          </dl>
          <section class="cs-sec"><h2>The problem</h2><p class="big">${esc(p.problem)}</p></section>
          <section class="cs-sec"><h2>How it works</h2>
            <ol class="flow">${(p.steps || [])
              .map((s, n) => `<li><span class="fn">${n + 1}</span><h3>${esc(s.title)}</h3><p>${esc(s.text)}</p></li>`)
              .join("")}</ol>
          </section>
        </div>
        <div class="cs-stick"><div class="cs-plate">${plateHtml(p, i)}</div></div>
      </div>
      <section class="walk" id="walkthrough" data-bot="0.5 0.5 0 0 0">
        <div class="walk-inner">
          <h2>See it run.</h2>
          <div class="video">${video}</div>
          ${p.walkVideo && p.walkBasis ? `<p class="walk-basis">${esc(p.walkBasis)}</p>` : ""}
        </div>
      </section>
      <div class="cs-body tail" data-pose="kick" data-color="orange" data-bot="0.78 0.6 0.5 -0.6 1 1.2" data-bot-m="0.5 0.5 0 0 0">
        <div class="cs-text">
          <section class="cs-sec"><h2>Decisions that mattered</h2><ul class="ticks">${(p.approach || []).map((a) => `<li>${esc(a)}</li>`).join("")}</ul></section>
          <section class="cs-sec"><h2>Where it landed</h2><p class="big">${esc(p.outcome)}</p></section>
          <section class="cs-sec"><h2>What this shows</h2><p>${esc(p.demonstrates)}</p></section>
        </div>
      </div>
      <nav class="pager" aria-label="More projects" data-bot="0.5 0.5 0 0 0">
        <a href="${projectUrl(prev)}"><span>Previous</span><b>${esc(prev.title)}</b></a>
        <a class="all" href="index.html#library"><span>Back to</span><b>All projects</b></a>
        <a class="next" href="${projectUrl(next)}"><span>Next</span><b>${esc(next.title)}</b></a>
      </nav>`;
  }

  /* ---------- about ---------- */

  function renderAbout() {
    const mark = document.getElementById("page-mark");
    if (mark) mark.innerHTML = wordmark("NYANG’OR");
    document.querySelectorAll("[data-resume-link]").forEach((a) => (a.href = config.resumeFile || "#"));
    document.querySelectorAll("[data-link='email']").forEach((a) => (a.href = `mailto:${(config.contact || {}).email}`));
  }

  /* ---------- boot ---------- */

  window.Portfolio = { esc, coverArt, plateHtml, aiSVG, rowHtml, wordmark, getYouTubeId, projects };

  renderNav();
  // The home page is the header and the carousel; Projects, Proof and Experience reuse the same pieces.
  document.querySelectorAll("[data-wordmark]").forEach((el) => (el.innerHTML = wordmark(el.dataset.wordmark)));
  if (["home", "work", "proof", "experience"].includes(page)) {
    renderHome();
    renderLibrary();
  }
  if (page === "project") renderCase();
  if (page === "about") renderAbout();
  renderFooter();
  if (page === "home") renderRail();
})();
