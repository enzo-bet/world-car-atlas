/* Catalogue: makes grid, models table and make detail window */
(function () {
  "use strict";
  const { NOW, esc, badge, country, years } = CA;
  const $ = s => document.querySelector(s);
  const byId = Object.fromEntries(MAKES.map(m => [m.id, m]));
  const params = new URLSearchParams(location.search);
  const st = { scope: params.get("scope") === "all" ? "all" : "famous", limit: 300, mlimit: 120, view: params.get("view") === "models" ? "models" : "makes", q: params.get("q") || "", region: "", country: params.get("country") || "", tag: params.get("tag") || "", status: "", sort: "name" };

  // stats
  const models = MAKES.flatMap(m => m.m.map(x => ({ make: m, n: x[0], from: x[1], to: x[2], body: x[3] })));
  $("#n-makes").textContent = MAKES.length;
  $("#n-models").textContent = models.length;
  $("#n-countries").textContent = new Set(MAKES.map(m => m.c)).size;
  const oldest = MAKES.filter(m => m.f && m.m.length).sort((a, b) => a.f - b.f)[0]; // hand-checked makes only
  $("#n-oldest").textContent = oldest.f; $("#n-oldest").nextElementSibling.textContent = "oldest brand (" + oldest.n + ")";

  // every model on record (from Wikidata), loaded only when needed
  let allLoading = null;
  function loadAll() {
    if (window.ALL_MODELS) return Promise.resolve();
    const add = src => new Promise((ok, bad) => { const s = document.createElement("script"); s.src = src; s.onload = ok; s.onerror = bad; document.head.appendChild(s); });
    return allLoading || (allLoading = Promise.all([add("data-allmodels.js"), add("data-modelimg.js").catch(() => {})]).then(() => Promise.all([add("data-allmodels3.js").catch(() => {}), add("data-modelimg3.js").catch(() => {}), add("data-modelimg4.js").catch(() => {})])).then(() => { CarArt.upgrade();
      $("#n-models").textContent = allCount().toLocaleString("en");
    }));
  }
  const nModels = m => window.ALL_MODELS ? Math.max(m.m.length, (ALL_MODELS[m.id] || []).length) : m.m.length;
  const allCount = () => window.ALL_MODELS ? Object.values(ALL_MODELS).reduce((s, a) => s + a.length, 0) : 0;
  const wdLink = id => `https://www.wikidata.org/wiki/Special:GoToLinkedPage/enwiki/Q${id}`;
  const KIND = { c: "Concept car", r: "Racing car", t: "Truck", b: "Bus" };
  const kindTag = x => x[4] ? ` <span class="chip kind-${x[4]}">${KIND[x[4]]}</span>` : "";
  const yr = (a, b) => a ? (b ? `${a}–${b}` : `from ${a}`) : (b ? `until ${b}` : "");

  // hero: a moving strip of real photos of cars from the atlas (well-known makes first)
  (function reel() {
    const box = $("#road"); if (!box) return;
    const withPhoto = MAKES.filter(m => { const f = (window.MAKE_IMG || {})[m.id]; return f && f[0] !== "~"; });
    const pick = withPhoto.filter(m => m.m.length).sort(() => Math.random() - .5).slice(0, 10).concat(withPhoto.filter(m => !m.m.length).sort(() => Math.random() - .5).slice(0, 6)).sort(() => Math.random() - .5);
    const tile = m => `<a class="reel-tile" href="#make=${m.id}" title="${esc(m.n)}">${CarArt.make(m)}<span>${esc(m.n)}</span></a>`;
    const row = pick.map(tile).join("");
    box.innerHTML = `<div class="reel"><div class="reel-track">${row}${row}</div></div>`;
  })();

  // filter options
  const used = [...new Set(MAKES.map(m => m.c))].sort((a, b) => country(a).localeCompare(country(b)));
  $("#region").innerHTML += [...new Set(used.map(c => COUNTRIES[c][2]))].sort().map(r => `<option>${r}</option>`).join("");
  $("#country").innerHTML += used.map(c => `<option value="${c}">${country(c)} (${MAKES.filter(m => m.c === c).length})</option>`).join("");
  $("#tag").innerHTML += Object.entries(TAGS).map(([k, v]) => `<option value="${k}">${v}</option>`).join("");
  st.year = params.get("year") || "";
  // engines
  st.engine = params.get("engine") || "";
  const engOf = (make, name) => ((ENGINES[make.id] || {})[name] || "").split(" ").filter(Boolean);
  const engMatch = codes => { if (!st.engine) return true; return st.engine.startsWith("fam:") ? codes.some(c => ENGINE_TYPES[c] && ENGINE_TYPES[c][1] === st.engine.slice(4)) : codes.includes(st.engine); };
  const engTags = codes => codes.map(c => `<span class="eng${c === "E" || c === "H" ? " e" : ""}" title="${ENGINE_TYPES[c] ? ENGINE_TYPES[c][0] : c}">${ENGINE_TYPES[c] ? ENGINE_TYPES[c][0] : c}</span>`).join("");
  const usedCodes = new Set(); Object.values(ENGINES).forEach(o => Object.values(o).forEach(s => s.split(" ").forEach(c => usedCodes.add(c))));
  $("#engine").innerHTML += `<optgroup label="Engine family">${Object.entries(ENGINE_FAMILIES).map(([k, v]) => `<option value="fam:${k}">${v}</option>`).join("")}</optgroup>
    <optgroup label="Exact layout">${Object.entries(ENGINE_TYPES).filter(([c]) => usedCodes.has(c)).map(([c, v]) => `<option value="${c}">${v[0]}</option>`).join("")}</optgroup>`;
  $("#engine").value = st.engine;
  for (let y = NOW; y >= 1890; y--) $("#year").insertAdjacentHTML("beforeend", `<option value="${y}">On sale in ${y}</option>`);
  $("#q").value = st.q; $("#country").value = st.country; $("#tag").value = st.tag; $("#year").value = st.year;
  const inYear = (a, b) => { if (!st.year) return true; const y = +st.year; return !!a && a <= y && (b || NOW) >= y; };

  // versions: entries in the full list whose name contains this model's name
  const reEsc = s => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  function versionsFor(make, name) {
    if (!window.ALL_MODELS) return [];
    const bases = name.split(" / ").map(s => s.replace(/\(.*?\)/g, "").replace(/['‘’]/g, "").trim()).filter(s => s.length > 0);
    const res = bases.map(b => new RegExp("(^|[\\s-])" + reEsc(b) + "($|[\\s(/-])", "i"));
    return (ALL_MODELS[make.id] || []).filter(x => res.some(r => r.test(x[0].replace(/['‘’]/g, "")))).sort((a, b) => (a[2] || 9999) - (b[2] || 9999) || a[0].localeCompare(b[0]));
  }
  function versionsHtml(make, name, list, pickYear) {
    const years = [...new Set(list.map(x => x[2]).filter(Boolean))];
    const decades = [...new Set(years.map(y => Math.floor(y / 10) * 10))].sort((a, b) => a - b);
    const shown = list.filter(x => !pickYear || (pickYear === "?" ? !x[2] : x[2] && Math.floor(x[2] / 10) * 10 === +pickYear));
    return `<div class="vbox"><div class="vhead"><b>${list.length} ${list.length === 1 ? "version" : "versions"} of the ${esc(make.n)} ${esc(name)}</b>
      <label>Show <select class="vsel"><option value="">All years</option>${decades.map(d => `<option value="${d}"${String(d) === pickYear ? " selected" : ""}>${d}s</option>`).join("")}${list.some(x => !x[2]) ? `<option value="?"${pickYear === "?" ? " selected" : ""}>Year not recorded</option>` : ""}</select></label></div>
      <div class="vgrid">${shown.map(x => `<a class="vcard" href="${wdLink(x[1])}" target="_blank" rel="noopener">${CarArt.model(make, x[0], name, x[2], "", x[1])}<b>${esc(x[0])}</b><small>${yr(x[2], x[3]) || "year not recorded"}</small></a>`).join("") || '<p class="muted">None in this period.</p>'}</div></div>`;
  }

  const makeOk = m => (!st.region || COUNTRIES[m.c][2] === st.region) && (!st.country || m.c === st.country) && (!st.tag || m.t.includes(st.tag)) &&
    (!st.status || (st.status === "active" ? !m.d : !!m.d)) && (st.view !== "makes" || inYear(m.f, m.d)) && (st.view !== "makes" || !st.engine || m.m.some(x => engMatch(engOf(m, x[0]))));
  const hit = s => s.toLowerCase().includes(st.q.toLowerCase());

  function render() {
    document.querySelectorAll("#view button").forEach(b => b.classList.toggle("on", b.dataset.v === st.view));
    document.querySelectorAll(".nav-link").forEach(a => {
      const k = a.getAttribute("href"); if (k === "index.html") a.classList.toggle("on", st.view === "makes"); if (k === "index.html?view=models") a.classList.toggle("on", st.view === "models");
    });
    $("#scope").hidden = st.view !== "models"; $("#scope").value = st.scope;
    if (st.view === "makes") renderMakes();
    else if (st.scope === "all") { if (window.ALL_MODELS) renderEvery(); else { $("#count").textContent = "Loading every model…"; $("#results").innerHTML = ""; loadAll().then(render, () => { $("#count").textContent = "Could not load the full list. Check your connection and try again."; }); } }
    else renderModels();
  }

  function renderEvery() {
    const ql = st.q.toLowerCase();
    let list = [];
    MAKES.forEach(m => { if (!makeOk(m)) return; (ALL_MODELS[m.id] || []).forEach(x => { if (!inYear(x[2], x[3])) return; if (!ql || (x[0] + " " + m.n + " " + country(m.c)).toLowerCase().includes(ql)) list.push({ make: m, x }); }); });
    list.sort(st.sort === "old" ? (a, b) => (a.x[2] || 9999) - (b.x[2] || 9999) : st.sort === "new" ? (a, b) => (b.x[2] || 0) - (a.x[2] || 0) : st.sort === "country" ? (a, b) => country(a.make.c).localeCompare(country(b.make.c)) || a.x[0].localeCompare(b.x[0]) : (a, b) => a.x[0].localeCompare(b.x[0]));
    if (st.engine) list = list.filter(({ make }) => make.m.some(y => engMatch(engOf(make, y[0]))));
    const shown = list.slice(0, st.limit);
    $("#count").textContent = `${list.length.toLocaleString("en")} of ${allCount().toLocaleString("en")} models on record` + (list.length > shown.length ? `, showing the first ${shown.length.toLocaleString("en")}` : "");
    $("#results").innerHTML = list.length ? `<div class="tablewrap"><table><thead><tr><th></th><th>Model</th><th>Make</th><th>Country</th><th>Years</th><th>More</th></tr></thead><tbody>${shown.map(({ make, x }) =>
      `<tr><td class="thumb">${CarArt.model(make, x[0], "", x[2], "", x[1])}</td><td><strong>${esc(x[0])}</strong>${kindTag(x)}</td><td><a class="mk" href="#make=${make.id}">${esc(make.n)}</a></td><td>${esc(country(make.c))}</td><td>${yr(x[2], x[3]) || '<span class="muted">not recorded</span>'}</td><td><a href="${wdLink(x[1])}" target="_blank" rel="noopener">Read ↗</a></td></tr>`).join("")}</tbody></table></div>` +
      (list.length > shown.length ? `<p style="text-align:center;margin-top:16px"><button type="button" class="sysbtn" id="more" style="--c:var(--accent)">Show ${Math.min(300, list.length - shown.length)} more</button></p>` : "")
      : `<p class="muted">Nothing matches. Try a different word or clear the filters.</p>`;
    const more = $("#more"); if (more) more.onclick = () => { st.limit += 300; renderEvery(); };
    $("#results").insertAdjacentHTML("beforeend", `<p class="muted" style="font-size:12.5px;margin-top:14px">Full list from <a href="https://www.wikidata.org" target="_blank" rel="noopener">Wikidata</a>, the free database behind Wikipedia. It includes concept cars and regional versions, and years are often missing.</p>`);
  }

  function renderMakes() {
    let list = MAKES.filter(m => makeOk(m) && (!st.q || hit([m.n, country(m.c), m.hq, m.owner, m.about, ...m.m.map(x => x[0])].join(" "))));
    list.sort(st.sort === "old" ? (a, b) => (a.f || 9999) - (b.f || 9999) : st.sort === "new" ? (a, b) => (b.f || 0) - (a.f || 0) : st.sort === "country" ? (a, b) => country(a.c).localeCompare(country(b.c)) || a.n.localeCompare(b.n) : (a, b) => a.n.localeCompare(b.n));
    const shown = list.slice(0, st.mlimit);
    $("#count").textContent = `${list.length.toLocaleString("en")} ${list.length === 1 ? "make" : "makes"}` + (list.length > shown.length ? `, showing ${shown.length}` : "");
    $("#results").innerHTML = list.length ? `<div class="grid">${shown.map(m => `<button type="button" class="make" data-id="${m.id}">
      <div class="art">${CarArt.make(m)}</div>
      <div class="top">${badge(m)}<div><h3>${esc(m.n)}</h3><div class="meta">${esc(country(m.c))} · ${years(m.f, m.d)}</div></div></div>
      <p>${esc(m.about)}</p>
      <div class="chips"><span class="chip ${m.d ? "gone" : "live"}">${m.d ? "No longer made" : "Active"}</span>${m.t.map(t => `<span class="chip">${TAGS[t]}</span>`).join("")}${nModels(m) ? `<span class="chip">${nModels(m)} models</span>` : ""}</div>
    </button>`).join("")}</div>` + (list.length > shown.length ? `<p style="text-align:center;margin-top:16px"><button type="button" class="sysbtn" id="moremk" style="--c:var(--accent)">Show ${Math.min(120, list.length - shown.length)} more makes</button></p>` : "")
      : `<p class="muted">Nothing matches. Try a different word or clear the filters.</p>`;
    CarArt.loadWiki($("#results"));
    const mm = $("#moremk"); if (mm) mm.onclick = () => { st.mlimit += 120; renderMakes(); };
  }

  function renderModels() {
    if (!window.ALL_MODELS) loadAll().then(() => { if (st.view === "models" && st.scope === "famous") renderModels(); });
    let list = models.filter(x => makeOk(x.make) && inYear(x.from, x.to) && engMatch(engOf(x.make, x.n)) && (!st.q || hit([x.n, x.make.n, x.body, country(x.make.c)].join(" "))));
    list.sort(st.sort === "old" ? (a, b) => a.from - b.from : st.sort === "new" ? (a, b) => b.from - a.from : st.sort === "country" ? (a, b) => country(a.make.c).localeCompare(country(b.make.c)) || a.make.n.localeCompare(b.make.n) : (a, b) => (a.make.n + a.n).localeCompare(b.make.n + b.n));
    const min = 1900, span = NOW - min;
    $("#count").textContent = `${list.length} ${list.length === 1 ? "model" : "models"}`;
    $("#results").innerHTML = list.length ? `<div class="tablewrap"><table><thead><tr><th></th><th>Model</th><th>Make</th><th>Country</th><th>Body</th><th>Engines</th><th>Years made</th><th class="barcell">On sale</th></tr></thead><tbody>${list.map((x, i) => {
      const a = Math.max(x.from, min), b = x.to || NOW, nv = versionsFor(x.make, x.n).length;
      return `<tr><td class="thumb">${CarArt.model(x.make, x.n, x.body, x.from)}</td><td><strong>${esc(x.n)}</strong>${nv ? `<br><button type="button" class="vbtn" data-make="${x.make.id}" data-name="${esc(x.n)}" aria-expanded="false">Versions (${nv}) ▾</button>` : ""} <a class="vbtn" style="text-decoration:none" href="#make=${x.make.id}&model=${encodeURIComponent(x.n)}">Repairs</a></td><td><a class="mk" href="#make=${x.make.id}">${esc(x.make.n)}</a></td><td>${esc(country(x.make.c))}</td><td>${esc(x.body)}</td><td>${engTags(engOf(x.make, x.n))}</td><td>${years(x.from, x.to)}</td>
        <td class="barcell"><div style="position:relative;height:6px"><div class="bar" style="position:absolute;left:${(a - min) / span * 100}%;width:${Math.max(1, (b - a) / span * 100)}%"></div></div></td></tr>`;
    }).join("")}</tbody></table></div>` : `<p class="muted">Nothing matches. Try a different word or clear the filters.</p>`;
  }

  // parts, repair and maintenance links for a make / model
  const JOBS = [
    ["Oil and filter change", "engine", "oil change"], ["Brake pads and discs", "brakes", "replace brake pads"], ["12-volt battery", "electrical", "replace battery"],
    ["Air filter", "fuel", "replace air filter"], ["Cabin (pollen) filter", "body", "replace cabin filter"], ["Spark plugs", "fuel", "replace spark plugs"],
    ["Wiper blades", "body", "replace wiper blades"], ["Headlight bulbs", "electrical", "replace headlight bulb"], ["Tyres and tyre pressure", "body", "tyre size and pressure"],
    ["Timing belt or chain", "engine", "timing belt replacement"], ["Coolant", "cooling", "coolant flush"], ["Auxiliary (serpentine) belt", "engine", "serpentine belt replacement"],
    ["Shock absorbers", "suspension", "replace shock absorbers"], ["Clutch", "drivetrain", "clutch replacement"], ["Brake fluid", "brakes", "brake fluid change"],
    ["Fault codes / check engine light", "electrical", "check engine light codes"]
  ];
  const G = q => "https://www.google.com/search?q=" + encodeURIComponent(q);
  const SHOP = q => "https://www.google.com/search?tbm=shop&q=" + encodeURIComponent(q);
  const YT = q => "https://www.youtube.com/results?search_query=" + encodeURIComponent(q);
  const IFX = q => "https://www.ifixit.com/Search?query=" + encodeURIComponent(q);
  function repairHtml(m, model) {
    const car = (m.n + " " + (model || "")).trim();
    return `<div class="rlinks"><a href="${G(car + " owner's manual pdf")}" target="_blank" rel="noopener">📘 Owner's manual ↗</a><a href="${G(car + " service schedule")}" target="_blank" rel="noopener">🗓️ Service schedule ↗</a>
        <a href="https://www.nhtsa.gov/recalls" target="_blank" rel="noopener">⚠️ Check recalls (by VIN) ↗</a><a href="${G(car + " owners forum")}" target="_blank" rel="noopener">💬 Owners' forums ↗</a>
        <a href="${G(car + " common problems")}" target="_blank" rel="noopener">🔎 Common problems ↗</a><a href="${IFX(car)}" target="_blank" rel="noopener">🔧 iFixit guides ↗</a></div>
      <div class="jobs">${JOBS.map(([job, sys, how]) => `<div class="job"><b>${esc(job)}</b><span>
        <a href="${SHOP(car + " " + job.replace(/\s*\(.*?\)/, "").split(" / ")[0])}" target="_blank" rel="noopener">Parts</a>
        <a href="${YT(car + " " + how)}" target="_blank" rel="noopener">How-to video</a>
        <a href="${G(car + " " + how + " guide")}" target="_blank" rel="noopener">Guide</a>
        <a href="parts.html#${sys}">How it works</a></span></div>`).join("")}</div>
      <p class="muted" style="font-size:12px;margin-top:8px">These links open searches on other websites, filled in for this car. Always check part numbers against your car's VIN, and leave safety work (brakes, steering, airbags) to a qualified mechanic if you are unsure.</p>`;
  }

  // make detail
  const modal = $("#modal");
  function openMake(id, pickModel) {
    const m = byId[id]; if (!m) return; pickModel = pickModel || "";
    const ms = m.m.slice().sort((a, b) => a[1] - b[1]);
    const lo = Math.floor(Math.min(m.f || NOW, ...ms.map(x => x[1])) / 10) * 10, hi = NOW, span = hi - lo || 1;
    const ticks = []; const step = span > 80 ? 25 : span > 40 ? 10 : 5; for (let y = Math.ceil(lo / step) * step; y <= hi; y += step) ticks.push(y);
    $("#m-body").innerHTML = `<div class="m-art">${CarArt.make(m, "big")}</div><div class="top" style="display:flex;gap:14px;align-items:center;margin-right:40px">${badge(m)}<div><p class="kicker" style="margin:0">${esc(country(m.c))}</p><h2 id="m-title" style="margin:0">${esc(m.n)}</h2></div></div>
      <p style="margin-top:14px" id="m-about">${esc(m.about)}</p>
      <div class="facts"><div><span>Founded</span><b>${m.f || "Not recorded"}</b></div><div><span>${m.d ? "Ended" : "Status"}</span><b>${m.d || "Still making cars"}</b></div><div><span>Headquarters</span><b>${esc(m.hq)}</b></div><div><span>Owner</span><b>${esc(m.owner)}</b></div></div>
      <div class="chips" style="margin-bottom:18px">${m.t.map(t => `<a class="chip" href="index.html?tag=${t}">${TAGS[t]}</a>`).join("")}<a class="chip" href="index.html?country=${m.c}">More from ${esc(country(m.c))}</a><a class="chip" href="globe.html#${m.c}">See on the globe</a></div>
      <div class="wiki" id="wiki"><p class="muted">Loading more from Wikipedia…</p></div>
      ${ms.length ? `<h3>Famous models</h3>
      <div class="timeline">${ms.map(x => `<div class="tl-row"><div class="tl-name"><span class="tl-art">${CarArt.model(m, x[0], x[3], x[1])}</span>${esc(x[0])}<small>${esc(x[3])} · ${years(x[1], x[2])}</small><small>${engTags(engOf(m, x[0]))}</small></div>
        <div class="tl-track"><div class="tl-bar${x[2] ? "" : " on"}" style="left:${(x[1] - lo) / span * 100}%;width:${Math.max(1.2, ((x[2] || hi) - x[1]) / span * 100)}%"></div></div></div>`).join("")}</div>
      <div class="tl-axis">${ticks.map(t => `<span>${t}</span>`).join("")}</div>
      <p class="muted" style="font-size:12.5px;margin-top:14px">Some models had breaks in production or were sold under other names in some countries. A green dot means the model is still made.</p>` : ""}
      <section class="repair" id="repair"><h3>Parts, repairs and maintenance</h3>
        <label class="muted" style="font-size:13px">Model <select id="rmodel"><option value="">Any ${esc(m.n)}</option>${ms.map(x => `<option${x[0] === pickModel ? " selected" : ""}>${esc(x[0])}</option>`).join("")}</select></label>
        <div id="rbody">${repairHtml(m, pickModel)}</div></section>
      <div id="allm"><h3>Every model on record</h3><p class="muted">Loading…</p></div>`;
    CarArt.loadWiki($("#m-body"));
    // live summary, picture and links from Wikipedia
    const wtitle = m.w || (m.n + " (automobile)"), wurl = m.w ? "https://en.wikipedia.org/wiki/" + encodeURIComponent(m.w.replace(/ /g, "_")) : "https://en.wikipedia.org/wiki/Special:Search?search=" + encodeURIComponent(wtitle);
    const wikiLinks = `<div class="rlinks"><a href="${wurl}" target="_blank" rel="noopener">📖 Full Wikipedia article ↗</a>${m.q ? `<a href="https://www.wikidata.org/wiki/Q${m.q}" target="_blank" rel="noopener">🗂️ Wikidata facts ↗</a>` : ""}<a href="https://commons.wikimedia.org/w/index.php?search=${encodeURIComponent(m.n + " car")}" target="_blank" rel="noopener">📷 Photos on Wikimedia Commons ↗</a><a href="https://www.youtube.com/results?search_query=${encodeURIComponent(m.n + " cars history")}" target="_blank" rel="noopener">▶️ History videos ↗</a></div>`;
    fetch("https://en.wikipedia.org/api/rest_v1/page/summary/" + encodeURIComponent(wtitle.replace(/ /g, "_"))).then(r => r.ok ? r.json() : Promise.reject()).then(s => {
      const box = $("#wiki"); if (!box || modal.hidden) return;
      if (m.q && s.extract) { const ab = $("#m-about"); if (ab) ab.remove(); } // the short text already came from Wikipedia
      box.innerHTML = `<div class="wiki-in"><div><h3>From Wikipedia</h3><p>${esc(s.extract || "")}</p></div></div>${wikiLinks}<p class="muted" style="font-size:11.5px;margin:6px 0 0">Text from Wikipedia, CC BY-SA.</p>`;
    }).catch(() => { const box = $("#wiki"); if (box) box.innerHTML = wikiLinks; });
    loadAll().then(() => {
      const box = $("#allm"), list = (ALL_MODELS[m.id] || []).slice().sort((a, b) => (a[2] || 9999) - (b[2] || 9999) || a[0].localeCompare(b[0]));
      if (!box) return;
      const rsel = $("#rmodel"); if (rsel && !ms.length) rsel.insertAdjacentHTML("beforeend", [...new Set(list.map(x => x[0]))].sort().slice(0, 400).map(n => `<option>${esc(n)}</option>`).join(""));
      if (!list.length) { box.innerHTML = `<h3>Every model on record</h3><p class="muted">No extra models are recorded for ${esc(m.n)} yet.</p>`; return; }
      box.innerHTML = `<h3>Every model on record <span class="muted" style="font:500 14px var(--sans)">${list.length}</span></h3>
        <input type="search" id="allq" placeholder="Search ${esc(m.n)} models…" aria-label="Search models" style="width:100%;margin-bottom:10px">
        <div class="tablewrap" style="max-height:360px;overflow:auto"><table><thead><tr><th></th><th>Model</th><th>Years</th><th></th></tr></thead><tbody id="allrows"></tbody></table></div>
        <p class="muted" style="font-size:12px;margin-top:8px">From <a href="https://www.wikidata.org" target="_blank" rel="noopener">Wikidata</a>. Includes concept cars and regional versions; years are often missing.</p>`;
      const draw = q => { q = q.toLowerCase(); $("#allrows").innerHTML = list.filter(x => !q || x[0].toLowerCase().includes(q)).map(x => `<tr><td class="thumb">${CarArt.model(m, x[0], "", x[2], "", x[1])}</td><td>${esc(x[0])}${kindTag(x)}</td><td>${yr(x[2], x[3]) || '<span class="muted">—</span>'}</td><td><a href="${wdLink(x[1])}" target="_blank" rel="noopener">Read ↗</a></td></tr>`).join("") || `<tr><td colspan="4" class="muted">No match.</td></tr>`; };
      draw(""); $("#allq").addEventListener("input", e => draw(e.target.value.trim()));
    }, () => { const box = $("#allm"); if (box) box.innerHTML = ""; });
    $("#rmodel").addEventListener("change", e => { $("#rbody").innerHTML = repairHtml(m, e.target.value); });
    modal.hidden = false; document.body.classList.add("modal-open"); modal.querySelector(".close").focus();
    if (pickModel) setTimeout(() => $("#repair").scrollIntoView({ block: "start" }), 50);
  }
  function closeMake() { modal.hidden = true; document.body.classList.remove("modal-open"); if (location.hash.startsWith("#make=")) history.replaceState(null, "", location.pathname + location.search); }
  modal.addEventListener("click", e => { if (e.target === modal || e.target.closest(".close")) closeMake(); });
  document.addEventListener("keydown", e => { if (e.key === "Escape" && !modal.hidden) closeMake(); });
  $("#results").addEventListener("click", e => {
    const b = e.target.closest(".make"); if (b) { location.hash = "make=" + b.dataset.id; return; }
    const v = e.target.closest(".vbtn"); if (!v) return;
    const tr = v.closest("tr"), open = tr.nextElementSibling && tr.nextElementSibling.classList.contains("vrow");
    if (open) { tr.nextElementSibling.remove(); v.setAttribute("aria-expanded", "false"); v.textContent = v.textContent.replace("▴", "▾"); return; }
    const make = byId[v.dataset.make], name = v.dataset.name, list = versionsFor(make, name);
    tr.insertAdjacentHTML("afterend", `<tr class="vrow"><td colspan="8">${versionsHtml(make, name, list, "")}</td></tr>`);
    v.setAttribute("aria-expanded", "true"); v.textContent = v.textContent.replace("▾", "▴");
  });
  $("#results").addEventListener("change", e => {
    const s = e.target.closest(".vsel"); if (!s) return;
    const row = s.closest("tr.vrow"), v = row.previousElementSibling.querySelector(".vbtn"), make = byId[v.dataset.make];
    row.firstElementChild.innerHTML = versionsHtml(make, v.dataset.name, versionsFor(make, v.dataset.name), s.value);
  });
  function fromHash() {
    const h = location.hash.match(/^#make=([\w-]+)(?:&model=([^&]*))?/);
    if (h) openMake(h[1], h[2] ? decodeURIComponent(h[2]) : ""); else if (!modal.hidden) closeMake();
  }
  window.addEventListener("hashchange", fromHash);

  // controls
  function syncUrl() {
    const p = new URLSearchParams(); if (st.view === "models") p.set("view", "models"); if (st.view === "models" && st.scope === "all") p.set("scope", "all"); if (st.q) p.set("q", st.q); if (st.country) p.set("country", st.country); if (st.tag) p.set("tag", st.tag); if (st.year) p.set("year", st.year); if (st.engine) p.set("engine", st.engine);
    history.replaceState(null, "", location.pathname + (p.toString() ? "?" + p : "") + location.hash);
  }
  $("#view").addEventListener("click", e => { const b = e.target.closest("button"); if (!b) return; st.view = b.dataset.v; syncUrl(); render(); });
  $("#q").addEventListener("input", e => { st.q = e.target.value.trim(); st.mlimit = 120; syncUrl(); render(); });
  ["region", "country", "tag", "status", "sort", "scope", "year", "engine"].forEach(k => $("#" + k).addEventListener("change", e => { st[k] = e.target.value; st.limit = 300; st.mlimit = 120; syncUrl(); render(); }));
  // fill in the model counts once the full list has loaded in the background
  setTimeout(() => loadAll().then(() => { if (st.view === "makes") renderMakes(); }, () => {}), 1500);
  render(); fromHash();
})();
