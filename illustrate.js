/* Simple car illustrations, drawn in code: one shape per body style, coloured per make or model.
   Shapes live once in a hidden SVG sprite; each picture is a tiny <svg><use> with its own colours. */
(function () {
  "use strict";
  // [body outline, windows, wheel x positions, wheel radius, extra details]
  const S = {
    sedan: ["M14 66Q12 54 26 52L58 48Q72 30 100 29Q126 29 140 47L176 51Q188 53 188 64L187 70Q186 74 180 74L20 74Q14 74 14 70Z", "M64 48Q76 34 98 33L98 48ZM104 33Q124 34 134 48L104 48Z", [50, 152], 12],
    hatch: ["M16 66Q14 54 28 52L56 48Q70 28 104 27L140 28Q150 30 156 46L170 52Q180 55 180 66L179 70Q178 74 172 74L22 74Q16 74 16 70Z", "M62 48Q74 32 100 31L100 48ZM106 31L138 32Q146 34 150 48L106 48Z", [50, 146], 12],
    coupe: ["M12 66Q12 56 26 54L66 48Q86 33 112 33Q132 34 146 48L178 54Q190 57 190 66L189 70Q188 74 182 74L18 74Q12 74 12 70Z", "M74 48Q90 37 110 37L110 48ZM116 37Q130 38 140 48L116 48Z", [48, 154], 12],
    supercar: ["M10 68Q10 60 22 58L70 50Q92 38 118 38Q140 40 160 52L186 58Q194 61 192 68L191 72Q190 75 184 75L16 75Q10 75 10 72Z", "M80 50Q96 42 116 42Q132 43 146 51Z", [46, 156], 12, '<path d="M150 60L176 62" class="cl"/>'],
    roadster: ["M14 66Q14 56 28 54L82 52L90 42L96 42L92 52L178 54Q188 56 188 66L187 70Q186 74 180 74L20 74Q14 74 14 70Z", "M86 52L92 43L94 43L90 52Z", [50, 152], 12, '<path d="M104 52Q106 44 114 44L118 52" class="seat"/>'],
    suv: ["M14 64Q12 50 24 48L46 46Q56 24 76 23L150 23Q164 24 170 44L180 48Q188 51 188 62L187 68Q186 72 180 72L20 72Q14 72 14 68Z", "M54 46Q62 28 78 27L108 27L108 46ZM114 27L148 27Q158 28 164 46L114 46Z", [50, 152], 14, '<path d="M70 20L150 20" class="cl"/>'],
    offroad: ["M16 66L16 50L44 46L56 24L156 24L160 46L182 48L184 66Q184 72 178 72L22 72Q16 72 16 66Z", "M62 44L68 29L104 29L104 44ZM110 29L152 29L154 44L110 44Z", [50, 150], 14, '<circle cx="188" cy="52" r="9" class="tyre"/>'],
    pickup: ["M12 66Q12 52 24 50L46 48Q54 28 70 27L104 27Q112 28 116 48L188 48L188 68Q188 72 182 72L18 72Q12 72 12 68Z", "M52 46Q60 31 72 31L100 31Q106 32 110 46Z", [46, 156], 13, '<path d="M120 53L186 53" class="cl"/>'],
    van: ["M14 68L14 46Q16 34 32 22L44 18L180 18Q188 18 188 26L188 68Q188 72 182 72L20 72Q14 72 14 68Z", "M24 44Q28 30 42 24L56 24L56 44ZM64 26L96 26L96 42L64 42ZM104 26L136 26L136 42L104 42ZM144 26L178 26L178 42L144 42Z", [48, 154], 12],
    minivan: ["M14 66Q12 52 24 50L40 46Q54 24 76 22L168 22Q180 23 184 40L186 62Q186 72 180 72L20 72Q14 72 14 68Z", "M48 46Q60 28 78 26L104 26L104 44ZM110 26L140 26L140 44L110 44ZM146 26L166 26Q176 28 178 44L146 44Z", [50, 152], 12],
    wagon: ["M14 66Q12 54 26 52L56 48Q70 29 98 28L166 28Q176 29 180 46L184 52Q188 55 188 64L187 70Q186 74 180 74L20 74Q14 74 14 70Z", "M62 48Q74 33 96 32L96 48ZM102 32L134 32L134 48L102 48ZM140 32L164 32Q172 33 174 48L140 48Z", [50, 152], 12],
    small: ["M40 68Q38 50 54 44Q66 26 96 25Q128 25 140 44Q156 50 156 66Q156 72 150 72L46 72Q40 72 40 68Z", "M62 44Q72 30 94 29L94 44ZM100 29Q122 30 132 44L100 44Z", [64, 134], 11],
    vintage: ["M24 62L24 50L62 50L68 24L118 24L120 50L176 52Q184 54 184 62L184 66L24 66Z", "M74 46L77 30L112 30L114 46Z", [52, 150], 14, '<path d="M30 68Q52 46 76 68M126 68Q150 46 174 68" class="fender"/><path d="M180 50L188 50" class="cl"/>'],
    truck: ["M10 70L10 38Q12 26 24 24L50 24L54 40L62 40L62 10L190 10L190 70Z", "M18 38Q20 30 28 29L46 29L48 38Z", [34, 120, 160], 12],
    bus: ["M8 68L8 22Q8 14 18 13L184 12Q192 12 192 20L192 68Q192 72 186 72L14 72Q8 72 8 68Z", "M14 40L14 22Q14 18 20 18L36 18L36 40ZM42 18L70 18L70 38L42 38ZM76 18L104 18L104 38L76 38ZM110 18L138 18L138 38L110 38ZM144 18L186 18L186 38L144 38Z", [40, 156], 12],
    racing: ["M14 64L40 60L82 58L96 46L114 46L120 58L176 60L186 50L192 50L190 66L14 68Z", "", [44, 160], 15, '<circle cx="104" cy="44" r="7" class="helmet"/>']
  };
  const NS = "http://www.w3.org/2000/svg";
  // styles must be inline: page CSS does not reach inside <use>, but CSS variables do
  const ST = { bd: "fill:var(--b);stroke:var(--e);stroke-width:2.4;stroke-linejoin:round", gl: "fill:#cfeaff;fill-opacity:.85;stroke:var(--e);stroke-width:1.6",
    tyre: "fill:#1b1e26;stroke:#000;stroke-width:1.6", hub: "fill:#b3bccb", sh: "fill:#000;opacity:.28", hl: "fill:#fff3b8",
    cl: "fill:none;stroke:var(--e);stroke-width:2;stroke-linecap:round", seat: "fill:var(--e)", fender: "fill:none;stroke:var(--e);stroke-width:5;stroke-linecap:round",
    helmet: "fill:#f4f4f4;stroke:var(--e);stroke-width:2" };
  Object.assign(ST, { door: "fill:none;stroke:var(--e);stroke-width:1.3;opacity:.75", handle: "fill:var(--e);opacity:.8", mirror: "fill:var(--b);stroke:var(--e);stroke-width:1.4",
    tail: "fill:#ff4a3d;stroke:#7a120b;stroke-width:1", head: "fill:#fff6c8;stroke:#7a6a2a;stroke-width:1", arch: "fill:#0c0f15", rim: "fill:#8e97a8",
    spoke: "stroke:#d3d9e3;stroke-width:1.6;stroke-linecap:round", cap: "fill:#eef1f6", hi: "fill:#fff;opacity:.16", lo: "fill:#000;opacity:.2", refl: "fill:#fff;opacity:.38",
    grille: "fill:#2a2f3a;stroke:var(--e);stroke-width:1", trim: "fill:none;stroke:#fff;stroke-opacity:.35;stroke-width:1.2;stroke-linecap:round", intake: "fill:#151922;opacity:.85" });
  // per shape: doors [x, top, bottom], handles [x, y], mirror [x, y], head and tail lights [x, y], extra details. Cars face left.
  const D = {
    sedan: { doors: [[64, 49, 72], [101, 48, 72], [136, 48, 70]], handles: [[78, 54], [114, 54]], mirror: [60, 46], head: [18, 58], tail: [184, 58] },
    hatch: { doors: [[62, 49, 72], [103, 48, 72], [150, 48, 70]], handles: [[76, 54], [116, 54]], mirror: [58, 46], head: [20, 58], tail: [176, 58] },
    coupe: { doors: [[74, 49, 72], [132, 48, 72]], handles: [[90, 54]], mirror: [72, 46], head: [16, 60], tail: [186, 60] },
    supercar: { doors: [[82, 51, 72], [134, 51, 70]], handles: [[96, 56]], mirror: [80, 48], head: [14, 64], tail: [188, 64], x: '<path d="M140 61L160 59L157 67L141 67Z" class="intake"/>' },
    roadster: { doors: [[94, 53, 72], [140, 54, 72]], handles: [[104, 58]], mirror: [88, 49], head: [18, 60], tail: [184, 60] },
    suv: { doors: [[54, 47, 70], [111, 46, 70], [164, 47, 68]], handles: [[70, 52], [124, 52]], mirror: [52, 44], head: [18, 56], tail: [184, 56] },
    offroad: { doors: [[62, 45, 70], [107, 44, 70], [154, 45, 70]], handles: [[76, 50], [120, 50]], mirror: [60, 42], head: [19, 54], tail: [182, 54], x: '<rect x="17" y="56" width="10" height="9" rx="1" class="grille"/>' },
    pickup: { doors: [[50, 47, 70], [113, 47, 70]], handles: [[64, 52]], mirror: [50, 44], head: [15, 56], tail: [186, 56] },
    van: { doors: [[58, 26, 70], [100, 44, 70]], handles: [[70, 50]], mirror: [22, 40], head: [17, 56], tail: [186, 56], x: '<path d="M100 44L100 70" class="door"/>' },
    minivan: { doors: [[46, 47, 70], [107, 45, 70], [143, 45, 70]], handles: [[62, 52], [120, 52]], mirror: [46, 44], head: [17, 56], tail: [184, 56] },
    wagon: { doors: [[62, 49, 72], [99, 48, 72], [137, 48, 72]], handles: [[76, 54], [112, 54]], mirror: [60, 46], head: [18, 58], tail: [184, 58] },
    small: { doors: [[97, 44, 70]], handles: [[110, 50]], mirror: [60, 42], head: [45, 58], tail: [152, 58] },
    vintage: { doors: [[72, 46, 64], [116, 46, 64]], handles: [[104, 50]], head: [30, 46], tail: [183, 57], x: '<rect x="24" y="50" width="8" height="14" class="grille"/><path d="M26 52V62M29 52V62" class="trim"/>' },
    truck: { doors: [[50, 27, 66]], handles: [[40, 42]], mirror: [12, 30], head: [13, 60], x: '<rect x="12" y="50" width="12" height="10" rx="1" class="grille"/>' },
    bus: { doors: [[38, 20, 70], [52, 20, 70]], mirror: [8, 26], head: [12, 60], tail: [189, 58], x: '<path d="M10 48L190 48" class="trim"/><rect x="11" y="52" width="10" height="8" rx="1" class="grille"/>' },
    racing: { x: '<circle cx="150" cy="61" r="6" fill="#fff" stroke="#222" stroke-width="1.2"/><path d="M178 50L194 46L194 52L186 54Z" class="bd"/>' }
  };
  const inl = s => s.replace(/class="(\w+)"/g, (m, c) => `style="${ST[c] || ""}"`);
  const wheel = (x, y, r) => {
    let sp = ""; for (let i = 0; i < 5; i++) { const a = (i * 72 - 90) * Math.PI / 180; sp += `<path d="M${x} ${y}L${(x + Math.cos(a) * r * .56).toFixed(1)} ${(y + Math.sin(a) * r * .56).toFixed(1)}" class="spoke"/>`; }
    return `<circle cx="${x}" cy="${y}" r="${r}" class="tyre"/><circle cx="${x}" cy="${y}" r="${(r * .64).toFixed(1)}" class="rim"/>${sp}<circle cx="${x}" cy="${y}" r="${(r * .18).toFixed(1)}" class="cap"/>`;
  };
  const symbols = inl(Object.entries(S).map(([k, [body, win, wheels, r, extra]]) => {
    const wy = 74, d = D[k] || {}, R = r + 3;
    const arches = wheels.map(x => `<path d="M${x - R} ${wy}A${R} ${R} 0 0 1 ${x + R} ${wy}Z" class="arch"/>`).join("");
    const lamp = (p, cls) => p ? (k === "vintage" && cls === "head" ? `<circle cx="${p[0]}" cy="${p[1]}" r="4" class="head"/>` : `<rect x="${p[0] - 3}" y="${p[1] - 2.5}" width="6" height="5" rx="1.6" class="${cls}"/>`) : "";
    return `<symbol id="car-${k}" viewBox="0 0 200 90"><clipPath id="cb-${k}"><path d="${body}"/></clipPath>${win ? `<clipPath id="cw-${k}"><path d="${win}"/></clipPath>` : ""}
      <ellipse cx="100" cy="${wy + r - 1}" rx="${k === "small" ? 60 : 88}" ry="4" class="sh"/>
      <path d="${body}" class="bd"/>
      <g clip-path="url(#cb-${k})"><rect x="0" y="0" width="200" height="${(d.doors && d.doors[0] ? d.doors[0][1] : 48) + 2}" class="hi"/><rect x="0" y="66" width="200" height="30" class="lo"/></g>
      ${(d.doors || []).map(([x, a, b]) => `<path d="M${x} ${a}L${x} ${b}" class="door"/>`).join("")}
      ${(d.handles || []).map(([x, y]) => `<rect x="${x - 3.5}" y="${y - 1}" width="7" height="2.2" rx="1.1" class="handle"/>`).join("")}
      ${win ? `<path d="${win}" class="gl"/><g clip-path="url(#cw-${k})"><path d="M40 60L80 10L88 10L48 60ZM120 60L160 10L164 10L124 60Z" class="refl"/></g>` : ""}
      ${extra || ""}${d.x || ""}
      ${d.mirror ? `<path d="M${d.mirror[0]} ${d.mirror[1]}l-6 -1q-2 3 0 5l6 0z" class="mirror"/>` : ""}
      ${lamp(d.head, "head")}${lamp(d.tail, "tail")}
      ${arches}${wheels.map(x => wheel(x, wy, r)).join("")}</symbol>`;
  }).join(""));
  const css = `.carart{display:block;width:100%;height:auto}`;
  function inject() {
    if (document.getElementById("car-sprite")) return;
    document.head.insertAdjacentHTML("beforeend", `<style>${css}</style>`);
    document.body.insertAdjacentHTML("afterbegin", `<svg id="car-sprite" xmlns="${NS}" width="0" height="0" style="position:absolute" aria-hidden="true">${symbols}</svg>`);
  }
  if (document.body) inject(); else document.addEventListener("DOMContentLoaded", inject);

  // body type text (or a model name) -> shape
  function shapeFor(body, name, year, strict) {
    const b = (body || "").toLowerCase(), n = (name || "").toLowerCase();
    const t = b + " " + n;
    if (!year) { const y = n.match(/\b(18[89]\d|19\d\d|20[0-2]\d)\b/); if (y) year = +y[1]; }
    if (/racing|formula|\bf1\b(?! road)/.test(b)) return "racing";
    if (/truck|lorry|t815|tatra 8|\bbus\b/.test(t) && !/pickup|light truck/.test(t)) return "truck";
    if (year && year < 1936) return "vintage";
    if (/pickup|pick-up|\bute\b|hilux|ranger|f-1[05]0|silverado|sierra|tacoma|tundra|navara|d-max|wingle|ram 1500|cybertruck|r1t|amarok|frontier|titan|colorado|musso/.test(t)) return "pickup";
    if (/minivan|mpv|caravan|voyager|espace|pacifica|sienna|odyssey|multipla|carnival|sharan|touran|zafira|mega\b/.test(t)) return "minivan";
    if (/\bvan\b|transporter|transit|sprinter|h van|gazelle|berlingo|kangoo|promaster|crafter|vito|ducato|hiace|edv|kombi|\bbus\b/.test(t)) return "van";
    if (/off-road|military|jeep|wrangler|defender|series i|land cruiser 7|g-class|jimny|niva|gypsy|thar|\bcj\b|willys|uaz|gaz-69|x-12|tank 300|bronco|patrol/.test(t)) return "offroad";
    if (/suv|crossover|cruiser|range rover|discovery|cayenne|tiguan|touareg|rav4|cr-v|cx-|\bx[1-7]\b|\bq[2-8]\b|\bgv\d|\bes\d|xc\d0|\bex\d0|tucson|santa fe|sportage|sorento|duster|forester|outlander|pajero|montero|qashqai|vitara|terios|trooper|escalade|navigator|suburban|tahoe|yukon|explorer|grand cherokee|cherokee|bentayga|cullinan|urus|purosangue|dbx|levante|stelvio|enyaq|kodiaq|karoq|haval|tiggo|torres|rexton|korando|scorpio|bolero|safari|nexon|xuv|enclave|lyriq|model x|model y|r1s|t10x|vf \d|u6|luxgen7|e-hs9|ioniq 5|ev6|atto|yuan|coolray|omoda|x70|polestar [34]|i-pace|e-tron(?! gt)|mach-e|id\.4|li one|\bl[6-9]\b|g9|g3\b/.test(t)) return "suv";
    if (/hypercar|supercar|countach|diablo|aventador|huracan|huracán|murciélago|miura|revuelto|enzo|laferrari|f40|f50|veyron|chiron|zonda|huayra|utopia|agera|jesko|regera|cc8s|senna|p1\b|720s|artura|carrera gt|959|lfa|nsx|gt-r|valkyrie|nevera|concept one|evija|mc20|\bgt\b ?40|ford gt|r8|ep9|sf90|296/.test(t)) return "supercar";
    if (/roadster|spider|spyder|cabrio|convertible|barchetta|speedster|three-wheeler|mx-5|miata|boxster|elise|seven|s2000|z4|\bslk?\b|tr6|spitfire|mgb|\btc\b|plus [48]|4\/4|d8|f22|super 3|copen|124 spider|\bstag\b/.test(t)) return "roadster";
    if (/coupe|coupé|sports|muscle|grand tourer|\bgt\b|gto|mustang|camaro|corvette|challenger|charger|firebird|barracuda|road runner|911|356|supra|rx-7|cosmo|240z|fairlady|\bz\b|brz|86|scirocco|tt\b|quattro|integra|celica|prelude|esprit|e-type|f-type|xk|db\d|vantage|continental gt|lc\b|testarossa|250|dmc|fiero|stratos|alpine a|a110|a310|manta|opel gt|p1800|3000gt|stinger|emira|piazza|fulvia|3500 gt|ghibli|bora|riviera|eldorado|toronado|8c|c8\b/.test(t)) return "coupe";
    if (/wagon|estate|touring|avant|outback|kombi\b|break\b|variant/.test(t)) return "wagon";
    if (/microcar|small car|kei|isetta|\b360\b|\b500\b|2cv|\bmini\b|nano|alto|mira|\bqq\b|trabant|p50|601|zaporozhets|\b600\b|\b750\b|\b800\b|twingo|smart|i-mievv|i-miev|spring|vf 3|seven\b|panda|beetle|yugo|br-800|ypsilon|marbella|tavria|iq\b|fortwo/.test(t)) return "small";
    if (/hatch|golf|polo|fiesta|corsa|clio|\b205\b|\b206\b|\b208\b|micra|civic|jazz|\bfit\b|swift|leaf|zoe|id\.3|i3\b|bolt|dolphin|good cat|mg4|charade|indica|sandero|fabia|felicia|favorit|ibiza|le[oó]n|delta|punto|uno|astra|escort|focus|a290|\b[45]\b|metro|samara|pony|pride|rio\b|pt cruiser|prius|born|mazda3|cooper|countryman|kadett|c3\b|101\b|saab 900/.test(t)) return "hatch";
    if (/sedan|saloon|limousine|car\b|hybrid sedan/.test(b)) return "sedan";
    if (strict) return "";
    // unknown: pick a common shape steadily from the name
    let h = 0; for (const ch of n) h = (h * 33 + ch.charCodeAt(0)) >>> 0;
    return ["sedan", "hatch", "sedan", "suv", "wagon", "coupe", "hatch", "sedan"][h % 8];
  }
  function hueOf(s) { let h = 0; for (const ch of String(s)) h = (h * 31 + ch.charCodeAt(0)) % 360; return h; }
  // returns the SVG markup for one car picture
  function art(shape, seed, opts) {
    opts = opts || {}; const h = opts.hue != null ? opts.hue : hueOf(seed), s = opts.sat != null ? opts.sat : 62, l = opts.light != null ? opts.light : 54;
    return `<svg class="carart${opts.cls ? " " + opts.cls : ""}" viewBox="0 0 200 90" style="--b:hsl(${h} ${s}% ${l}%);--e:hsl(${h} ${s - 10}% ${Math.max(14, l - 30)}%)" role="img" aria-label="${opts.label ? String(opts.label).replace(/"/g, "&quot;") : "Car illustration"}"><use href="#car-${S[shape] ? shape : "sedan"}"/></svg>`;
  }
  // picture for a make: its most common shape among its famous models
  function makeShape(m) {
    // first what the make is described as (a Formula One team should look like a racing car, not a saloon)
    const a = ((m.about || "") + " " + (m.n || "")).toLowerCase();
    if (/formula (one|1|two|2|three|3|ford|junior)|\bf1\b|racing car|race car|racing team|grand prix|le mans|single-seater|rally team|kit car/.test(a)) return "racing";
    if (/microcar|cyclecar|bubble car|three-wheel|tricar|kei car|quadricycle/.test(a)) return "small";
    if (/(^|[^a-zà-ÿ])bus(es)?\b|coach(es| builder| manufacturer)|trolleybus|omnibus/.test(a)) return "bus";
    if (/\btrucks?\b|lorr(y|ies)|heavy (vehicle|commercial)|commercial vehicles|fire engine|dump/.test(a)) return "truck";
    if (/(supercar|hypercar)s?\b/.test(a)) return "supercar";
    const n = {}; (m.m || []).forEach(x => { const k = shapeFor(x[3], x[0], x[1], 1); if (k) n[k] = (n[k] || 0) + 1; });
    const best = Object.entries(n).sort((a, b) => b[1] - a[1])[0];
    if (best) return best[0];
    // no models with a known body: what the brand is known for and its age
    if (m.f && m.f < 1930 && (!m.d || m.d < 1945) || /\b(18[89]\d|190\d|191\d|192\d)\b.{0,40}(until|to|–|-)\s*(19[0-3]\d)/.test(a)) return "vintage";
    if (/\bvans?\b|minibus|light commercial/.test(a)) return "van";
    if (/pick-?up/.test(a)) return "pickup";
    if (/off-road|four-wheel drive|4x4|all-terrain|military vehicle|utility vehicle/.test(a)) return "offroad";
    if (/\bsuvs?\b|sport utility|crossover/.test(a)) return "suv";
    if (/roadster|cabriolet|convertible/.test(a)) return "roadster";
    if (/sports cars?|grand tourer|performance cars?|coupés?\b/.test(a)) return "coupe";
    if (/city cars?|small cars?|subcompact|electric (city|micro)/.test(a)) return "hatch";
    if (/luxury|limousine|saloon|sedan/.test(a)) return "sedan";
    const t = m.t || [];
    if (t.includes("offroad")) return /truck|lorr|bus/i.test(m.about || "") ? "truck" : "offroad";
    if (t.includes("sports")) return /racing|race/i.test(m.about || "") ? "racing" : "supercar";
    if (m.f && m.f < 1935 && m.d && m.d < 1960) return "vintage";
    if (t.includes("luxury")) return "sedan";
    return shapeFor("", m.n, m.f || 2000);
  }
  // ---- real photos from Wikimedia Commons, with the drawing as a fallback ----
  const escA = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const commons = (file, w) => "https://commons.wikimedia.org/wiki/Special:FilePath/" + encodeURIComponent(file) + "?width=" + (w || 330);
  function photo(src, alt, shape, seed, cls, credit) {
    return `<img class="carph${cls ? " " + cls : ""}" src="${escA(src)}" alt="${escA(alt)}" loading="lazy" decoding="async" referrerpolicy="no-referrer" data-s="${shape}" data-seed="${escA(seed)}"${credit ? ` title="Photo: ${escA(credit)} (Wikimedia Commons)"` : ""} onerror="CarArt.fail(this)">`;
  }
  // when no free photo exists: a drawing of the right body style for that make or model, clearly marked as an illustration
  function none(label, cls, shape, seed, year) {
    if (!shape || !S[shape]) return `<span class="nophoto${cls ? " " + cls : ""}" role="img" aria-label="${escA("No photo of " + label + " yet")}"><b>📷</b><small>No photo yet</small></span>`;
    // older cars in darker, quieter colours, like the paints of their time
    const old = shape === "vintage" || (year && year < 1960), o = old ? { sat: 34, light: 34 } : {};
    return `<span class="nophoto has-art${cls ? " " + cls : ""}" role="img" aria-label="${escA("Illustration of " + label + ", no free photo found")}" title="Illustration: no free photo of ${escA(label)} was found">${art(shape, seed || label, Object.assign(o, { label: "Illustration of " + label }))}<small>✏️ Illustration</small></span>`;
  }
  function fail(img) { const s = document.createElement("span"); s.innerHTML = none(img.alt, "", img.dataset.s, img.dataset.seed); img.replaceWith(s.firstChild); }
  const norm = s => String(s).toLowerCase().replace(/\(.*?\)/g, "").replace(/[^a-z0-9]+/g, " ").trim();
  // best photo among a make's full model list for a famous model name
  function findModelImg(make, name) {
    if (!window.ALL_MODELS || !window.MODEL_IMG) return null;
    const list = ALL_MODELS[make.id] || [], want = norm(name.split(" / ")[0]), mk = norm(make.n);
    let best = null, score = 0;
    for (const x of list) {
      const f = MODEL_IMG[x[1]]; if (!f) continue;
      const n = norm(x[0]).replace(mk + " ", ""), sc = n === want ? 3 : n.startsWith(want + " ") ? 2 : (" " + n + " ").includes(" " + want + " ") ? 1 : 0;
      if (sc > score) { score = sc; best = f; if (sc === 3) break; }
    }
    return best;
  }
  function make(m, cls) {
    let f = (window.MAKE_IMG || {})[m.id];
    // "~" marks a logo: shown whole on a light card instead of cropped like a photo
    if (f && f[0] === "~") { f = f.slice(1); return photo(commons(f, cls === "big" ? 480 : 260), m.n + " logo", "", m.id, ((cls || "") + " ph-logo").trim(), f); }
    const sh = makeShape(m), yr = m.d && m.d < 1960 ? m.d : m.f;
    return f ? photo(commons(f, cls === "big" ? 640 : 330), m.n, sh, m.id, cls, f) : none(m.n, cls, sh, m.id, yr);
  }
  function model(mk, name, body, year, cls, qid) {
    const f = qid ? (window.MODEL_IMG || {})[qid] : findModelImg(mk, name);
    const sh = shapeFor(body, name, year);
    if (f) return photo(commons(f), name, sh, mk.id, cls, f);
    // famous models: upgrade to a photo once the full model list has loaded
    if (!qid && !window.MODEL_IMG) return `<span class="ph-wait" data-mk="${escA(mk.id)}" data-nm="${escA(name)}">${none(name, cls, sh, mk.id, year)}</span>`;
    return none(name, cls, sh, mk.id, year);
  }
  function upgrade(root) {
    (root || document).querySelectorAll(".ph-wait").forEach(el => {
      const mk = (typeof MAKES !== "undefined" ? MAKES : []).find(m => m.id === el.dataset.mk); if (!mk) return;
      const f = findModelImg(mk, el.dataset.nm); if (f) el.outerHTML = photo(commons(f), el.dataset.nm, "", mk.id + el.dataset.nm, "", f); else el.classList.remove("ph-wait");
    });
  }
  // the lead photo of a Wikipedia article, fetched when it scrolls into view
  function wiki(title, shape, seed, opts) {
    return `<span class="ph-wiki" data-wt="${escA(title)}">${none((opts && opts.label || title).replace(/ illustration$/, ""), "", shape, seed)}</span>`;
  }
  const wikiCache = {};
  const io = "IntersectionObserver" in window ? new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { io.unobserve(e.target); fillWiki(e.target); } }), { rootMargin: "300px" }) : null;
  // pictures that are not photos of a car: logos, title cards, posters, screenshots, drawings
  const NOTCAR = /\.svg|\.gif|logo|emblem|badge|title|poster|cover|screenshot|screen_shot|card|banner|wordmark|cartoon|drawing|diagram|sketch|portrait|headquarters|factory|building/i;
  // Wikipedia may answer "too many requests" when many pictures load at once: wait and try again
  let active = 0; const queue = [];
  function limited(fn) { return new Promise((ok, bad) => { const run = () => { active++; fn().then(ok, bad).finally(() => { active--; if (queue.length) queue.shift()(); }); }; active < 4 ? run() : queue.push(run); }); }
  function getSummary(t, n) {
    n = n || 0;
    return limited(() => fetch("https://en.wikipedia.org/api/rest_v1/page/summary/" + encodeURIComponent(t.replace(/ /g, "_"))).then(r => {
      if (r.ok) return r.json();
      if (r.status === 404 || n >= 4) return null;
      throw new Error("retry");
    })).catch(() => n >= 4 ? null : new Promise(ok => setTimeout(ok, 800 * (n + 1) + Math.random() * 600)).then(() => getSummary(t, n + 1)));
  }
  function fillWiki(el) {
    const t = el.dataset.wt;
    (wikiCache[t] = wikiCache[t] || getSummary(t)).then(s => {
      const src = s && (s.thumbnail || s.originalimage); if (!src || !el.isConnected) return;
      // only freely licensed photos from Wikimedia Commons, never non-free film or TV images, logos or title cards
      if (!/\/wikipedia\/commons\//.test(src.source) || NOTCAR.test(decodeURIComponent(src.source.split("/").pop()))) { el.classList.remove("ph-wiki"); return; }
      el.outerHTML = photo(src.source, s.title || t, (el.querySelector("use") || { getAttribute: () => "" }).getAttribute("href").replace("#car-", ""), t, "", "via Wikipedia");
    });
  }
  // load every picture on the page in order; the queue above keeps it to 4 requests at a time
  function loadWiki(root) { (root || document).querySelectorAll(".ph-wiki:not([data-q])").forEach(el => { el.dataset.q = 1; fillWiki(el); }); }
  window.CarArt = { SHAPES: Object.keys(S), shapeFor, art, hueOf, makeShape, make, model, upgrade, wiki, loadWiki, fail, commons, none, photo };
})();