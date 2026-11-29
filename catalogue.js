/* Catalogue: makes grid, models table and make detail window */
(function () {
  "use strict";
  const { NOW, esc, badge, country, years } = CA;
  const $ = s => document.querySelector(s);
  const byId = Object.fromEntries(MAKES.map(m => [m.id, m]));
  const params = new URLSearchParams(location.search);
  const st = { view: params.get("view") === "models" ? "models" : "makes", q: params.get("q") || "", region: "", country: params.get("country") || "", tag: params.get("tag") || "", status: "", sort: "name" };

  // stats
  const models = MAKES.flatMap(m => m.m.map(x => ({ make: m, n: x[0], from: x[1], to: x[2], body: x[3] })));
  $("#n-makes").textContent = MAKES.length;
  $("#n-models").textContent = models.length;
  $("#n-countries").textContent = new Set(MAKES.map(m => m.c)).size;
  const oldest = MAKES.slice().sort((a, b) => a.f - b.f)[0];
  $("#n-oldest").textContent = oldest.f; $("#n-oldest").nextElementSibling.textContent = "oldest brand (" + oldest.n + ")";

  // filter options
  const used = [...new Set(MAKES.map(m => m.c))].sort((a, b) => country(a).localeCompare(country(b)));
  $("#region").innerHTML += [...new Set(used.map(c => COUNTRIES[c][2]))].sort().map(r => `<option>${r}</option>`).join("");
  $("#country").innerHTML += used.map(c => `<option value="${c}">${country(c)} (${MAKES.filter(m => m.c === c).length})</option>`).join("");
  $("#tag").innerHTML += Object.entries(TAGS).map(([k, v]) => `<option value="${k}">${v}</option>`).join("");
  $("#q").value = st.q; $("#country").value = st.country; $("#tag").value = st.tag;

  const makeOk = m => (!st.region || COUNTRIES[m.c][2] === st.region) && (!st.country || m.c === st.country) && (!st.tag || m.t.includes(st.tag)) &&
    (!st.status || (st.status === "active" ? !m.d : !!m.d));
  const hit = s => s.toLowerCase().includes(st.q.toLowerCase());

  function render() {
    document.querySelectorAll("#view button").forEach(b => b.classList.toggle("on", b.dataset.v === st.view));
    document.querySelectorAll(".nav-link").forEach(a => {
      const k = a.getAttribute("href"); if (k === "index.html") a.classList.toggle("on", st.view === "makes"); if (k === "index.html?view=models") a.classList.toggle("on", st.view === "models");
    });
    $("#sort").options[3].hidden = false;
    if (st.view === "makes") renderMakes(); else renderModels();
  }

  function renderMakes() {
    let list = MAKES.filter(m => makeOk(m) && (!st.q || hit([m.n, country(m.c), m.hq, m.owner, m.about, ...m.m.map(x => x[0])].join(" "))));
    list.sort(st.sort === "old" ? (a, b) => a.f - b.f : st.sort === "new" ? (a, b) => b.f - a.f : st.sort === "country" ? (a, b) => country(a.c).localeCompare(country(b.c)) || a.n.localeCompare(b.n) : (a, b) => a.n.localeCompare(b.n));
    $("#count").textContent = `${list.length} ${list.length === 1 ? "make" : "makes"}`;
    $("#results").innerHTML = list.length ? `<div class="grid">${list.map(m => `<button type="button" class="make" data-id="${m.id}">
      <div class="top">${badge(m)}<div><h3>${esc(m.n)}</h3><div class="meta">${esc(country(m.c))} · ${years(m.f, m.d)}</div></div></div>
      <p>${esc(m.about)}</p>
      <div class="chips"><span class="chip ${m.d ? "gone" : "live"}">${m.d ? "No longer made" : "Active"}</span>${m.t.map(t => `<span class="chip">${TAGS[t]}</span>`).join("")}<span class="chip">${m.m.length} models</span></div>
    </button>`).join("")}</div>` : `<p class="muted">Nothing matches. Try a different word or clear the filters.</p>`;
  }

  function renderModels() {
    let list = models.filter(x => makeOk(x.make) && (!st.q || hit([x.n, x.make.n, x.body, country(x.make.c)].join(" "))));
    list.sort(st.sort === "old" ? (a, b) => a.from - b.from : st.sort === "new" ? (a, b) => b.from - a.from : st.sort === "country" ? (a, b) => country(a.make.c).localeCompare(country(b.make.c)) || a.make.n.localeCompare(b.make.n) : (a, b) => (a.make.n + a.n).localeCompare(b.make.n + b.n));
    const min = 1900, span = NOW - min;
    $("#count").textContent = `${list.length} ${list.length === 1 ? "model" : "models"}`;
    $("#results").innerHTML = list.length ? `<div class="tablewrap"><table><thead><tr><th>Model</th><th>Make</th><th>Country</th><th>Body</th><th>Years made</th><th class="barcell">On sale</th></tr></thead><tbody>${list.map(x => {
      const a = Math.max(x.from, min), b = x.to || NOW;
      return `<tr><td><strong>${esc(x.n)}</strong></td><td><a class="mk" href="#make=${x.make.id}">${esc(x.make.n)}</a></td><td>${esc(country(x.make.c))}</td><td>${esc(x.body)}</td><td>${years(x.from, x.to)}</td>
        <td class="barcell"><div style="position:relative;height:6px"><div class="bar" style="position:absolute;left:${(a - min) / span * 100}%;width:${Math.max(1, (b - a) / span * 100)}%"></div></div></td></tr>`;
    }).join("")}</tbody></table></div>` : `<p class="muted">Nothing matches. Try a different word or clear the filters.</p>`;
  }

  // make detail
  const modal = $("#modal");
  function openMake(id) {
    const m = byId[id]; if (!m) return;
    const ms = m.m.slice().sort((a, b) => a[1] - b[1]);
    const lo = Math.floor(Math.min(m.f, ...ms.map(x => x[1])) / 10) * 10, hi = NOW, span = hi - lo || 1;
    const ticks = []; const step = span > 80 ? 25 : span > 40 ? 10 : 5; for (let y = Math.ceil(lo / step) * step; y <= hi; y += step) ticks.push(y);
    $("#m-body").innerHTML = `<div class="top" style="display:flex;gap:14px;align-items:center;margin-right:40px">${badge(m)}<div><p class="kicker" style="margin:0">${esc(country(m.c))}</p><h2 id="m-title" style="margin:0">${esc(m.n)}</h2></div></div>
      <p style="margin-top:14px">${esc(m.about)}</p>
      <div class="facts"><div><span>Founded</span><b>${m.f}</b></div><div><span>${m.d ? "Ended" : "Status"}</span><b>${m.d || "Still making cars"}</b></div><div><span>Headquarters</span><b>${esc(m.hq)}</b></div><div><span>Owner</span><b>${esc(m.owner)}</b></div></div>
      <div class="chips" style="margin-bottom:18px">${m.t.map(t => `<a class="chip" href="index.html?tag=${t}">${TAGS[t]}</a>`).join("")}<a class="chip" href="index.html?country=${m.c}">More from ${esc(country(m.c))}</a><a class="chip" href="globe.html#${m.c}">See on the globe</a></div>
      <h3>Famous models</h3>
      <div class="timeline">${ms.map(x => `<div class="tl-row"><div class="tl-name">${esc(x[0])}<small>${esc(x[3])} · ${years(x[1], x[2])}</small></div>
        <div class="tl-track"><div class="tl-bar${x[2] ? "" : " on"}" style="left:${(x[1] - lo) / span * 100}%;width:${Math.max(1.2, ((x[2] || hi) - x[1]) / span * 100)}%"></div></div></div>`).join("")}</div>
      <div class="tl-axis">${ticks.map(t => `<span>${t}</span>`).join("")}</div>
      <p class="muted" style="font-size:12.5px;margin-top:14px">Some models had breaks in production or were sold under other names in some countries. A green dot means the model is still made.</p>
      <p><a href="https://en.wikipedia.org/wiki/Special:Search?search=${encodeURIComponent(m.n + " (automobile)")}" target="_blank" rel="noopener">Read more about ${esc(m.n)} on Wikipedia ↗</a></p>`;
    modal.hidden = false; document.body.classList.add("modal-open"); modal.querySelector(".close").focus();
  }
  function closeMake() { modal.hidden = true; document.body.classList.remove("modal-open"); if (location.hash.startsWith("#make=")) history.replaceState(null, "", location.pathname + location.search); }
  modal.addEventListener("click", e => { if (e.target === modal || e.target.closest(".close")) closeMake(); });
  document.addEventListener("keydown", e => { if (e.key === "Escape" && !modal.hidden) closeMake(); });
  $("#results").addEventListener("click", e => { const b = e.target.closest(".make"); if (b) location.hash = "make=" + b.dataset.id; });
  function fromHash() { const h = location.hash.match(/^#make=([\w-]+)/); if (h) openMake(h[1]); else if (!modal.hidden) closeMake(); }
  window.addEventListener("hashchange", fromHash);

  // controls
  function syncUrl() {
    const p = new URLSearchParams(); if (st.view === "models") p.set("view", "models"); if (st.q) p.set("q", st.q); if (st.country) p.set("country", st.country); if (st.tag) p.set("tag", st.tag);
    history.replaceState(null, "", location.pathname + (p.toString() ? "?" + p : "") + location.hash);
  }
  $("#view").addEventListener("click", e => { const b = e.target.closest("button"); if (!b) return; st.view = b.dataset.v; syncUrl(); render(); });
  $("#q").addEventListener("input", e => { st.q = e.target.value.trim(); syncUrl(); render(); });
  ["region", "country", "tag", "status", "sort"].forEach(k => $("#" + k).addEventListener("change", e => { st[k] = e.target.value; syncUrl(); render(); }));
  render(); fromHash();
})();
