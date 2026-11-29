/* Famous road trips: world map with routes, filters, cards and a detail panel */
(function () {
  "use strict";
  const { esc, country } = CA;
  const $ = s => document.querySelector(s);
  const svg = d3.select("#rmap"), tip = $("#rtip");
  const COLORS = { coast: "#5cc8ff", mountain: "#ff7a3d", desert: "#ffc65c", epic: "#c39bff", history: "#46e08a", island: "#3fe0d0" };
  const colorOf = r => COLORS[r.t[0]] || "#ff7a3d";
  const flag = c => String.fromCodePoint(...[...c].map(ch => 127397 + ch.charCodeAt(0)));
  const cname = c => (COUNTRIES[c] || [{ PA: "Panama", CO: "Colombia", EC: "Ecuador", PE: "Peru", CL: "Chile", AR: "Argentina", IE: "Ireland", NO: "Norway", IS: "Iceland", MA: "Morocco", ZA: "South Africa", ZM: "Zambia", TZ: "Tanzania", KE: "Kenya", ET: "Ethiopia", SD: "Sudan", EG: "Egypt", PK: "Pakistan", TJ: "Tajikistan", KG: "Kyrgyzstan", NZ: "New Zealand", MX: "Mexico", CA: "Canada" }[c] || c])[0];
  const st = { region: "", type: "", len: "", q: "", sel: null };
  const P = new URLSearchParams(location.hash.slice(1)); if (P.get("trip")) st.sel = P.get("trip");
  $("#rtype").innerHTML += Object.entries(ROAD_TYPES).map(([k, v]) => `<option value="${k}">${v}</option>`).join("");
  const lenOk = r => !st.len || (st.len === "s" ? r.km < 200 : st.len === "m" ? r.km >= 200 && r.km < 1000 : st.len === "l" ? r.km >= 1000 && r.km <= 5000 : r.km > 5000);
  const ok = r => (!st.region || r.r === st.region) && (!st.type || r.t.includes(st.type)) && lenOk(r) &&
    (!st.q || [r.n, r.about, ...r.see, ...r.p.map(x => x[0]), ...r.c.map(cname)].join(" ").toLowerCase().includes(st.q.toLowerCase()));
  const line = r => ({ type: "LineString", coordinates: r.p.map(x => [x[2], x[1]]) });
  const gmaps = r => "https://www.google.com/maps/dir/" + r.p.filter((x, i, a) => i === 0 || i === a.length - 1 || a.length <= 10 || i % Math.ceil(a.length / 9) === 0).map(x => x[1] + "," + x[2]).join("/");
  const kmText = km => `${km.toLocaleString("en")} km · ${Math.round(km / 1.609).toLocaleString("en")} mi`;

  // map
  let W = 800, H = 440, world = null;
  const projection = d3.geoNaturalEarth1(), path = d3.geoPath(projection);
  const g = svg.append("g"), gLand = g.append("g"), gRoutes = g.append("g"), gStops = g.append("g"), car = g.append("g").attr("class", "rcar-dot");
  const zoom = d3.zoom().scaleExtent([1, 40]).on("zoom", e => { g.attr("transform", e.transform); g.style("--k", e.transform.k); gRoutes.selectAll("path").attr("stroke-width", d => (d.id === st.sel ? 4.5 : 2.6) / e.transform.k); gStops.selectAll("circle").attr("r", 4 / e.transform.k).attr("stroke-width", 1.5 / e.transform.k); gStops.selectAll("text").attr("font-size", 11 / e.transform.k).attr("dy", -8 / e.transform.k); car.attr("data-k", e.transform.k); });
  svg.call(zoom);
  function size() {
    const r = $("#rmap").getBoundingClientRect(); W = r.width; H = Math.max(320, Math.min(560, W * .56));
    svg.attr("viewBox", `0 0 ${W} ${H}`).attr("height", H);
    projection.fitExtent([[8, 8], [W - 8, H - 8]], { type: "Sphere" }); zoom.translateExtent([[0, 0], [W, H]]).extent([[0, 0], [W, H]]);
    drawMap();
  }
  function drawMap() {
    gLand.selectAll("*").remove();
    gLand.append("path").attr("d", path({ type: "Sphere" })).attr("fill", "#0f1a2e");
    gLand.append("path").attr("d", path(d3.geoGraticule10())).attr("fill", "none").attr("stroke", "rgba(255,255,255,.05)");
    if (world) gLand.selectAll(".land").data(world).join("path").attr("class", "land").attr("d", path).attr("fill", "#26324a").attr("stroke", "#0b0f17").attr("stroke-width", .4);
    drawRoutes();
  }
  function drawRoutes() {
    const list = ROADS.filter(ok);
    gRoutes.selectAll("path").data(list, d => d.id).join("path").attr("d", d => path(line(d))).attr("fill", "none").attr("stroke", colorOf)
      .attr("stroke-linecap", "round").attr("stroke-linejoin", "round").attr("class", d => "route" + (d.id === st.sel ? " on" : "")).attr("opacity", d => !st.sel || d.id === st.sel ? 1 : .35)
      .attr("stroke-width", d => (d.id === st.sel ? 4.5 : 2.6) / (d3.zoomTransform(svg.node()).k))
      .on("mousemove", (e, d) => { const r = $("#rmap").getBoundingClientRect(); tip.hidden = false; tip.style.left = (e.clientX - r.left) + "px"; tip.style.top = (e.clientY - r.top) + "px"; tip.innerHTML = `<b>${esc(d.n)}</b><br><span>${kmText(d.km)}</span>`; })
      .on("mouseleave", () => tip.hidden = true).on("click", (e, d) => select(d.id));
    const sel = ROADS.find(r => r.id === st.sel), k = d3.zoomTransform(svg.node()).k;
    const stops = sel ? sel.p.map((x, i) => ({ x, i, last: i === sel.p.length - 1 })) : [];
    const sg = gStops.selectAll("g").data(stops, d => sel.id + d.i).join(en => { const gg = en.append("g"); gg.append("circle"); gg.append("text"); return gg; });
    sg.attr("transform", d => { const p = projection([d.x[2], d.x[1]]); return `translate(${p[0]},${p[1]})`; });
    sg.select("circle").attr("r", 4 / k).attr("fill", d => d.i === 0 ? "#46e08a" : d.last ? "#ff5d73" : "#fff").attr("stroke", "#0b0f17").attr("stroke-width", 1.5 / k);
    sg.select("text").text(d => d.x[0]).attr("text-anchor", "middle").attr("font-size", 11 / k).attr("dy", -8 / k).attr("fill", "#e9edf5").attr("paint-order", "stroke").attr("stroke", "#0b0f17").attr("stroke-width", 3 / k).attr("font-weight", 600);
  }
  function zoomTo(r) {
    if (!r) { svg.transition().duration(900).call(zoom.transform, d3.zoomIdentity); return; }
    const [[x0, y0], [x1, y1]] = path.bounds(line(r)), dx = Math.max(x1 - x0, 6), dy = Math.max(y1 - y0, 6);
    const k = Math.min(14, .7 / Math.max(dx / W, dy / H)), cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
    svg.transition().duration(1100).call(zoom.transform, d3.zoomIdentity.translate(W / 2 - k * cx, H / 2 - k * cy).scale(k));
  }
  $("#rhome").onclick = () => select(null);

  // a little car drives along the selected route
  let anim = null;
  function drive(r) {
    car.selectAll("*").remove(); if (anim) cancelAnimationFrame(anim); if (!r) return;
    const node = gRoutes.selectAll("path").filter(d => d.id === r.id).node(); if (!node) return;
    car.append("circle").attr("fill", "#fff").attr("stroke", colorOf(r));
    const len = node.getTotalLength(), dur = 6000 + Math.min(10000, r.km);
    let t0 = null;
    const step = t => { if (t0 === null) t0 = t; const f = ((t - t0) % dur) / dur, p = node.getPointAtLength(f * len), k = d3.zoomTransform(svg.node()).k;
      car.select("circle").attr("cx", p.x).attr("cy", p.y).attr("r", 6 / k).attr("stroke-width", 2.5 / k); anim = requestAnimationFrame(step); };
    anim = requestAnimationFrame(step);
  }

  // detail panel
  function info() {
    const r = ROADS.find(x => x.id === st.sel);
    if (!r) {
      const list = ROADS.filter(ok), total = list.reduce((s, x) => s + x.km, 0);
      $("#rinfo").innerHTML = `<p class="kicker">On the map</p><h2 style="margin:0 0 8px">${list.length} road trips</h2><p class="muted">${total.toLocaleString("en")} km of driving in ${new Set(list.flatMap(x => x.c)).size} countries. Pick a route to see the stops, highlights and when to go.</p>
        <div class="rlegend">${Object.entries(ROAD_TYPES).map(([k, v]) => `<button type="button" data-t="${k}" class="${st.type === k ? "on" : ""}"><i style="background:${COLORS[k]}"></i>${v}</button>`).join("")}</div>
        <h3 style="font-size:15px;margin:16px 0 6px">Longest</h3><ol class="rtop">${ROADS.slice().sort((a, b) => b.km - a.km).slice(0, 5).map(x => `<li><a href="#trip=${x.id}">${esc(x.n)}</a> <span class="muted">${x.km.toLocaleString("en")} km</span></li>`).join("")}</ol>`;
      return;
    }
    $("#rinfo").innerHTML = `<button type="button" class="close" id="rclose" aria-label="Back to all routes">×</button>
      <p class="kicker">${r.c.map(c => flag(c)).join(" ")} ${esc(r.c.map(cname).join(", "))}</p><h2 style="margin:0 0 6px;padding-right:40px">${esc(r.n)}</h2>
      <div class="chips" style="margin-bottom:10px">${r.t.map(t => `<span class="chip" style="border-color:${COLORS[t]};color:${COLORS[t]}">${ROAD_TYPES[t]}</span>`).join("")}</div>
      <div class="facts rfacts"><div><span>Distance</span><b>${kmText(r.km)}</b></div><div><span>Allow</span><b>${r.days} days</b></div><div><span>Best time</span><b>${esc(r.best)}</b></div><div><span>Stops</span><b>${r.p.length}</b></div></div>
      <p>${esc(r.about)}</p>
      <h3 style="font-size:15px;margin:12px 0 6px">Route</h3><ol class="rstops">${r.p.map((x, i) => `<li class="${i === 0 ? "a" : i === r.p.length - 1 ? "b" : ""}">${esc(x[0])}</li>`).join("")}</ol>
      <h3 style="font-size:15px;margin:12px 0 6px">Highlights</h3><ul class="rsee">${r.see.map(s => `<li>${esc(s)}</li>`).join("")}</ul>
      <div class="rlinks"><a href="${gmaps(r)}" target="_blank" rel="noopener">🗺️ Open in Google Maps ↗</a><a href="https://en.wikipedia.org/wiki/Special:Search?search=${encodeURIComponent(r.n)}" target="_blank" rel="noopener">📖 Wikipedia ↗</a>
        <a href="https://www.youtube.com/results?search_query=${encodeURIComponent(r.n + " drive")}" target="_blank" rel="noopener">▶️ Drive videos ↗</a><a href="https://commons.wikimedia.org/w/index.php?search=${encodeURIComponent(r.n)}" target="_blank" rel="noopener">📷 Photos ↗</a></div>`;
    $("#rclose").onclick = () => select(null);
  }
  $("#rinfo").addEventListener("click", e => { const b = e.target.closest(".rlegend button"); if (!b) return; st.type = st.type === b.dataset.t ? "" : b.dataset.t; $("#rtype").value = st.type; render(); });

  // cards
  function cards() {
    const list = ROADS.filter(ok).sort((a, b) => a.n.localeCompare(b.n));
    $("#rcount").textContent = `${list.length} ${list.length === 1 ? "road trip" : "road trips"}`;
    $("#rgrid").innerHTML = list.map(r => `<button type="button" class="rcard${r.id === st.sel ? " on" : ""}" data-id="${r.id}" style="--c:${colorOf(r)}">
      <svg class="rmini" viewBox="0 0 120 70" aria-hidden="true">${miniPath(r)}</svg>
      <div><p class="kicker" style="margin:0;color:var(--c)">${r.c.slice(0, 4).map(flag).join(" ")}${r.c.length > 4 ? " …" : ""} · ${esc(r.r)}</p><h3>${esc(r.n)}</h3>
      <p class="muted">${kmText(r.km)} · ${r.days} days</p><p>${esc(r.about.split(". ")[0])}.</p></div></button>`).join("") || `<p class="muted">No road trips match. Try clearing the filters.</p>`;
  }
  function miniPath(r) {
    const pr = d3.geoMercator().fitExtent([[10, 10], [110, 60]], line(r)), pp = d3.geoPath(pr);
    return `<path d="${pp(line(r))}" fill="none" stroke="var(--c)" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>` +
      [r.p[0], r.p[r.p.length - 1]].map((x, i) => { const p = pr([x[2], x[1]]); return `<circle cx="${p[0]}" cy="${p[1]}" r="4" fill="${i ? "#ff5d73" : "#46e08a"}"/>`; }).join("");
  }
  $("#rgrid").addEventListener("click", e => { const b = e.target.closest(".rcard"); if (b) { select(b.dataset.id); $(".roadwrap").scrollIntoView({ behavior: "smooth", block: "start" }); } });

  function select(id) {
    st.sel = id; history.replaceState(null, "", id ? "#trip=" + id : location.pathname);
    render(); zoomTo(ROADS.find(r => r.id === id)); drive(ROADS.find(r => r.id === id));
  }
  function render() { drawRoutes(); info(); cards(); }
  window.addEventListener("hashchange", () => { const id = new URLSearchParams(location.hash.slice(1)).get("trip"); if (id !== st.sel) select(id); });

  // filters
  $("#rregion").addEventListener("click", e => { const b = e.target.closest("button"); if (!b) return; st.region = b.dataset.r; $("#rregion").querySelectorAll("button").forEach(x => x.classList.toggle("on", x === b)); render(); });
  $("#rtype").addEventListener("change", e => { st.type = e.target.value; render(); });
  $("#rlen").addEventListener("change", e => { st.len = e.target.value; render(); });
  $("#rq").addEventListener("input", e => { st.q = e.target.value.trim(); render(); });

  size(); render();
  fetch("https://cdn.jsdelivr.net/npm/world-atlas@2.0.2/countries-110m.json").then(r => r.json()).then(topo => {
    world = topojson.feature(topo, topo.objects.countries).features; drawMap();
    if (st.sel) { zoomTo(ROADS.find(r => r.id === st.sel)); drive(ROADS.find(r => r.id === st.sel)); }
  }).catch(() => {});
  window.addEventListener("resize", () => { size(); if (st.sel) { svg.call(zoom.transform, d3.zoomIdentity); zoomTo(ROADS.find(r => r.id === st.sel)); } });
})();
