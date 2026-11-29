/* Globe of car makers by country, with a year slider */
(function () {
  "use strict";
  const { NOW, esc, years, activeIn } = CA;
  const $ = s => document.querySelector(s);
  const canvas = $("#globe"), ctx = canvas.getContext("2d"), tip = $("#tip");
  const isoToCode = {}; Object.entries(COUNTRIES).forEach(([c, v]) => isoToCode[v[1]] = c);
  const flag = c => c && c.length === 2 ? String.fromCodePoint(...[...c].map(ch => 127397 + ch.charCodeAt(0))) : "🏳️";
  let year = NOW, features = [], hover = null, selected = null, spinning = true, playing = null, region = "", zoom = 1, baseScale = 300, W = 600;
  $("#year").max = NOW; $("#year").value = NOW;

  // moments in car history shown under the year
  const ERAS = [[1886, "Karl Benz patents the first petrol car"], [1900, "Steam, electric and petrol cars compete"], [1908, "Ford Model T: cars for everyone"], [1914, "World War I: factories build for the war"],
    [1919, "Hundreds of small makers start up"], [1929, "The Great Depression closes many brands"], [1939, "World War II stops most car making"], [1946, "Rebuilding: small, cheap cars in Europe and Japan"],
    [1955, "The booming 1950s: tail fins and chrome"], [1964, "Muscle cars and the Mini era"], [1973, "Oil crisis: smaller, thriftier cars"], [1980, "Japanese makers go global"], [1990, "Globalisation: brands merge into groups"],
    [2000, "China's car industry takes off"], [2008, "Financial crisis: Saab, Pontiac and others close"], [2015, "Electric start-ups multiply"], [2020, "The electric boom, led by China"]];
  const era = y => { let e = null; for (const x of ERAS) if (x[0] <= y) e = x; return e; };

  const projection = d3.geoOrthographic().clipAngle(90).rotate([-10, -25]);
  const path = d3.geoPath(projection, ctx);
  const ramp = t => d3.interpolateRgbBasis(["#4a2a1c", "#a23f16", "#ec5a1e", "#ffae5e", "#fff0c4"])(t);
  let counts = {}, maxCount = 1;
  function recount() {
    counts = {}; MAKES.forEach(m => { if (activeIn(m, year) && (!region || (COUNTRIES[m.c] || [])[2] === region)) counts[m.c] = (counts[m.c] || 0) + 1; });
    maxCount = Math.max(1, ...Object.values(counts));
  }

  function size() {
    const r = canvas.getBoundingClientRect(), dpr = Math.min(2, window.devicePixelRatio || 1);
    W = r.width; canvas.width = W * dpr; canvas.height = W * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    baseScale = W / 2 - 26; projection.translate([W / 2, W / 2]).scale(baseScale * zoom); draw();
  }
  function draw() {
    const R = projection.scale(), [cx, cy] = projection.translate();
    ctx.clearRect(0, 0, W, W);
    // atmosphere glow
    const glow = ctx.createRadialGradient(cx, cy, R * .96, cx, cy, R * 1.12);
    glow.addColorStop(0, "rgba(255,150,90,.32)"); glow.addColorStop(.4, "rgba(255,122,61,.12)"); glow.addColorStop(1, "rgba(255,122,61,0)");
    ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(cx, cy, R * 1.12, 0, Math.PI * 2); ctx.fill();
    // ocean, lit from the top left
    const sea = ctx.createRadialGradient(cx - R * .35, cy - R * .4, R * .1, cx, cy, R);
    sea.addColorStop(0, "#1d3358"); sea.addColorStop(.7, "#0f1d36"); sea.addColorStop(1, "#091222");
    ctx.beginPath(); path({ type: "Sphere" }); ctx.fillStyle = sea; ctx.fill();
    ctx.beginPath(); path(d3.geoGraticule10()); ctx.strokeStyle = "rgba(255,255,255,.045)"; ctx.lineWidth = .6; ctx.stroke();
    for (const f of features) {
      const c = f.code, n = c ? counts[c] || 0 : 0;
      ctx.beginPath(); path(f);
      ctx.fillStyle = n ? ramp(Math.sqrt(n / maxCount)) : "#253047";
      ctx.fill();
      const hi = f === hover || f === selected;
      ctx.strokeStyle = hi ? "#fff" : "rgba(9,14,24,.7)"; ctx.lineWidth = hi ? 1.8 : .5; ctx.stroke();
    }
    // shading so the globe looks round
    const shade = ctx.createRadialGradient(cx - R * .3, cy - R * .35, R * .2, cx, cy, R * 1.02);
    shade.addColorStop(0, "rgba(255,255,255,.07)"); shade.addColorStop(.6, "rgba(0,0,0,0)"); shade.addColorStop(1, "rgba(0,0,0,.45)");
    ctx.beginPath(); path({ type: "Sphere" }); ctx.fillStyle = shade; ctx.fill();
    // glowing markers and labels for the busiest countries on this side of the globe
    const rot = projection.rotate(), center = [-rot[0], -rot[1]], marks = [];
    for (const f of features) {
      const n = f.code ? counts[f.code] : 0; if (!n) continue;
      const ll = f.centroid || (f.centroid = d3.geoCentroid(f)); if (d3.geoDistance(ll, center) > 1.35) continue;
      const p = projection(ll); if (!p) continue; marks.push([p, n, f]);
    }
    marks.sort((a, b) => a[1] - b[1]);
    for (const [p, n] of marks) {
      const r = 2.5 + Math.sqrt(n / maxCount) * 9 * Math.min(1.6, zoom);
      const g = ctx.createRadialGradient(p[0], p[1], 0, p[0], p[1], r * 2.4);
      g.addColorStop(0, "rgba(255,240,200,.9)"); g.addColorStop(.35, "rgba(255,170,90,.45)"); g.addColorStop(1, "rgba(255,122,61,0)");
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(p[0], p[1], r * 2.4, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#fff8e8"; ctx.beginPath(); ctx.arc(p[0], p[1], Math.max(1.6, r * .32), 0, Math.PI * 2); ctx.fill();
    }
    ctx.font = "600 12px Inter, sans-serif"; ctx.textAlign = "center";
    for (const [p, n, f] of marks.slice(-Math.round(7 * zoom))) {
      const t = `${COUNTRIES[f.code][0]} ${n}`, w = ctx.measureText(t).width + 12, y = p[1] - 14 - Math.sqrt(n / maxCount) * 8;
      ctx.fillStyle = "rgba(9,13,22,.78)"; ctx.beginPath(); ctx.roundRect ? ctx.roundRect(p[0] - w / 2, y - 13, w, 19, 9) : ctx.rect(p[0] - w / 2, y - 13, w, 19); ctx.fill();
      ctx.fillStyle = "#ffe2c2"; ctx.fillText(t, p[0], y + 1);
    }
    ctx.beginPath(); path({ type: "Sphere" }); ctx.strokeStyle = "rgba(255,179,107,.4)"; ctx.lineWidth = 1.2; ctx.stroke();
  }
  function at(ev) {
    const r = canvas.getBoundingClientRect(), p = projection.invert([ev.clientX - r.left, ev.clientY - r.top]);
    if (!p || isNaN(p[0])) return null;
    const rot = projection.rotate(), center = [-rot[0], -rot[1]]; if (d3.geoDistance(p, center) > Math.PI / 2) return null;
    return features.find(f => d3.geoContains(f, p)) || null;
  }

  // drag to rotate, click to open, wheel or buttons to zoom
  let moved = false;
  d3.select(canvas).call(d3.drag()
    .on("start", () => { setSpin(false); moved = false; })
    .on("drag", e => { moved = true; const r = projection.rotate(), k = 70 / projection.scale(); projection.rotate([r[0] + e.dx * k * 3.5, Math.max(-80, Math.min(80, r[1] - e.dy * k * 3.5))]); draw(); })
    .on("end", e => { if (!moved) { const f = at(e.sourceEvent); if (f) openCountry(f); } }));
  canvas.addEventListener("mousemove", e => {
    const f = at(e); if (f !== hover) { hover = f; draw(); }
    canvas.style.cursor = f ? "pointer" : "grab";
    if (f) { const r = canvas.getBoundingClientRect(), n = f.code ? counts[f.code] || 0 : 0; tip.hidden = false; tip.style.left = (e.clientX - r.left) + "px"; tip.style.top = (e.clientY - r.top) + "px";
      tip.innerHTML = `${flag(f.code)} <b>${esc(f.properties.name)}</b><br><span>${n ? `${n} ${n === 1 ? "brand" : "brands"} building cars in ${year}` : `No brands in ${year}`}</span>`; } else tip.hidden = true;
  });
  canvas.addEventListener("mouseleave", () => { hover = null; tip.hidden = true; draw(); });
  function setZoom(z) { zoom = Math.max(1, Math.min(6, z)); projection.scale(baseScale * zoom); draw(); }
  canvas.addEventListener("wheel", e => { e.preventDefault(); setZoom(zoom * (e.deltaY < 0 ? 1.15 : 1 / 1.15)); }, { passive: false });
  $("#zin").onclick = () => setZoom(zoom * 1.4); $("#zout").onclick = () => setZoom(zoom / 1.4);
  function setSpin(on) { spinning = on; $("#spin").textContent = on ? "⏸" : "⟳"; $("#spin").title = on ? "Stop spinning" : "Spin the globe"; }
  $("#spin").onclick = () => setSpin(!spinning);
  $("#home").onclick = () => { setZoom(1); d3.transition().duration(700).tween("r", () => { const i = d3.interpolate(projection.rotate(), [-10, -25]); return t => { projection.rotate(i(t)); draw(); }; }); };

  function rotateTo(f) {
    const [x, y] = f.centroid || d3.geoCentroid(f), from = projection.rotate(), to = [-x, -y];
    d3.transition().duration(900).tween("rot", () => { const i = d3.interpolate(from, to); return t => { projection.rotate(i(t)); draw(); }; });
  }

  // side panel
  function renderSide() {
    $("#yr").textContent = year;
    const e = era(year); $("#era").textContent = e ? e[1] : "Before the motor car";
    const list = Object.entries(counts).filter(([, n]) => n).sort((a, b) => b[1] - a[1] || COUNTRIES[a[0]][0].localeCompare(COUNTRIES[b[0]][0]));
    const total = list.reduce((s, [, n]) => s + n, 0);
    const born = MAKES.filter(m => m.f === year && (!region || (COUNTRIES[m.c] || [])[2] === region)).length;
    const gone = MAKES.filter(m => m.d === year && (!region || (COUNTRIES[m.c] || [])[2] === region)).length;
    $("#gstats").innerHTML = `<div><b>${total.toLocaleString("en")}</b><span>brands active</span></div><div><b>${list.length}</b><span>countries</span></div><div><b>${born}</b><span>founded in ${year}</span></div><div><b>${gone}</b><span>closed in ${year}</span></div>`;
    const q = $("#cq").value.trim().toLowerCase();
    const max = list.length ? list[0][1] : 1;
    $("#rank").innerHTML = list.filter(([c]) => !q || COUNTRIES[c][0].toLowerCase().includes(q)).map(([c, n], i) =>
      `<button type="button" data-c="${c}"><span class="rk">${i + 1}</span><span class="fl">${flag(c)}</span><span class="nm">${esc(COUNTRIES[c][0])}<i style="width:${Math.max(3, n / max * 100)}%"></i></span><b>${n}</b></button>`).join("") || `<p class="muted">No countries match.</p>`;
  }
  $("#cq").addEventListener("input", renderSide);
  $("#rank").addEventListener("click", e => { const b = e.target.closest("button"); if (!b) return; const f = features.find(x => x.code === b.dataset.c); openCountry(f || { code: b.dataset.c, properties: { name: COUNTRIES[b.dataset.c][0] } }); });
  $("#regions").addEventListener("click", e => {
    const b = e.target.closest("button"); if (!b) return; region = b.dataset.r;
    $("#regions").querySelectorAll("button").forEach(x => x.classList.toggle("on", x === b)); recount(); renderSide(); draw();
  });
  function setYear(y) { year = +y; $("#year").value = year; recount(); renderSide(); draw(); }
  $("#year").addEventListener("input", e => { stopPlay(); setYear(e.target.value); });
  $("#today").addEventListener("click", () => { stopPlay(); setYear(NOW); });
  function stopPlay() { if (playing) { clearInterval(playing); playing = null; $("#play").textContent = "▶ Play history"; } }
  $("#play").addEventListener("click", () => {
    if (playing) return stopPlay();
    if (year >= NOW) setYear(1886);
    $("#play").textContent = "❚❚ Pause";
    playing = setInterval(() => { if (year >= NOW) return stopPlay(); setYear(year + 1); }, 110);
  });
  // era ticks under the slider
  $("#ticks").innerHTML = [1900, 1925, 1950, 1975, 2000, NOW].map(y => `<button type="button" data-y="${y}" style="left:${(y - 1886) / (NOW - 1886) * 100}%">${y}</button>`).join("");
  $("#ticks").addEventListener("click", e => { const b = e.target.closest("button"); if (b) { stopPlay(); setYear(b.dataset.y); } });

  // country window
  const modal = $("#modal");
  function openCountry(f) {
    selected = f.type ? f : null; if (f.type) rotateTo(f); setSpin(false);
    const c = f.code, makes = c ? MAKES.filter(m => m.c === c).sort((a, b) => (a.f || 9999) - (b.f || 9999)) : [];
    const on = makes.filter(m => activeIn(m, year)), off = makes.filter(m => !activeIn(m, year));
    const item = m => `<a href="index.html#make=${m.id}" data-n="${esc(m.n.toLowerCase())}"><span class="g-art">${CarArt.make(m)}</span><span><b>${esc(m.n)}</b><small>${years(m.f, m.d)}${m.m.length ? ` · ${m.m.length} famous models` : ""}</small></span></a>`;
    const oldest = makes[0], active = makes.filter(m => !m.d).length;
    $("#g-body").innerHTML = `<p class="kicker" style="margin:0">${COUNTRIES[c] ? esc(COUNTRIES[c][2]) : ""} · ${year}</p><h2 id="g-title" style="margin-right:40px"><span style="font-size:.9em">${flag(c)}</span> ${esc(f.properties.name)}</h2>` + (makes.length
      ? `<div class="facts"><div><span>Brands in the atlas</span><b>${makes.length}</b></div><div><span>Still making cars</span><b>${active}</b></div><div><span>Active in ${year}</span><b>${on.length}</b></div><div><span>Oldest</span><b>${esc(oldest.n)}${oldest.f ? ` (${oldest.f})` : ""}</b></div></div>
        ${makes.length > 8 ? `<input type="search" id="gq" placeholder="Find a brand from ${esc(f.properties.name)}…" aria-label="Find a brand" style="width:100%">` : ""}
        ${on.length ? `<h3 style="margin-top:16px;font-size:17px">Building cars in ${year}</h3><div class="mlist">${on.map(item).join("")}</div>` : ""}
        ${off.length ? `<h3 style="margin-top:20px;font-size:17px">Not active in ${year}</h3><div class="mlist" style="opacity:.75">${off.map(item).join("")}</div>` : ""}
        <p style="margin-top:16px"><a href="index.html?country=${c}">See all ${esc(COUNTRIES[c][0])} makes in the catalogue →</a></p>`
      : `<p class="muted">This atlas does not list a car brand from here yet. Many countries assemble cars designed elsewhere.</p>`);
    CarArt.loadWiki($("#g-body"));
    const gq = $("#gq"); if (gq) gq.addEventListener("input", () => { const q = gq.value.trim().toLowerCase(); $("#g-body").querySelectorAll(".mlist a").forEach(a => a.hidden = q && !a.dataset.n.includes(q)); });
    modal.hidden = false; document.body.classList.add("modal-open"); modal.querySelector(".close").focus();
    history.replaceState(null, "", c ? "#" + c : location.pathname);
    draw();
  }
  function closeCountry() { modal.hidden = true; document.body.classList.remove("modal-open"); selected = null; draw(); }
  modal.addEventListener("click", e => { if (e.target === modal || e.target.closest(".close")) closeCountry(); });
  document.addEventListener("keydown", e => { if (e.key === "Escape" && !modal.hidden) closeCountry(); });

  // load the map
  recount(); renderSide();
  fetch("https://cdn.jsdelivr.net/npm/world-atlas@2.0.2/countries-110m.json").then(r => r.json()).then(topo => {
    features = topojson.feature(topo, topo.objects.countries).features;
    features.forEach(f => f.code = isoToCode[+f.id] || null);
    size();
    const h = (location.hash || "").slice(1).toUpperCase();
    if (COUNTRIES[h]) { const f = features.find(x => x.code === h); openCountry(f || { code: h, properties: { name: COUNTRIES[h][0] } }); }
    let last = performance.now();
    (function tick(t) { if (spinning && document.visibilityState === "visible") { const r = projection.rotate(); projection.rotate([r[0] + (t - last) * 0.006, r[1]]); draw(); } last = t; requestAnimationFrame(tick); })(last);
  }).catch(() => { $("#sum").textContent = "The map could not load. Check your internet connection and reload the page."; });
  window.addEventListener("resize", size);
})();
