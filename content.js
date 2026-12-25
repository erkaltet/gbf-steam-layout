// GBF Steam Layout prototype — display only.
// No gameplay automation, no network requests, no data collection.
// It only adds side panels, mirrors visible status/banner text already on
// the page, and scales/centers the game column. Alt+S toggles it.
(() => {
  const KEY_ON = "gbfsl-on";
  const KEY_SCALE = "gbfsl-scale-v3";
  const KEY_NOTES = "gbfsl-notes";
  const KEY_COMPACT = "gbfsl-compact";
  let compact = localStorage.getItem(KEY_COMPACT) !== "0";
  let currency = JSON.parse(localStorage.getItem("gbfsl-currency") || "{}");
  // Default: fit the home screen height to the window, Steam-style.
  const autoScale = Math.min(1.7, Math.max(1.15, window.innerHeight / 520));
  let scale = Number(localStorage.getItem(KEY_SCALE)) || +autoScale.toFixed(2);
  let on = localStorage.getItem(KEY_ON) !== "0";

  const left = document.createElement("aside");
  left.className = "gbfsl-panel gbfsl-left";
  left.innerHTML = `
    <div class="gbfsl-title">GRANBLUE FANTASY</div>
    <div class="gbfsl-heading">Stats</div>
    <div class="gbfsl-section">STATUS</div>
    <div class="gbfsl-status" id="gbfsl-status">Open Home to mirror your status here.</div>
    <div class="gbfsl-section">MENU</div>
    <nav class="gbfsl-nav">
      <a href="#mypage">Home</a>
      <a href="#quest">Quest</a>
      <a href="#quest/assist">Backup / Raid Finder</a>
      <a href="#party/index/0/0">Party</a>
      <a href="#gacha">Draw</a>
      <a href="https://gbf.wiki/" target="_blank" rel="noreferrer">GBF Wiki ↗</a>
    </nav>
    <div class="gbfsl-section">DISPLAY SIZE</div>
    <div class="gbfsl-row">
      <button class="gbfsl-btn" id="gbfsl-smaller" type="button">− Smaller</button>
      <button class="gbfsl-btn" id="gbfsl-bigger" type="button">+ Bigger</button>
    </div>
    <button class="gbfsl-btn" id="gbfsl-compact" type="button">Compact: ON</button>
    <p class="gbfsl-sub">Alt+S toggles this layout.</p>`;

  const right = document.createElement("aside");
  right.className = "gbfsl-panel gbfsl-right";
  right.innerHTML = `
    <div class="gbfsl-title">EVENTS / CAMPAIGNS</div>
    <div class="gbfsl-clock" id="gbfsl-clock">--:--</div>
    <div class="gbfsl-sub" id="gbfsl-reset">Daily reset 05:00 JST</div>
    <div class="gbfsl-section">BANNERS</div>
    <div class="gbfsl-banners" id="gbfsl-banners">
      <div class="gbfsl-sub">Open Home to mirror event banners here.</div>
    </div>
    <div class="gbfsl-section">GAMEPLAY</div>
    <nav class="gbfsl-nav">
      <a href="#quest">Quest</a>
      <a href="#quest/assist">Backup</a>
      <a href="#party/index/0/0">Party</a>
      <a href="#gacha">Draw</a>
    </nav>
    <div class="gbfsl-section">NOTES</div>
    <textarea class="gbfsl-notes" id="gbfsl-notes" placeholder="Spark plan, grids to finish, crew notes..."></textarea>
    <p class="gbfsl-sub">Notes stay in this browser only.</p>`;


  const cloud = document.createElement("div");
  cloud.style.cssText = "position:fixed;inset:0;z-index:0;pointer-events:none;background:url(" + chrome.runtime.getURL("assets/cloud.png") + ") center/cover no-repeat;opacity:.9;";
  document.body.appendChild(cloud);
  const islands = document.createElement("div");
  islands.className = "gbfsl-islands";
  islands.innerHTML = `<svg viewBox="0 0 400 160" preserveAspectRatio="none"><path d="M20 60 Q90 20 170 55 Q230 80 180 95 L120 150 L95 100 Q30 95 20 60Z" fill="rgba(120,160,190,.28)"/><path d="M250 45 Q320 15 380 45 Q395 70 340 80 L300 125 L285 82 Q245 72 250 45Z" fill="rgba(120,160,190,.22)"/></svg>`;
  islands.style.cssText = "position:fixed;left:0;right:0;bottom:4%;height:180px;z-index:0;opacity:.8;pointer-events:none;";
  islands.querySelector("svg").style.cssText = "width:100%;height:100%;display:block;";
  document.body.appendChild(islands);
  const rail = document.createElement("nav");
  rail.className = "gbfsl-rail";
  const icon = (path) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${path}</svg>`;
  rail.innerHTML = `
    <a title="News" target="_blank" rel="noopener" href="https://granbluefantasy.jp/en/news/">${icon('<path d="M4 5h13v14H6a2 2 0 0 1-2-2z"/><path d="M17 8h3v9a2 2 0 0 1-2 2"/><path d="M7 9h7M7 13h7"/>')}</a>
    <a title="GBF Wiki" target="_blank" rel="noopener" href="https://gbf.wiki/">${icon('<path d="M5 4h11a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3z"/><path d="M5 17a3 3 0 0 1 3-3h11"/>')}</a>
    <button type="button" title="Compact mode" data-rail="compact">${icon('<path d="M4 6h16M4 12h16M4 18h10"/>')}</button>
    <button type="button" title="Notes" data-rail="notes">${icon('<path d="M6 3h9l4 4v14H6z"/><path d="M15 3v4h4M9 12h6M9 16h6"/>')}</button>
    <button type="button" title="Steam layout on/off (Alt+S)" data-rail="toggle">${icon('<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.5 4.5l2 2M17.5 17.5l2 2M19.5 4.5l-2 2M6.5 17.5l-2 2"/>')}</button>`;
  document.body.appendChild(rail);
  rail.querySelector('[data-rail="compact"]').addEventListener("click", () => left.querySelector("#gbfsl-compact")?.click());
  rail.querySelector('[data-rail="notes"]').addEventListener("click", () => {
    const notes = right.querySelector(".gbfsl-notes");
    right.scrollTo({ top: right.scrollHeight, behavior: "smooth" });
    notes.focus();
  });
  rail.querySelector('[data-rail="toggle"]').addEventListener("click", () => toggle.click());

  const toggle = document.createElement("button");
  toggle.id = "gbfsl-toggle";
  toggle.type = "button";

  let effectiveScale = scale;
  function apply() {
    const battle = /^#raid(_multi)?\//.test(location.hash);
    effectiveScale = battle ? Math.max(1, Math.min(1.6, window.innerHeight / 600)) : scale;
    document.documentElement.classList.toggle("gbfsl-battle", on && battle);
    document.documentElement.classList.toggle("gbfsl-on", on);
    document.documentElement.classList.toggle("gbfsl-compact", on && compact);
    const compactBtn = left.querySelector("#gbfsl-compact");
    if (compactBtn) compactBtn.textContent = compact ? "Compact: ON" : "Compact: OFF";
    localStorage.setItem(KEY_COMPACT, compact ? "1" : "0");
    document.documentElement.style.setProperty("--gbfsl-scale", String(effectiveScale));
    const hidePanels = !on || document.documentElement.classList.contains("gbfsl-battle");
    left.style.display = hidePanels ? "none" : "";
    right.style.display = hidePanels ? "none" : "";
    rail.style.display = hidePanels ? "none" : "";
    islands.style.display = hidePanels ? "none" : "";
    cloud.style.display = hidePanels ? "none" : "";
    toggle.textContent = on ? "Steam layout: ON" : "Steam layout: OFF";
    // When off, the panel is hidden, so float the toggle on the body instead.
    if (document.body && toggle.isConnected) {
      if (on && !document.documentElement.classList.contains("gbfsl-battle")) left.querySelector(".gbfsl-heading").after(toggle);
      else document.body.appendChild(toggle);
    }
    toggle.style.cssText = (on && !document.documentElement.classList.contains("gbfsl-battle")) ? "" : "position:fixed;left:16px;bottom:16px;z-index:2147483001;";
    localStorage.setItem(KEY_ON, on ? "1" : "0");
    localStorage.setItem(KEY_SCALE, String(scale));
    fitBodyHeight();
  }

  function fitBodyHeight() {
    const game = document.querySelector("#mobage-game-container, #gree-game-container");
    if (!game || !on) { document.body.style.minHeight = ""; return; }
    const h = Math.max(game.scrollHeight, game.offsetHeight) * effectiveScale;
    document.body.style.minHeight = `${Math.ceil(h)}px`;
  }

  function scanCurrency() {
    const found = {
      Rupies: ".prt-info-possessed .prt-lupi, .prt-lupi",
      Crystals: ".prt-info-possessed .prt-stone, .prt-stone",
      JP: ".prt-info-possessed .prt-jp, .prt-jp",
    };
    let changed = false;
    for (const [label, selector] of Object.entries(found)) {
      for (const el of document.querySelectorAll(selector)) {
        const match = el.innerText.replace(/\s+/g, " ").match(/[\d][\d,]*/);
        if (match && currency[label] !== match[0]) {
          currency[label] = match[0];
          changed = true;
          break;
        }
      }
    }
    if (changed) localStorage.setItem("gbfsl-currency", JSON.stringify(currency));
  }

  function mirrorStatus() {
    const box = left.querySelector("#gbfsl-status");
    if (!box) return;
    const parts = [];
    const status = document.querySelector(".prt-status, .prt-user-info");
    if (status) parts.push(status.innerText.trim());
    const header = document.querySelector(".cnt-global-header");
    if (header) {
      const headerText = header.innerText.replace(/\n{2,}/g, "\n").trim();
      if (headerText) parts.push(headerText);
    }
    const lines = parts.join("\n").split("\n").map((x) => x.trim()).filter(Boolean)
      .filter((x) => x !== "Stats");
    if (!(lines.length >= 3 || lines.some((l) => /Rank\s*\d+|lvl\s*\d+|Crew/i.test(l)))) {
      const cached = localStorage.getItem("gbfsl-status-html");
      if (cached && box.innerHTML !== cached) box.innerHTML = cached;
      return;
    }
    const rows = [];
    for (let i = 0; i < lines.length; i++) {
      if ((lines[i] === "Rank" || lines[i] === "Class lvl") && /^\d+$/.test(lines[i + 1] || "")) {
        rows.push([lines[i], lines[++i]]);
      } else if (i === lines.length - 1 && lines.length > 4) {
        rows.push(["Location", lines[i]]);
      } else {
        rows.push([lines[i], ""]);
      }
    }
    for (const label of ["Rupies", "Crystals", "JP"]) {
      if (currency[label]) {
        const num = Number(String(currency[label]).replace(/,/g, ""));
        rows.push([label, Number.isFinite(num) ? num.toLocaleString("en-US") : currency[label]]);
      }
    }
    const crystals = Number(String(currency.Crystals || "").replace(/,/g, ""));
    if (Number.isFinite(crystals) && crystals > 0) {
      rows.push(["Spark pulls", `${Math.floor(crystals / 300)} / 300`]);
    }
    const esc = (x) => x.replace(/[&<>"']/g, (c) => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
    const html = rows.map(([k, v]) =>
      `<div class="gbfsl-stat-row"><span>${esc(k)}</span><b>${esc(v)}</b></div>`).join("");
    if (box.innerHTML !== html) box.innerHTML = html;
    localStorage.setItem("gbfsl-status-html", html);
  }

  function mirrorBanners() {
    const box = right.querySelector("#gbfsl-banners");
    const imgs = [...document.querySelectorAll(
      ".prt-campaign-banners img, .cnt-campaign img, .prt-banner img"
    )].filter((img) => img.src && img.naturalWidth >= 200).slice(0, 6);
    if (!box) return;
    if (!imgs.length) {
      if (!box.dataset.sig) {
        try {
          const cached = JSON.parse(localStorage.getItem("gbfsl-banners") || "[]");
          if (cached.length) {
            box.dataset.sig = cached.join("|");
            box.innerHTML = "";
            for (const src of cached) {
              const copy = document.createElement("img");
              copy.src = src; copy.alt = "Event banner";
              box.appendChild(copy);
            }
          }
        } catch {}
      }
      return;
    }
    const sig = imgs.map((i) => i.src).join("|");
    if (box.dataset.sig === sig) return;
    box.dataset.sig = sig;
    localStorage.setItem("gbfsl-banners", JSON.stringify(imgs.map((i) => i.src)));
    box.innerHTML = "";
    for (const img of imgs) {
      const copy = document.createElement("img");
      copy.src = img.src;
      copy.alt = img.alt || "Event banner";
      box.appendChild(copy);
    }
  }

  function tickClock() {
    const now = new Date();
    const jst = new Date(now.toLocaleString("en-US", { timeZone: "Asia/Tokyo" }));
    const clock = right.querySelector("#gbfsl-clock");
    const reset = right.querySelector("#gbfsl-reset");
    if (clock) clock.textContent = jst.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" }) + " JST";
    const next = new Date(jst);
    next.setHours(5, 0, 0, 0);
    if (jst >= next) next.setDate(next.getDate() + 1);
    const mins = Math.floor((next - jst) / 60000);
    if (reset) reset.textContent = `Daily reset in ${Math.floor(mins / 60)}h ${mins % 60}m (05:00 JST)`;
  }

  function mount() {
    if (!document.body || left.isConnected) return;
    document.body.append(left, right);
    left.querySelector(".gbfsl-heading").after(toggle);
    const notes = right.querySelector("#gbfsl-notes");
    notes.value = localStorage.getItem(KEY_NOTES) || "";
    notes.addEventListener("input", () => localStorage.setItem(KEY_NOTES, notes.value));
    left.querySelector("#gbfsl-smaller").addEventListener("click", () => { scale = Math.max(1, +(scale - 0.1).toFixed(2)); apply(); });
    left.querySelector("#gbfsl-bigger").addEventListener("click", () => { scale = Math.min(2.6, +(scale + 0.1).toFixed(2)); apply(); });
    toggle.addEventListener("click", () => { on = !on; apply(); });
    left.querySelector("#gbfsl-compact").addEventListener("click", () => { compact = !compact; apply(); });
    apply();
    tickClock();
    setInterval(() => { tickClock(); scanCurrency(); mirrorStatus(); mirrorBanners(); fitBodyHeight(); }, 1000);
  }

  document.addEventListener("keydown", (e) => {
    if (e.altKey && e.key.toLowerCase() === "s") { on = !on; apply(); }
  });
  window.addEventListener("resize", fitBodyHeight);
  window.addEventListener("hashchange", apply);
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", mount);
  else mount();
})();
