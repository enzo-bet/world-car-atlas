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
    racing: ["M14 64L40 60L82 58L96 46L114 46L120 58L176 60L186 50L192 50L190 66L14 68Z", "", [44, 160], 15, '<circle cx="104" cy="44" r="7" class="helmet"/>']
  };
  const NS = "http://www.w3.org/2000/svg";
  // styles must be inline: page CSS does not reach inside <use>, but CSS variables do
  const ST = { bd: "fill:var(--b);stroke:var(--e);stroke-width:2.4;stroke-linejoin:round", gl: "fill:#cfeaff;fill-opacity:.85;stroke:var(--e);stroke-width:1.6",
    tyre: "fill:#1b1e26;stroke:#000;stroke-width:1.6", hub: "fill:#b3bccb", sh: "fill:#000;opacity:.28", hl: "fill:#fff3b8",
    cl: "fill:none;stroke:var(--e);stroke-width:2;stroke-linecap:round", seat: "fill:var(--e)", fender: "fill:none;stroke:var(--e);stroke-width:5;stroke-linecap:round",
    helmet: "fill:#f4f4f4;stroke:var(--e);stroke-width:2" };
  const inl = s => s.replace(/class="(\w+)"/g, (m, c) => `style="${ST[c] || ""}"`);
  const symbols = inl(Object.entries(S).map(([k, [body, win, wheels, r, extra]]) => {
    const wy = 74;
    return `<symbol id="car-${k}" viewBox="0 0 200 90"><ellipse cx="100" cy="${wy + r - 1}" rx="${k === "small" ? 60 : 88}" ry="4" class="sh"/>
      <path d="${body}" class="bd"/>${win ? `<path d="${win}" class="gl"/>` : ""}${extra || ""}
      ${k === "racing" || k === "vintage" || k === "truck" ? "" : `<circle cx="${k === "small" ? 152 : 182}" cy="58" r="3" class="hl"/>`}
      ${wheels.map(x => `<circle cx="${x}" cy="${wy}" r="${r}" class="tyre"/><circle cx="${x}" cy="${wy}" r="${r * .42}" class="hub"/>`).join("")}</symbol>`;
  }).join(""));
  const css = `.carart{display:block;width:100%;height:auto}`;
  function inject() {
    if (document.getElementById("car-sprite")) return;
    document.head.insertAdjacentHTML("beforeend", `<style>${css}</style>`);
    document.body.insertAdjacentHTML("afterbegin", `<svg id="car-sprite" xmlns="${NS}" width="0" height="0" style="position:absolute" aria-hidden="true">${symbols}</svg>`);
  }
  if (document.body) inject(); else document.addEventListener("DOMContentLoaded", inject);

  // body type text (or a model name) -> shape
  function shapeFor(body, name, year) {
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
    const n = {}; m.m.forEach(x => { const k = shapeFor(x[3], x[0], x[1]); n[k] = (n[k] || 0) + 1; });
    return Object.entries(n).sort((a, b) => b[1] - a[1])[0][0];
  }
  window.CarArt = { SHAPES: Object.keys(S), shapeFor, art, hueOf, makeShape,
    make: (m, cls) => art(makeShape(m), m.id, { cls, label: m.n + " illustration" }),
    model: (make, name, body, year, cls) => art(shapeFor(body, name, year), make.id + name, { cls, label: name + " illustration" }) };
})();
