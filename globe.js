/* Globe of car makers by country, with a year slider */
(function () {
  "use strict";
  const { NOW, esc, badge, years, activeIn } = CA;
  const $ = s => document.querySelector(s);
  const canvas = $("#globe"), ctx = canvas.getContext("2d"), tip = $("#tip");
  const isoToCode = {}; Object.entries(COUNTRIES).forEach(([c, v]) => isoToCode[v[1]] = c);
  let year = NOW, features = [], hover = null, selected = null, spinning = true, playing = null;
  $("#year").max = NOW; $("#year").value = NOW;

  const projection = d3.geoOrthographic().clipAngle(90).rotate([-10, -25]);
  const path = d3.geoPath(projection, ctx);
  const ramp = d3.scaleSequential(t => d3.interpolateRgbBasis(["#3a2c26", "#8a3d1c", "#e2531f", "#ffb36b", "#fff1c9"])(t)).domain([0, 1]);
  const count = (c, y) => MAKES.filter(m => m.c === c && activeIn(m, y)).length;
  let counts = {}, maxCount = 1;
  function recount() { counts = {}; Object.keys(COUNTRIES).forEach(c => counts[c] = count(c, year)); maxCount = Math.max(1, ...Object.values(counts)); }

  function size() {
    const r = canvas.getBoundingClientRect(), dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = r.width * dpr; canvas.height = r.width * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    projection.translate([r.width / 2, r.width / 2]).scale(r.width / 2 - 14); draw();
  }
  function draw() {
    const w = canvas.width, h = canvas.height; ctx.clearRect(0, 0, w, h);
    ctx.beginPath(); path({ type: "Sphere" }); ctx.fillStyle = "#0e1a2f"; ctx.fill();
    ctx.beginPath(); path(d3.geoGraticule10()); ctx.strokeStyle = "rgba(255,255,255,.05)"; ctx.lineWidth = .6; ctx.stroke();
    for (const f of features) {
      const c = f.code, n = c ? counts[c] : 0;
      ctx.beginPath(); path(f);
      ctx.fillStyle = n ? ramp(Math.sqrt(n / maxCount)) : (c ? "#2b2420" : "#1d2638");
      ctx.fill();
      ctx.strokeStyle = f === hover || f === selected ? "#fff" : "rgba(11,15,23,.8)"; ctx.lineWidth = f === hover || f === selected ? 1.6 : .5; ctx.stroke();
    }
    ctx.beginPath(); path({ type: "Sphere" }); ctx.strokeStyle = "rgba(255,179,107,.35)"; ctx.lineWidth = 1.2; ctx.stroke();
  }
  function at(ev) {
    const r = canvas.getBoundingClientRect(), p = projection.invert([ev.clientX - r.left, ev.clientY - r.top]);
    if (!p || isNaN(p[0])) return null;
    const rot = projection.rotate(), center = [-rot[0], -rot[1]]; if (d3.geoDistance(p, center) > Math.PI / 2) return null;
    return features.find(f => d3.geoContains(f, p)) || null;
  }

  // drag to rotate, click to open
  let moved = false;
  d3.select(canvas).call(d3.drag()
    .on("start", () => { spinning = false; moved = false; })
    .on("drag", e => { moved = true; const r = projection.rotate(), k = 70 / projection.scale(); projection.rotate([r[0] + e.dx * k * 3.5, Math.max(-80, Math.min(80, r[1] - e.dy * k * 3.5))]); draw(); })
    .on("end", e => { if (!moved) { const f = at(e.sourceEvent); if (f) openCountry(f); } }));
  canvas.addEventListener("mousemove", e => {
    const f = at(e); if (f !== hover) { hover = f; draw(); }
    if (f) { const r = canvas.getBoundingClientRect(), n = f.code ? counts[f.code] : 0; tip.hidden = false; tip.style.left = (e.clientX - r.left) + "px"; tip.style.top = (e.clientY - r.top) + "px";
      tip.textContent = f.properties.name + (f.code ? ` · ${n} ${n === 1 ? "brand" : "brands"} in ${year}` : ""); } else tip.hidden = true;
  });
  canvas.addEventListener("mouseleave", () => { hover = null; tip.hidden = true; draw(); });

  function rotateTo(f) {
    const [x, y] = d3.geoCentroid(f), from = projection.rotate(), to = [-x, -y];
    d3.transition().duration(900).tween("rot", () => { const i = d3.interpolate(from, to); return t => { projection.rotate(i(t)); draw(); }; });
  }

  // side panel
  function renderSide() {
    $("#yr").textContent = year;
    const list = Object.entries(counts).filter(([, n]) => n).sort((a, b) => b[1] - a[1]);
    const total = list.reduce((s, [, n]) => s + n, 0);
    $("#sum").textContent = total ? `In ${year}, ${total} of the brands in this atlas were building cars in ${list.length} ${list.length === 1 ? "country" : "countries"}.` : `No brands in this atlas were building cars in ${year}.`;
    $("#rank").innerHTML = list.map(([c, n]) => `<button type="button" data-c="${c}"><span>${esc(COUNTRIES[c][0])}</span><b>${n}</b></button>`).join("");
  }
  $("#rank").addEventListener("click", e => { const b = e.target.closest("button"); if (!b) return; const f = features.find(x => x.code === b.dataset.c); if (f) openCountry(f); });
  function setYear(y) { year = +y; $("#year").value = year; recount(); renderSide(); draw(); }
  $("#year").addEventListener("input", e => { stopPlay(); setYear(e.target.value); });
  $("#today").addEventListener("click", () => { stopPlay(); setYear(NOW); });
  function stopPlay() { if (playing) { clearInterval(playing); playing = null; $("#play").textContent = "▶ Play history"; } }
  $("#play").addEventListener("click", () => {
    if (playing) return stopPlay();
    if (year >= NOW) setYear(1890);
    $("#play").textContent = "❚❚ Pause";
    playing = setInterval(() => { if (year >= NOW) return stopPlay(); setYear(year + 1); }, 90);
  });

  // country window
  const modal = $("#modal");
  function openCountry(f) {
    selected = f; rotateTo(f); spinning = false;
    const c = f.code, makes = c ? MAKES.filter(m => m.c === c).sort((a, b) => a.f - b.f) : [];
    const on = makes.filter(m => activeIn(m, year)), off = makes.filter(m => !activeIn(m, year));
    const item = m => `<a href="index.html#make=${m.id}"><span class="g-art">${CarArt.make(m)}</span><span><b>${esc(m.n)}</b><small>${years(m.f, m.d)} · ${m.m.length} models</small></span></a>`;
    $("#g-body").innerHTML = `<p class="kicker" style="margin:0">${year}</p><h2 id="g-title" style="margin-right:40px">${esc(f.properties.name)}</h2>` + (makes.length
      ? `<p class="muted">${on.length ? `${on.length} ${on.length === 1 ? "brand was" : "brands were"} building cars here in ${year}.` : `None of the brands in this atlas were building cars here in ${year}.`}</p>
        ${on.length ? `<div class="mlist">${on.map(item).join("")}</div>` : ""}
        ${off.length ? `<h3 style="margin-top:20px;font-size:17px">Not active in ${year}</h3><div class="mlist" style="opacity:.7">${off.map(item).join("")}</div>` : ""}
        <p style="margin-top:16px"><a href="index.html?country=${c}">See all ${esc(COUNTRIES[c][0])} makes in the catalogue →</a></p>`
      : `<p class="muted">This atlas does not list a car brand from here yet. Many countries assemble cars designed elsewhere.</p>`);
    modal.hidden = false; document.body.classList.add("modal-open"); modal.querySelector(".close").focus();
    history.replaceState(null, "", c ? "#" + c : location.pathname);
    draw();
  }
  function closeCountry() { modal.hidden = true; document.body.classList.remove("modal-open"); selected = null; draw(); }
  modal.addEventListener("click", e => { if (e.target === modal || e.target.closest(".close")) closeCountry(); });
  document.addEventListener("keydown", e => { if (e.key === "Escape" && !modal.hidden) closeCountry(); });

  // load the map
  fetch("https://cdn.jsdelivr.net/npm/world-atlas@2.0.2/countries-110m.json").then(r => r.json()).then(topo => {
    features = topojson.feature(topo, topo.objects.countries).features;
    features.forEach(f => f.code = isoToCode[+f.id] || null);
    recount(); renderSide(); size();
    const h = (location.hash || "").slice(1).toUpperCase(), f = features.find(x => x.code === h);
    if (f) openCountry(f);
    let last = performance.now();
    (function tick(t) { if (spinning && document.visibilityState === "visible") { const r = projection.rotate(); projection.rotate([r[0] + (t - last) * 0.006, r[1]]); draw(); } last = t; requestAnimationFrame(tick); })(last);
  }).catch(() => { $("#sum").textContent = "The map could not load. Check your internet connection and reload the page."; recount(); renderSide(); });
  window.addEventListener("resize", size);
})();
