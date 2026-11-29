/* Compare cars and race them on a track */
(function () {
  "use strict";
  const { esc } = CA, $ = s => document.querySelector(s);
  const byMake = Object.fromEntries(MAKES.map(m => [m.id, m]));
  const byId = Object.fromEntries(SPECS.map(s => [s.id, s]));
  const name = s => `${(byMake[s.make] || { n: s.make }).n} ${s.model}`;
  const full = s => `${name(s)} ${s.ver} (${s.year})`;
  const COLORS = ["#ff7a3d", "#4da3ff", "#46e08a", "#ffd84d"];
  const fmt = (n, d = 0) => n == null || !isFinite(n) ? "—" : n.toLocaleString("en", { maximumFractionDigits: d, minimumFractionDigits: d });
  const money = n => "$" + fmt(n);
  const sorted = SPECS.slice().sort((a, b) => name(a).localeCompare(name(b)) || a.year - b.year);

  // ---------- picking ----------
  const params = new URLSearchParams(location.search);
  let picks = (params.get("cars") || "corolla,model3,911,chiron").split(",").filter(id => byId[id]).slice(0, 4);
  while (picks.length < 2) picks.push(["corolla", "model3"][picks.length]);
  function syncUrl() { history.replaceState(null, "", "?cars=" + picks.filter(Boolean).join(",") + location.hash); }
  const opts = sel => `<option value="">— none —</option>` + ["ev", "hybrid", "petrol", "diesel"].map(f => `<optgroup label="${{ ev: "Electric", hybrid: "Hybrid", petrol: "Petrol", diesel: "Diesel" }[f]}">${sorted.filter(s => s.fuel === f).map(s => `<option value="${s.id}"${s.id === sel ? " selected" : ""}>${esc(full(s))}</option>`).join("")}</optgroup>`).join("");
  function renderSlots() {
    $("#slots").innerHTML = [0, 1, 2, 3].map(i => {
      const s = byId[picks[i]];
      return `<div class="slot" style="--c:${COLORS[i]}"><div class="slot-art">${s ? CarArt.wiki(s.make + " " + s.model, s.shape, s.id, { hue: hueOf(COLORS[i]), label: name(s) }) : '<div class="slot-empty">Add a car</div>'}</div>
        <select data-i="${i}" aria-label="Car ${i + 1}">${opts(picks[i])}</select></div>`;
    }).join("");
    CarArt.loadWiki($("#slots"));
  }
  function hueOf(hex) { const r = parseInt(hex.slice(1, 3), 16) / 255, g = parseInt(hex.slice(3, 5), 16) / 255, b = parseInt(hex.slice(5, 7), 16) / 255, mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn;
    if (!d) return 0; let h = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; return Math.round(h * 60 + 360) % 360; }
  $("#slots").addEventListener("change", e => { const s = e.target.closest("select"); if (!s) return; picks[+s.dataset.i] = s.value; syncUrl(); renderSlots(); renderCompare(); resetRace(); });

  // ---------- comparison ----------
  const energy = s => s.fuel === "ev" ? s.cons * +$("#pElec").value : s.cons * +$("#pFuel").value; // $ per 100 km
  const METRICS = [
    ["Performance", [
      ["Power", s => s.hp, v => fmt(v) + " hp", 1], ["Torque", s => s.nm, v => fmt(v) + " Nm", 1],
      ["0–100 km/h", s => s.acc, v => v == null ? "can't reach 100" : fmt(v, 1) + " s", -1], ["Top speed", s => s.top, v => fmt(v) + " km/h", 1],
      ["Power to weight", s => s.hp / s.kg * 1000, v => fmt(v) + " hp/tonne", 1], ["Weight", s => s.kg, v => fmt(v) + " kg", -1]]],
    ["Endurance", [
      ["Typical lifespan", s => s.life, v => fmt(v) + " km", 1], ["Durability score", s => s.dur, v => fmt(v) + " / 10", 1],
      ["Range on a full charge or tank", s => s.fuel === "ev" ? s.range : Math.round((s.kg > 2000 ? 80 : s.kg > 1400 ? 60 : 45) / s.cons * 100), v => "about " + fmt(v) + " km", 1]]],
    ["Costs", [
      ["Price when new", s => s.price, money, -1], ["Energy use", s => s.cons, (v, s) => fmt(v, 1) + (s.fuel === "ev" ? " kWh" : " L") + "/100 km", 0],
      ["Energy cost per 100 km", energy, v => money(v).replace(/^\$(\d+)$/, "$$$1") + "", -1, 2],
      ["Energy cost per year", s => energy(s) * +$("#kmYear").value / 100, money, -1],
      ["Estimated 5-year cost", s => energy(s) * +$("#kmYear").value / 100 * 5 + s.price * .45, money, -1]]]
  ];
  function renderCompare() {
    const cars = picks.map((id, i) => byId[id] ? { s: byId[id], c: COLORS[i] } : null).filter(Boolean);
    if (!cars.length) { $("#cmp").innerHTML = '<p class="muted">Pick at least one car.</p>'; return; }
    $("#cmp").innerHTML = `<div class="cmp-head">${cars.map(({ s, c }) => `<div style="--c:${c}"><b>${esc(name(s))}</b><small>${esc(s.ver)} · ${s.year} · ${{ ev: "electric", hybrid: "hybrid", petrol: "petrol", diesel: "diesel" }[s.fuel]}</small></div>`).join("")}</div>` +
      METRICS.map(([group, rows]) => `<h3 class="cmp-group">${group}</h3>` + rows.map(([label, get, show, better, dec]) => {
        const vals = cars.map(({ s }) => get(s)), nums = vals.filter(v => v != null && isFinite(v));
        const max = Math.max(...nums, 0) || 1, best = better ? (better > 0 ? Math.max(...nums) : Math.min(...nums)) : null;
        return `<div class="cmp-row"><div class="cmp-label">${label}</div><div class="cmp-bars">${cars.map(({ s, c }, i) => {
          const v = vals[i], w = v == null || !isFinite(v) ? 0 : Math.max(2, v / max * 100);
          const txt = label === "Energy cost per 100 km" ? (v == null ? "—" : "$" + fmt(v, 2)) : show(v, s);
          return `<div class="cmp-bar${best != null && v === best && nums.length > 1 ? " best" : ""}"><i style="width:${w}%;background:${c}"></i><span>${txt}</span></div>`;
        }).join("")}</div></div>`;
      }).join("")).join("");
  }
  ["pFuel", "pElec", "kmYear"].forEach(id => $("#" + id).addEventListener("input", renderCompare));

  // ---------- rankings ----------
  const RCOLS = [["Car", s => full(s), 1], ["Power (hp)", s => s.hp, -1], ["0–100 (s)", s => s.acc == null ? 999 : s.acc, 1], ["Top (km/h)", s => s.top, -1], ["hp/tonne", s => Math.round(s.hp / s.kg * 1000), -1],
    ["Price ($)", s => s.price, 1], ["Lifespan (km)", s => s.life, -1], ["Durability", s => s.dur, -1]];
  let rsort = 1, rdir = -1;
  function renderRank() {
    $("#nspecs").textContent = SPECS.length;
    const list = SPECS.slice().sort((a, b) => { const x = RCOLS[rsort][1](a), y = RCOLS[rsort][1](b); return (typeof x === "string" ? x.localeCompare(y) : x - y) * rdir; });
    $("#rtable").innerHTML = `<thead><tr><th></th>${RCOLS.map((c, i) => `<th class="sortable${i === rsort ? " on" : ""}" data-i="${i}">${c[0]}${i === rsort ? (rdir > 0 ? " ▲" : " ▼") : ""}</th>`).join("")}</tr></thead><tbody>${list.map(s =>
      `<tr class="addrow" data-id="${s.id}" title="Add to comparison"><td class="thumb">${CarArt.wiki(s.make + " " + s.model, s.shape, s.make + s.model, { label: name(s) })}</td><td><strong>${esc(name(s))}</strong><br><small class="muted">${esc(s.ver)} · ${s.year}</small></td>
      <td>${fmt(s.hp)}</td><td>${s.acc == null ? "—" : fmt(s.acc, 1)}</td><td>${fmt(s.top)}</td><td>${fmt(s.hp / s.kg * 1000)}</td><td>${fmt(s.price)}</td><td>${fmt(s.life)}</td><td>${s.dur}</td></tr>`).join("")}</tbody>`;
    CarArt.loadWiki($("#rtable"));
  }
  $("#rtable").addEventListener("click", e => {
    const th = e.target.closest("th.sortable"); if (th) { const i = +th.dataset.i; rdir = i === rsort ? -rdir : RCOLS[i][2]; rsort = i; renderRank(); return; }
    const tr = e.target.closest("tr.addrow"); if (!tr) return;
    const free = picks.findIndex((p, i) => i < 4 && !byId[p]); const slot = free >= 0 ? free : picks.length < 4 ? picks.length : 3;
    picks[slot] = tr.dataset.id; syncUrl(); renderSlots(); renderCompare(); resetRace(); $("#compare").scrollIntoView({ behavior: "smooth" });
  });

  // ---------- race ----------
  const canvas = $("#track"), ctx = canvas.getContext("2d");
  const W = 1000, H = 560, G = 9.81;
  const TRACKS = {
    circuit: { len: 3400, pts: [[140, 470], [520, 490], [800, 470], [900, 380], [860, 290], [720, 260], [620, 300], [520, 230], [560, 120], [720, 90], [860, 110], [900, 60], [700, 40], [360, 50], [180, 90], [100, 200], [170, 300], [90, 380]] },
    oval: { len: 2500, pts: [[200, 460], [500, 470], [800, 460], [910, 380], [930, 280], [910, 180], [800, 100], [500, 90], [200, 100], [90, 180], [70, 280], [90, 380]] },
    drag: { len: 400, straight: true }
  };
  let trackKey = "circuit", path = null, raceCars = [], running = false, simT = 0, lastTs = 0, lightsT = -1, goT = -1;

  function catmull(pts, n) {
    const out = [], N = pts.length;
    for (let i = 0; i < N; i++) {
      const p0 = pts[(i - 1 + N) % N], p1 = pts[i], p2 = pts[(i + 1) % N], p3 = pts[(i + 2) % N];
      for (let k = 0; k < n; k++) {
        const t = k / n, t2 = t * t, t3 = t2 * t;
        out.push([.5 * ((2 * p1[0]) + (-p0[0] + p2[0]) * t + (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2 + (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * t3),
                  .5 * ((2 * p1[1]) + (-p0[1] + p2[1]) * t + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 + (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * t3)]);
      }
    }
    return out;
  }
  function buildPath() {
    const T = TRACKS[trackKey];
    if (T.straight) { const pts = []; for (let i = 0; i <= 400; i++) pts.push([80 + i * 2.1, 280]); return { pts, closed: false, len: T.len, seg: T.len / 400, R: pts.map(() => Infinity) }; }
    const pts = catmull(T.pts, 60), n = pts.length; let px = 0; const cum = [0];
    for (let i = 1; i <= n; i++) { const a = pts[i - 1], b = pts[i % n]; px += Math.hypot(b[0] - a[0], b[1] - a[1]); cum.push(px); }
    // resample evenly
    const M = 1200, even = []; let j = 0;
    for (let k = 0; k < M; k++) { const d = k / M * px; while (cum[j + 1] < d) j++; const t = (d - cum[j]) / (cum[j + 1] - cum[j] || 1), a = pts[j % n], b = pts[(j + 1) % n]; even.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]); }
    const mPerPx = T.len / px, R = even.map((p, i) => { // circumradius from neighbours, in metres
      const a = even[(i - 6 + M) % M], c = even[(i + 6) % M], ab = Math.hypot(p[0] - a[0], p[1] - a[1]), bc = Math.hypot(c[0] - p[0], c[1] - p[1]), ca = Math.hypot(a[0] - c[0], a[1] - c[1]);
      const area = Math.abs((p[0] - a[0]) * (c[1] - a[1]) - (p[1] - a[1]) * (c[0] - a[0])) / 2; return area < 1e-6 ? Infinity : ab * bc * ca / (4 * area) * mPerPx; });
    return { pts: even, closed: true, len: T.len, seg: T.len / M, R };
  }
  const GRIP = { supercar: 1.3, coupe: 1.12, roadster: 1.12, sedan: .98, hatch: .97, small: .9, suv: .9, offroad: .82, pickup: .82, van: .8, minivan: .85, wagon: .97, vintage: .6, truck: .7, racing: 1.6 };
  function makeRacer(s, i) {
    const vt = s.top / 3.6, mu = GRIP[s.shape] || 1;
    const a0 = s.acc ? Math.min(14, vt / (2 * s.acc) * Math.log((vt + 27.78) / (vt - 27.78))) : 0.8; // matches the 0-100 time
    const brake = mu * G * .92, M = path.R.length;
    const prof = path.R.map(r => Math.min(vt, Math.sqrt(mu * G * r)));
    for (let pass = 0; pass < 2; pass++) for (let k = M - 1; k >= 0; k--) { const nx = path.closed ? prof[(k + 1) % M] : (k + 1 < M ? prof[k + 1] : vt); prof[k] = Math.min(prof[k], Math.sqrt(nx * nx + 2 * brake * path.seg)); }
    return { s, i, color: COLORS[i], vt, a0, prof, d: 0, v: 0, done: null, laps: [], lapStart: 0 };
  }
  function resetRace() {
    running = false; simT = 0; lightsT = -1; $("#lights").hidden = true; $("#go").textContent = "▶ Start race";
    path = buildPath();
    raceCars = picks.map((id, i) => byId[id] ? makeRacer(byId[id], i) : null).filter(Boolean);
    $("#raceinfo").textContent = TRACKS[trackKey].straight ? "A quarter-mile style sprint from a standing start." : `Track length ${fmt(path.len / 1000, 1)} km. Times are simulated, not real lap records.`;
    sizeCanvas(); drawBoard();
  }
  function sizeCanvas() { const r = canvas.getBoundingClientRect(), dpr = Math.min(2, devicePixelRatio || 1); canvas.width = r.width * dpr; canvas.height = r.width * H / W * dpr; draw(); }
  const laps = () => TRACKS[trackKey].straight ? 1 : +$("#laps").value;
  function step(dt) {
    const total = laps() * path.len, M = path.R.length;
    raceCars.forEach(c => {
      if (c.done != null) return;
      const idx = Math.floor((c.d % path.len) / path.seg) % M, nidx = path.closed ? (idx + 1) % M : Math.min(idx + 1, M - 1);
      const acc = c.a0 * Math.max(0, 1 - (c.v / c.vt) ** 2);
      let v = c.v + acc * dt; v = Math.min(v, c.prof[nidx], c.prof[idx] + 0.5); c.v = Math.max(0, v);
      const before = Math.floor(c.d / path.len); c.d += c.v * dt; const after = Math.floor(c.d / path.len);
      if (after > before && !TRACKS[trackKey].straight) { c.laps.push(simT - c.lapStart); c.lapStart = simT; }
      if (c.d >= total) { c.d = total; c.done = simT; if (TRACKS[trackKey].straight) c.laps = [simT]; }
    });
  }
  function posAt(d, lane) {
    const P = path.pts, M = P.length, f = (path.closed ? (d % path.len) : Math.min(d, path.len - .01)) / path.seg, i = Math.floor(f) % M, t = f - Math.floor(f);
    const a = P[i], b = P[path.closed ? (i + 1) % M : Math.min(i + 1, M - 1)], x = a[0] + (b[0] - a[0]) * t, y = a[1] + (b[1] - a[1]) * t;
    let dx = b[0] - a[0], dy = b[1] - a[1]; const L = Math.hypot(dx, dy) || 1; dx /= L; dy /= L;
    return { x: x - dy * lane, y: y + dx * lane, ang: Math.atan2(dy, dx) };
  }
  function draw() {
    const k = canvas.width / W; ctx.setTransform(k, 0, 0, k, 0, 0); ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = "#14321f"; ctx.fillRect(0, 0, W, H);
    for (let i = 0; i < 40; i++) { ctx.fillStyle = i % 2 ? "rgba(255,255,255,.015)" : "rgba(0,0,0,.04)"; ctx.fillRect(0, i * 14, W, 14); }
    if (!path) return;
    const P = path.pts, stroke = (w, col, dash) => { ctx.beginPath(); P.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); if (path.closed) ctx.closePath(); ctx.lineWidth = w; ctx.strokeStyle = col; ctx.setLineDash(dash || []); ctx.lineJoin = "round"; ctx.stroke(); ctx.setLineDash([]); };
    stroke(58, "#0e2417"); stroke(50, "#d8d8d8", [14, 14]); stroke(44, "#3a3f4a"); stroke(2, "rgba(255,255,255,.35)", [18, 18]);
    if (!path.closed) { ctx.fillStyle = "#fff"; ctx.font = "600 13px Inter, sans-serif"; ctx.fillText("0 m", 66, 320); ctx.fillText("400 m", P[P.length - 1][0] - 20, 320); }
    // start / finish line
    const s0 = posAt(0, 0), fin = path.closed ? s0 : posAt(path.len - .02, 0);
    [s0, fin].forEach((q, n) => { if (n && path.closed) return; ctx.save(); ctx.translate(q.x, q.y); ctx.rotate(q.ang + Math.PI / 2); for (let r = 0; r < 2; r++) for (let c = -5; c < 5; c++) { ctx.fillStyle = (r + c) % 2 ? "#fff" : "#111"; ctx.fillRect(c * 4.4, r * 4.4 - 4.4, 4.4, 4.4); } ctx.restore(); });
    // cars
    raceCars.forEach((c, n) => {
      const lane = (n - (raceCars.length - 1) / 2) * 9.5, q = posAt(c.d, lane);
      ctx.save(); ctx.translate(q.x, q.y); ctx.rotate(q.ang);
      ctx.fillStyle = "rgba(0,0,0,.35)"; ctx.fillRect(-10, -4, 22, 10);
      ctx.fillStyle = c.color; ctx.strokeStyle = "#111"; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.roundRect(-11, -5, 22, 10, 3); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "rgba(200,235,255,.9)"; ctx.fillRect(1, -3.5, 5, 7); ctx.restore();
      ctx.fillStyle = "#fff"; ctx.font = "700 11px Inter, sans-serif"; ctx.textAlign = "center"; ctx.fillText(n + 1, q.x, q.y - 12);
    });
  }
  function drawBoard() {
    const order = raceCars.slice().sort((a, b) => (a.done != null && b.done != null) ? a.done - b.done : (b.d - a.d));
    const leader = order[0];
    $("#board").innerHTML = order.map((c, p) => {
      const gap = c === leader ? "" : c.done != null && leader.done != null ? "+" + fmt(c.done - leader.done, 2) + " s" : "-" + fmt(leader.d - c.d) + " m";
      const lapTxt = c.laps.length ? (TRACKS[trackKey].straight ? "" : "best lap " + fmt(Math.min(...c.laps), 2) + " s") : "";
      return `<li style="--c:${c.color}"><span class="pos">${p + 1}</span><span class="who"><b>${c.i + 1}. ${esc(name(c.s))}</b><small>${c.done != null ? "Finished in " + fmt(c.done, 2) + " s" : fmt(c.v * 3.6) + " km/h"}${lapTxt ? " · " + lapTxt : ""}</small></span><span class="gap">${gap}</span></li>`;
    }).join("") || '<li class="muted">Pick cars above.</li>';
  }
  function frame(ts) {
    const dtReal = Math.min(.05, (ts - (lastTs || ts)) / 1000); lastTs = ts;
    if (lightsT >= 0) { // start lights
      lightsT += dtReal; const lit = Math.min(3, Math.floor(lightsT / .6)); $("#lights").querySelectorAll("i").forEach((el, i) => el.classList.toggle("on", i < lit));
      if (lightsT > 2.2) { lightsT = -1; goT = 0; $("#lights").querySelectorAll("i").forEach(el => el.classList.remove("on")); $("#lights").classList.add("go"); running = true; }
    }
    if (goT >= 0) { goT += dtReal; if (goT > .8) { goT = -1; $("#lights").hidden = true; $("#lights").classList.remove("go"); } }
    {
    }
    if (running) {
      let t = dtReal * +$("#tspeed").value; while (t > 0) { const h = Math.min(.02, t); simT += h; step(h); t -= h; }
      if (raceCars.every(c => c.done != null)) { running = false; $("#go").textContent = "▶ Race again"; }
      drawBoard();
    }
    draw(); requestAnimationFrame(frame);
  }
  $("#go").addEventListener("click", () => {
    if (running || lightsT >= 0) return;
    if (raceCars.some(c => c.done != null || c.d > 0)) resetRace();
    if (!raceCars.length) return;
    $("#lights").hidden = false; lightsT = 0; $("#go").textContent = "Racing…";
  });
  $("#reset").addEventListener("click", resetRace);
  $("#laps").addEventListener("change", resetRace);
  $("#trackSel").addEventListener("click", e => { const b = e.target.closest("button"); if (!b) return; trackKey = b.dataset.t; document.querySelectorAll("#trackSel button").forEach(x => x.classList.toggle("on", x === b)); resetRace(); });
  window.addEventListener("resize", sizeCanvas);

  renderSlots(); renderCompare(); renderRank(); resetRace(); requestAnimationFrame(frame);
})();
