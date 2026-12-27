/* WITHDRAWAL GAMING V2 - router + views. Data: data.js. Legal copy: legal.js.
   Layout never depends on artwork dimensions: covers sit in fixed 3:4 slots (object-fit: contain). */
{
  const D = window.WG, C = D.config, $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const store = { get(k) { try { return sessionStorage.getItem(k); } catch { return null; } }, set(k, v) { try { sessionStorage.setItem(k, v); } catch { } } };
  const local = { get(k) { try { return localStorage.getItem(k); } catch { return null; } }, set(k, v) { try { localStorage.setItem(k, v); } catch { } } };
  document.documentElement.classList.add('js');
  const STATUS = { 'in-development': ['In development', 'dev'], concept: ['Concept', 'concept'], released: ['Released', 'dev'] };
  const stamp = s => `<span class="stamp ${STATUS[s][1]}">${STATUS[s][0]}</span>`;
  const code = g => `WG-${g.lot}`;
  const tbc = (v, t = 'TBC') => v ? esc(v) : `<span class="tbc">${t}</span>`;
  const WORDMARK = $('#wm-src').innerHTML;
  const STAKE = C.providerUrl || C.stakeUrl;
  const ARROW = '<svg class="ext" viewBox="0 0 12 12" aria-hidden="true"><path d="M3 9L9 3M4.5 3H9v4.5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="square"/></svg>';
  const stakeBtn = (label = 'Intended for Stake — coming soon', cls = '') => `<a class="stake ${cls}" href="${esc(STAKE)}" target="_blank" rel="noopener noreferrer" aria-label="${label} (opens stake.com in a new tab; Withdrawal Gaming releases are not available yet and have not been submitted or approved)">${label}${ARROW}</a>`;
  let capsulePlayed = false; // once per page load: refresh replays, internal navigation does not

  /* artwork: one function decides which file a cover uses (see data.js ARTWORK SWAP) */
  function cover(g, sizes = '(max-width: 900px) 46vw, 400px', eager = false, cls = '') {
    const a = g.cover ? `src="${esc(g.cover)}"` : `src="assets/games/${art(g)}_960w.webp?v=5.2" srcset="assets/games/${art(g)}_480w.webp?v=5.2 480w, assets/games/${art(g)}_960w.webp?v=5.2 960w" sizes="${sizes}"`;
    return `<img ${a} alt="${esc(altText(g))}" ${eager ? 'fetchpriority="high"' : 'loading="lazy"'} width="960" height="1312" decoding="async" ${cls ? `class="${cls}"` : ''}>`;
  }
  function barcode(str, h = 30) {
    let x = 0, bars = '', seed = [...str].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7);
    for (let i = 0; i < 38; i++) { seed = (seed * 1103515245 + 12345) >>> 0; const w = 1 + (seed >>> 28) % 3; if (i % 2 === 0) bars += `<rect x="${x}" y="0" width="${w}" height="${h}"/>`; x += w; }
    return `<span class="barcode"><svg viewBox="0 0 ${x} ${h}" fill="currentColor" aria-hidden="true">${bars}</svg><span>${esc(str)}</span></span>`;
  }
  /* stickers and handwriting: decoration only, always hidden from assistive tech */
  const stk = (kind, html, cls = '') => `<span class="stk stk-${kind} ${cls}" aria-hidden="true">${html}</span>`;
  const strip = t => stk('strip', `<span><i></i><b>${t}</b></span>`);
  const scallop = (n, r1, r2) => { let d = ''; for (let i = 0; i < n; i++) { const a = i * 2 * Math.PI / n, b = a + Math.PI / n, c = b + Math.PI / n; const p = (r, k) => `${(60 + r * Math.cos(k)).toFixed(1)} ${(60 + r * Math.sin(k)).toFixed(1)}`; d += `${i ? '' : 'M' + p(r1, a)}Q${p(r2, b)} ${p(r1, c)}`; } return d + 'Z'; };
  /* a quality seal whose tick has missed the box */
  const seal = () => stk('round', `<svg viewBox="0 0 120 120"><path d="${scallop(22, 54, 62)}" fill="var(--ink)" stroke="var(--paper)" stroke-width="3"/><circle cx="60" cy="60" r="29" fill="none" stroke="var(--paper)" stroke-width="1.5"/><path id="seal-a" d="M24.500 60a35.500 35.500 0 0 1 71 0" fill="none"/><path id="seal-b" d="M15.500 60a44.500 44.500 0 0 0 89 0" fill="none"/><g fill="var(--paper)" text-anchor="middle" font-family="Bowlby One SC" font-size="12.5"><text><textPath href="#seal-a" startOffset="50%" textLength="106">QUESTIONABLE</textPath></text><text><textPath href="#seal-b" startOffset="50%">AT BEST.</textPath></text></g><rect x="46" y="50" width="22" height="22" fill="none" stroke="var(--paper)" stroke-width="4"/><path d="M66 58l9 9 14-22" fill="none" stroke="var(--acid)" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/></svg>`);
  const poison = () => stk('round', `<svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="58" fill="var(--lilac)" stroke="#fff" stroke-width="4"/><g fill="var(--ink)" text-anchor="middle" font-family="Bowlby One SC"><text x="60" y="44" font-size="17">CHOOSE</text><text x="60" y="66" font-size="21">YOUR</text><text x="60" y="87" font-size="18">POISON.</text></g></svg>`);
  /* one label per game, stuck to the bottom edge of its own cover */
  const LABEL = {
    sinners: () => stk('cut', '<span>God is<br>watching.</span>', 'stk-sinners'),
    sniffers: () => stk('tape', '<span>For legal reasons, sugar.</span>', 'stk-sniffers'),
    braindead: () => stk('plu', `<svg viewBox="0 0 120 96"><ellipse cx="60" cy="48" rx="58" ry="46" fill="var(--acid)" stroke="#fff" stroke-width="4"/><path id="plu-arc" d="M17 50a43 32 0 0 1 86 0" fill="none"/><g fill="var(--ink)" text-anchor="middle"><text font-family="Bowlby One SC" font-size="10"><textPath href="#plu-arc" startOffset="50%">100% ORGANIC</textPath></text><text x="60" y="56" font-family="Barlow Condensed" font-style="italic" font-weight="900" font-size="27">BRAIN ROT.</text></g><path d="M30 66h60" stroke="var(--ink)" stroke-width="2.500"/></svg>`, 'stk-braindead'),
    'pig-business': () => stk('label', '<span><i>Council approval<br>pending.</i></span>', 'stk-pig-business'),
    'false-profits': () => stk('tag', '<span>Tax<br>exempt.</span>', 'stk-false-profits'),
  };
  const label = g => LABEL[g.slug] ? LABEL[g.slug]() : '';
  const scrawl = t => `<span class="scrawl hand" aria-hidden="true"><span>${t}</span><svg viewBox="0 0 62 52"><path d="M3 8c14-7 38-2 44 30M33 28l14 13 11-17"/></svg></span>`;
  const fit = t => t.replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').length;

  /* V2.2 copy blocks (Brand Bible V1.4.3). WG_COPY strings are pre-escaped, generated by tools/copy2js.py. */
  const W = window.WG_COPY, N = window.WG_NARR;
  const nar = g => N[g.slug];
  const art = g => g.art || g.slug;
  const altText = g => g.artTitle ? `${g.title} cover artwork (the artwork still shows the earlier working title ${g.artTitle})` : `${g.title} cover artwork`;
  // Fictional product records whose contents conflict with the final narratives are withheld until the Brand Bible is synchronised.
  const RECORD_OK = new Set(['sinners', 'braindead']);
  const more = (summary, inner, cls = '') => `<details class="more ${cls}"><summary>${summary}</summary><div class="more-body">${inner}</div></details>`;
  const ficStamp = t => `<span class="stamp fic">${t}</span>`;
  const story = g => W.stories[g.title] ? more('The story (fiction)', W.stories[g.title].map(x => `<p>${x}</p>`).join('')) : '';
  const record = g => { const r = W.records[g.title]; if (!r || !RECORD_OK.has(g.slug)) return ''; return `<div class="sheet record" aria-label="Fictional product record"><div class="sh"><span>${r.title}</span>${ficStamp(r.tag)}</div>
    <dl>${r.rows.map(([k, v]) => `<dt>${k}</dt><dd>${v}</dd>`).join('')}</dl></div>`; };
  const definition = () => { const d = W.definition; return `<div class="def"><p class="w">${d.word}</p><p class="pr">${d.pron}</p><ol>${d.senses.map(x => `<li>${x}</li>`).join('')}</ol></div>`; };
  const formulaPil = () => { const f = W.formula; return `<div class="pil formula-pil"><div class="ph"><span>${f.title}</span><span>${f.sub}</span></div>
    <table><caption class="sr">The formula</caption>${f.rows.map(r => `<tr><th scope="row">${r.label}</th><td>${r.items.map(i => {
      if (r.label === 'FURTHER INFORMATION') return i.replace('Specifications are published only when verified.', '<a class="link" href="#licensing">Specifications are published only when verified.</a>').replace('responsible gaming page', '<a class="link" href="#responsible-gaming">responsible gaming page</a>');
      const m = i.match(/^([A-Z][a-z]+): (.*)$/); return m ? `<b>${m[1]}:</b> ${m[2]}` : i; }).join('<br>')}</td></tr>`).join('')}</table></div>`; };
  const patientZero = () => { const z = W.patientZero; return `<div class="sheet subject" aria-label="Patient Zero subject file (fiction)"><div class="sh"><span>${z.title}</span>${ficStamp(z.tag)}</div>
    <dl>${z.rows.map(([k, v]) => `<dt>${k}</dt><dd>${v}</dd>`).join('')}</dl>
    <div class="sub-body"><p>${z.para}</p><p class="rl">Recorded remarks:</p><ul>${z.remarks.map(r => `<li>${r}</li>`).join('')}</ul></div></div>`; };

  /* ---------------- shared blocks ---------------- */
  const release = (g, eager, stuck) => `<a class="release rv" href="#game-${g.slug}"><div class="slot">${cover(g, '(max-width: 900px) 46vw, 430px', eager)}${stamp(g.status)}${stuck ? label(g) : ''}</div>
    <div class="tag"><h3>${g.title}</h3><span class="mono">${code(g)}</span></div></a>`;
  const specRows = g => {
    const s = g.specs;
    return [['Grid', s.grid], ['RTP', s.rtp], ['Volatility', s.volatility], ['Maximum win', s.maxWin], ['Bonus features', s.features], ['Release date', s.release, 'Not announced'], ['Devices', s.devices], ['Availability', 'Intended: Stake, subject to platform approval'], ['Demo', g.demo ? 'Available' : null, 'Not available yet']]
      .map(([k, v, t]) => `<tr><th scope="row">${k}</th><td>${tbc(v, t)}</td></tr>`).join('');
  };
  const pil = (g, titled) => `<div class="pil"><div class="ph"><span>${titled ? '' : 'The small print, '}${code(g)}</span><span>${STATUS[g.status][0]}</span></div>
    <table><caption class="sr">${esc(g.title)} specification</caption>${specRows(g)}</table>
    <div class="pf"><span>Figures are published only once verified in approved game documentation. TBC means to be confirmed.</span>${barcode(code(g))}</div></div>`;
  const tape = (items, cls = '') => `<div class="tape ${cls}" aria-hidden="true"><div class="track">${Array(2).fill(items.map(t => `<span>${t}</span>`).join('')).join('')}</div></div>`;
  const ledger = (list, full = true) => `<table class="ledger rv"><caption class="sr">Development status of every release</caption><thead><tr><th>Cat. no.</th><th>Release</th><th class="x">Classification</th><th>Status</th>${full ? '<th class="x">Release date</th>' : ''}</tr></thead><tbody>
    ${list.map(g => `<tr><td class="mono">${code(g)}</td><td class="t"><a href="#game-${g.slug}">${full ? cover(g, '54px') : ''}${g.title}</a></td><td class="x">${nar(g).classification || tbc(null)}</td><td>${stamp(g.status)}</td>${full ? '<td class="x mono">Not announced</td>' : ''}</tr>`).join('')}</tbody></table>`;
  const index = list => `<div class="index">${list.map(p => `<a class="entry rv" href="#update-${p.slug}"><span class="k">${p.kind}<br><span class="stamp tbd">Draft · date TBC</span></span><h3>${esc(p.title)}</h3><p>${esc(p.dek)}</p></a>`).join('')}</div>`;
  const faq = () => `<div class="faq"><div class="rv"><h2><span class="alt">Stupid</span><br>questions</h2><p>Frequently asked questions, answered plainly.</p></div>
    <div class="rv">${D.faq.map(([q, a], i) => `<details><summary><span class="mono">Q.${String(i + 1).padStart(2, '0')}</span>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('')}</div></div>`;
  const head = (h, p, extra = '') => `<section class="page-head"><div class="wrap"><div><h1 id="page-h"${fit(h) > 15 ? ' class="wide"' : ''}>${h}</h1>${p ? `<p>${p}</p>` : ''}</div></div>${extra}</section>`;


  /* exclusive distribution: replaces trade/partner sections (V2.1) */
  const script = () => `<div class="script"><div class="ph"><span>Where it is going</span><span>WG-02</span></div>
    <table><caption class="sr">Distribution label</caption>
      <tr><th scope="row">Platform</th><td>Stake (intended)</td></tr><tr><th scope="row">Channel</th><td>Stake Engine (intended)</td></tr>
      <tr><th scope="row">Model</th><td>Exclusive distribution (intended)</td></tr><tr><th scope="row">Substitution</th><td>Not permitted</td></tr>
      <tr><th scope="row">Status</th><td>In development. Not yet submitted or approved</td></tr></table>
    <div class="pf"><span>No generic substitute.</span>${barcode('WG-ONLY-ON-STAKE')}</div></div>`;
  const only = () => `<section class="only" aria-labelledby="only-h"><div class="wrap">
      <div class="rv say"><h2 id="only-h"><span class="ol">Exclusively.</span> <span class="ol">On Stake.</span> <span class="alt">Eventually, if approved.</span></h2>
        <p class="sub">Status: intended distribution. Not yet submitted or approved.</p>
        <p>Our games are being developed for exclusive distribution on Stake through Stake Engine, subject to platform approval. One lobby, one community, one place to find them. No aggregators, no generic substitutes.</p></div>
      <div class="rv">${script()}<div class="cta">${stakeBtn('Intended for Stake — coming soon', 'lg')}<p>Our games are not on Stake yet. Nothing has been submitted or approved.</p></div></div>
    </div><p class="wrap fine">Withdrawal Gaming is an independent studio. Our games have not yet been approved or released. Stake and Stake Engine are trademarks of their respective owners; no endorsement, approval or placement is implied or guaranteed.</p></section>`;
  function capsuleVideo() {
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches, still = reduce || capsulePlayed;
    return `<video ${still ? 'poster="assets/video/withdrawal-capsule-poster.webp" preload="metadata"' : 'autoplay preload="auto"'} muted playsinline disablepictureinpicture disableremoteplayback x-webkit-airplay="deny" aria-label="Withdrawal Gaming capsule mascot animation" src="assets/video/withdrawal-capsule.mp4"></video>`;
  }

  /* ---------------- views ---------------- */
  const V = {};
  V.home = () => {
    const f = D.games.find(g => g.slug === 'sinners'); // flagship, independent of display order
    return `
    <section class="hero" aria-labelledby="hero-h">
      <div class="wrap"><div class="body">
        <h1 id="hero-h"><span class="ln"><span>Not as</span></span> <span class="ln"><span>prescribed<span class="stop">.</span></span></span></h1>
        <div class="info"><p class="lede">An independent studio making slot games with characters, plots and a questionable sense of humour. Labelled honestly. Intended for exclusive release on Stake, subject to platform approval.</p>
          <div class="ctas"><a class="btn solid" href="#games">The collection</a><a class="btn" href="#only-on-stake">Only on Stake (intended)</a></div></div>
        <div class="stage">
          <div class="capsule">
            ${capsuleVideo()}
          </div>
          <div class="rx" aria-label="Studio label"><div class="in"><div class="top"><span>Warning</span><span>WG-02</span></div>
            <strong>Contains bad decisions</strong><div class="warn">Keep out of reach of children. 18+ only.</div></div></div>
        </div>
      </div></div>
      ${strip('We were advised against this.')}
    </section>
    ${tape(['Bad decisions, beautifully drawn', 'Six releases in the lab', 'Intended for Stake', '18+', 'Not as prescribed'])}

    <section class="wrap s-col" aria-labelledby="col-h">
      <div class="mast cq rv"><h2 id="col-h"><span class="ol">The</span> <span class="fit">collection</span></h2>${poison()}
        <div class="row"><div><p>Six original releases, each with its own world and cast. All are concepts or in development: nothing here is live or available to play.</p><p><a class="link" href="#games">Filter the full collection</a></p></div></div></div>
      <div class="collection">${D.games.map((g, i) => release(g, i < 3, g.slug === 'braindead' || g.slug === 'pig-business')).join('')}</div>
    </section>

    <section class="spot g-${f.slug}" style="--band:${f.band}" aria-labelledby="spot-h">
      <div class="wrap">
        <div><a class="art" href="#game-${f.slug}" aria-label="${f.title} release sheet">${cover(f, '(max-width: 860px) 320px, 480px')}${label(f)}</a><div class="lot" aria-hidden="true"><strong>Lot ${f.lot} · Flagship</strong><span>Grid 5×5 proposed<br>Release date <i class="redact">not known</i></span>${barcode(code(f))}</div><p class="closer">${nar(f).story.at(-1)}</p></div>
        <div class="copy rv">
          <h2 id="spot-h" class="block">${f.title}</h2>
          <p class="tl">${f.taglines.map(t => `<span>${t}</span>`).join('')}</p>
          <div class="story">${nar(f).story.map(x => `<p>${x}</p>`).join('')}</div>
          ${pil(f)}
          <div class="ctas"><a class="btn solid" href="#game-${f.slug}">Read the release sheet</a></div>
        </div>
      </div>
    </section>

    <section class="wrap s-lab" aria-labelledby="lab-h">
      <div class="side-head rv"><h2 id="lab-h"><span class="ol">In the</span> <span class="hl">lab${seal()}</span></h2><p>Where every release stands. Dates appear when they are real, not before.</p></div>
      ${ledger(D.games, false)}
    </section>

    <section class="s-form" aria-labelledby="formula-h"><div class="wrap">
      <div class="formula">
        <div class="say rv">
          <h2 id="formula-h">The formula</h2>
          <p class="statement"><span>We start</span> <span>with a <em>cast</em>,</span> <span>not a <s>coin<svg viewBox="0 0 100 40" preserveAspectRatio="none" aria-hidden="true"><path d="M2 26C22 15 41 29 58 17S86 12 98 20M6 33C35 21 66 30 95 11"/></svg></s>.</span></p>
          <div class="cols">
            <p>Most lobbies run on gold coins, gemstones and the same three ancient gods. We would rather draw a detective bloodhound and three pigs in property development.</p>
            <p>Every release starts as a premise you could pitch as a cartoon. Mechanics come next, and they have to earn their place. Nothing goes public until it is verified.</p>
            <p>We are a game studio, not a casino. We develop games intended for exclusive release on Stake, subject to platform approval; we do not accept wagers or hold player accounts.</p>
          </div>
          <p><a class="link" href="#studio">Read the full formula</a></p>
        </div>
        <div class="sheet rv">
          <div class="sh"><span>What goes in</span><span>Per game</span></div>
          <div class="trap">${scrawl('Go on.<br>Touch it.')}<div class="fig" data-trap></div></div>
          <ul class="comp">${[['Characters', 40], ['Satire', 30], ['Mechanics that earn their place', 25], ['Restraint', 5], ['Gold coins', 0]].map(([k, v]) => `<li><span>${k}</span><span class="mono">${v}%</span><span class="bar"><i style="--w:${v}%"></i></span></li>`).join('')}</ul>
          <p class="note">Percentages are a joke. The games are not.</p>
        </div>
      </div>
    </div></section>

    ${only()}

    <section class="wrap s-news" aria-labelledby="se-h">
      <div class="mast rv"><h2 id="se-h" class="reg">Side effects</h2><p>Studio announcements, development notes and the occasional confession.</p></div>
      ${index(D.posts)}
    </section>

    <section class="wrap" aria-label="Frequently asked questions">${faq()}</section>`;
  };

  let filt = { status: 'all', theme: 'all', q: '' };
  V.games = () => {
    const themes = D.games.map(g => nar(g).classification).filter(Boolean);
    return head('<span class="ol">The</span> collection', 'Six original releases, each with its own world. All are concepts or in development: nothing listed here is live or released.') + `
    <section class="wrap sec">
      <div class="filters" role="search">
        ${[['all', 'All'], ['in-development', 'In development'], ['concept', 'Concept'], ['released', 'Released']].map(([v, t]) => `<button class="chip" type="button" data-status="${v}" aria-pressed="${filt.status === v}">${t}</button>`).join('')}
        <label class="sr" for="theme">Classification</label>
        <select id="theme"><option value="all">All classifications</option>${themes.map(t => `<option ${filt.theme === t ? 'selected' : ''}>${esc(t)}</option>`).join('')}</select>
        <div class="search"><label class="sr" for="q">Search the collection</label><input id="q" type="search" placeholder="Search titles" value="${esc(filt.q)}"></div>
      </div>
      <p class="small mono" id="count" aria-live="polite"></p>
      <div class="collection" id="grid"></div>
    </section>`;
  };
  function drawGrid() {
    const q = filt.q.trim().toLowerCase();
    const list = D.games.filter(g => (filt.status === 'all' || g.status === filt.status) && (filt.theme === 'all' || nar(g).classification === filt.theme) && (!q || [g.title, nar(g).classification, nar(g).headline].filter(Boolean).join(' ').toLowerCase().includes(q)));
    $('#grid').innerHTML = list.length ? list.map(g => release(g)).join('') : `<div class="empty"><h3>${filt.status === 'released' ? 'Nothing released yet.' : 'No matches.'}</h3><p>${filt.status === 'released' ? 'Every Withdrawal Gaming release is currently a concept or in development.' : 'Try another classification or search.'}</p></div>`;
    $('#count').textContent = `${list.length} of ${D.games.length} releases`;
    reveal();
  }

  V.game = slug => {
    const i = D.games.findIndex(g => g.slug === slug); if (i < 0) return null;
    const g = D.games[i], next = D.games[(i + 1) % D.games.length];
    return `<article class="g-${g.slug}" aria-labelledby="page-h">
      <header class="rhead ht" style="--band:${g.band}">
        <span class="clip" aria-hidden="true"><span class="cat">${g.lot}</span></span>
        <div class="wrap">
          <div>
            <p class="crumb"><a href="#games">The collection</a><span aria-hidden="true">/</span><span>Batch ${nar(g).batch}</span>${nar(g).classification ? `<span aria-hidden="true">/</span><span>Classification: ${nar(g).classification}</span>` : ''}</p>
            <h1 id="page-h" class="block">${g.title}</h1>
            ${nar(g).headline ? `<p class="tl"><span>${nar(g).headline}</span></p>` : ''}
            <div class="facts">${stamp(g.status)}<span>Release date: not announced</span><span>Demo: not available yet</span></div>
          </div>
          <div class="art">${cover(g, '(max-width: 860px) 290px, 470px', true)}${label(g)}</div>
        </div>
      </header>
      <div class="wrap rbody">
        <div>${!nar(g).story.length ? `
          <h2><span class="mono">01</span>Development status</h2>
          <p>${g.title} is ${STATUS[g.status][0].toLowerCase()}. No further details have been announced.</p>` : `
          <h2><span class="mono">01</span>The story</h2>
          <div class="story lead-story">${nar(g).story.map(x => `<p>${x}</p>`).join('')}</div>
          <p class="rtl">${nar(g).taglines.map(t => `<span>${t}</span>`).join('')}</p>
          ${nar(g).support.length ? `<ul class="support" aria-label="Supporting copy">${nar(g).support.map(t => `<li>${t}</li>`).join('')}</ul>` : ''}
          ${g.characters.length ? `<h2><span class="mono">02</span>The cast</h2>
          <div class="cast">${g.characters.map(([n, d]) => `<div><b>${esc(n)}</b><span>${esc(d)}</span></div>`).join('')}${g.slug === 'sinners' ? W.sinnersCast.map(([n, d]) => `<div><b>${n}</b><span>${d}</span></div>`).join('') : ''}</div>
          ${g.slug === 'sinners' ? `<ul class="shouts" aria-label="Signature lines">${W.sinnersSignature.map(([w, l]) => `<li><span>${w}:</span> <b>${l}</b></li>`).join('')}</ul>` : ''}` : ''}
          ${nar(g).direction ? `<h2><span class="mono">${g.characters.length ? '03' : '02'}</span>${g.themeOnly ? 'Theme' : 'Creative direction'}</h2>
          <p>${nar(g).direction}</p>
          ${g.palette.length ? `<div class="swatches" aria-label="Release palette">${g.palette.map(c => `<span style="background:${c}"><em>${c}</em></span>`).join('')}</div>` : ''}` : ''}
          ${g.alt ? `<div class="alt-cover"><img src="assets/games/${art(g)}_v1_480w.webp" alt="${esc(g.title)} earlier cover concept${g.artTitle ? ` (shows the earlier working title ${g.artTitle})` : ''}" loading="lazy" decoding="async"><p>Earlier cover concept, kept on file for comparison.</p></div>` : ''}
          ${record(g)}`}
        </div>
        <aside class="side">
          <h2><span class="mono">${nar(g).direction ? (g.characters.length ? '04' : '03') : '02'}</span>The small print</h2>
          ${pil(g, true)}
          <p>${g.demo ? 'A free-play demo is available.' : 'No public demo yet.'} ${g.title} is intended for exclusive release on Stake, subject to platform approval. It is not available.</p>
          <a class="btn" href="#only-on-stake">How our games are distributed</a>
        </aside>
      </div>
      <a class="next" href="#game-${next.slug}" style="--nb:${next.band}"><div class="wrap"><div><span class="mono">Next release · ${code(next)}</span><strong>${next.title} <span class="arr">→</span></strong></div>${cover(next, '140px')}</div></a>
    </article>`;
  };

  V.studio = () => head('The <span class="alt">formula</span>', 'An independent studio for original slot games with their own worlds, characters and running jokes.', stk('tape', '<span>No adult supervision.</span>')) + `
    <section class="wrap sec two">
      <div class="prose">
        ${definition()}
        <h2>Why we exist</h2>
        <p>Most slot lobbies look the same. We think games can have premises, casts and punchlines, the way a good animated series does.</p>
        <p>So every Withdrawal Gaming release starts as an idea you could pitch as a cartoon: a fallen detective bloodhound, three pigs in property development. Mechanics come next, and they have to earn their place.</p>
        ${(o => `<h2>${o.heading}</h2>${o.paras.map(x => `<p>${x}</p>`).join('')}<p class="fact">${o.fact}</p><p class="signoff">${o.signoff}</p>${more(o.storySummary, o.story.map(x => `<p>${x}</p>`).join(''))}`)(W.origin)}
        <h2>How we work</h2>
        <ul><li><b>Characters first.</b> If the cast is not funny without the reels, the reels will not save it.</li><li><b>Readable at lobby size.</b> Every cover is designed to work as a phone thumbnail.</li><li><b>Honest labels.</b> No RTP, maximum win or release date goes public until it is verified.</li><li><b>Satire with limits.</b> The jokes are aimed at our characters and their worlds, never at players, and we never present gambling as a solution to anything.</li></ul>
        <p class="manifesto">${W.manifesto}</p>
        ${formulaPil()}
        <h2>Where we are</h2>
        <p>We are a new studio. Our six releases are concepts or in development, and are intended for exclusive release on Stake, subject to platform approval. We have no released games, awards or certifications to report, and we will not pretend otherwise.</p>
      </div>
      <div class="aside-stack"><div class="sheet in">
        <div class="sh"><span>Studio vs operator</span><span>Fact sheet</span></div>
        <div class="body">
          <p><b>We are</b> an independent game development studio.</p>
          <p><b>We are not</b> a casino. We do not accept wagers, run player accounts or offer real-money gambling on this website.</p>
          <p><b>Distribution:</b> intended exclusively via Stake Engine, for release on Stake. Not yet approved.</p>
          <p><b>Age:</b> our games are for adults only (18+, or higher where local law requires).</p>
        </div>
      </div>
      ${patientZero()}</div>
    </section>
    <section class="wrap">${faq()}</section>
    <section class="wrap sec"><div class="prose">${more('Glossary', `<dl class="gloss">${W.glossary.map(([t, d]) => `<dt>${t}</dt><dd>${d}</dd>`).join('')}</dl>`)}<p class="closing">${W.closing}</p></div></section>`;

  V['coming-soon'] = () => head('<span class="ol">In the</span> lab', 'Development status for every release. Dates appear when they are real, not before.') + `<section class="wrap sec">${ledger(D.games)}</section>`;
  V.updates = () => head('<span class="reg">Side effects</span>', 'Studio announcements, development notes and behind-the-scenes. Occasionally confessions. Drafts are marked as drafts.') + `<section class="wrap sec">${index(D.posts)}</section>`;
  V.update = slug => {
    const p = D.posts.find(x => x.slug === slug); if (!p) return null;
    return head(esc(p.title), esc(p.dek)) + `<section class="wrap sec prose"><div class="draft"><span class="stamp tbd">Draft</span><span>Publication date to be confirmed. Copy subject to owner approval.</span></div>${p.body.map(b => `<p>${esc(b)}</p>`).join('')}<p><a class="btn sm" href="#updates">All side effects</a></p></section>`;
  };

  const opts = a => a.map(o => `<option>${o}</option>`).join('');
  function form(kind) {
    return `<form class="form" novalidate data-kind="${kind}">
      <div><label for="f-name">Name <span class="req">*</span></label><input id="f-name" name="name" autocomplete="name" required><span class="err"></span></div>
      <div><label for="f-email">Work email <span class="req">*</span></label><input id="f-email" name="email" type="email" autocomplete="email" required><span class="err"></span></div>
      <div class="full"><label for="f-topic">Topic <span class="req">*</span></label><select id="f-topic" name="topic" required><option value="">Choose one</option>${opts(['General enquiry', 'Business enquiry', 'Technical enquiry', 'Media & press', 'Careers & creative collaboration'])}</select><span class="err"></span></div>
      <div class="full"><label for="f-msg">Message <span class="req">*</span></label><textarea id="f-msg" name="message" rows="5" required></textarea><span class="err"></span></div>
      <div class="full check"><input id="f-ok" name="consent" type="checkbox" required><label for="f-ok">I agree that Withdrawal Gaming may use these details to reply to this enquiry, as described in the <a href="#privacy">privacy policy</a>. <span class="req">*</span></label></div>
      <span class="err full" id="f-ok-err"></span>
      <div class="full send"><button class="btn solid" type="submit">Send enquiry</button><span class="small">Fields marked * are required.</span></div>
      <div class="notice" role="status" hidden></div>
    </form>`;
  }

  V['only-on-stake'] = () => head('Only on Stake <span class="ol">(intended)</span>', 'One studio. One intended platform. Nobody has said yes yet.') + `
    <section class="wrap sec two">
      <div class="prose">
        <h2>Our distribution, plainly</h2>
        <p>Withdrawal Gaming intends to distribute its games exclusively through Stake Engine, for release on Stake, subject to platform approval. Nothing has been submitted or approved yet. We are not seeking other casino operators, aggregators or third-party distribution.</p>
        <h2>Why one platform</h2>
        <p>We would rather build for one lobby and one community than spread our releases thin. That is why we intend to release exclusively on Stake, via Stake Engine, subject to platform approval.</p>
        <h2>Current status</h2>
        <p>Every Withdrawal Gaming release is a concept or in development. No game has been submitted, approved or released on Stake yet, and no promotion or placement is guaranteed. When a release goes live, its release sheet will say so.</p>
        <p class="small">Stake and Stake Engine are trademarks of their respective owners. No endorsement is implied.</p>
      </div>
      <div>${script()}<div class="cta">${stakeBtn('Intended for Stake — coming soon', 'lg')}<p class="small">Opens stake.com in a new tab. Our games are not available there yet.</p></div>
        <p>Other business, media or technical questions? <a class="link" href="#contact">Contact the studio</a>.</p></div>
    </section>`;

  V.contact = () => {
    const e = v => v ? `<a class="link" href="mailto:${esc(v)}">${esc(v)}</a>` : '<span class="tbc">Address to be confirmed</span>';
    return head('Say <span class="ol">hello</span>', 'Pick the right desk.') + `
    <section class="wrap sec">
      <div class="desks">
        <div><h3>General</h3><p>Questions about the studio.</p>${e(C.contactEmail)}</div>
        <div><h3>Business</h3><p>Legitimate business enquiries. We are not seeking distribution partners.</p><span class="tbc">Address to be confirmed</span></div>
        <div><h3>Media &amp; press</h3><p>Interviews, assets, press kit.</p>${e(C.pressEmail)}</div>
        <div><h3>Technical</h3><p>Integration and build questions.</p><span class="tbc">Address to be confirmed</span></div>
        <div><h3>Careers &amp; collaborations</h3><p>Illustrators, animators, developers.</p><span class="tbc">Address to be confirmed</span></div>
        <div><h3>Complaints</h3><p>How we handle complaints about this website is set out in the <a class="link" href="#terms">terms of use</a>.</p><span></span></div>
      </div>
      <div class="two"><div><h2 class="h">Send a message</h2><p class="small">We do not hold player accounts. Questions about a game on a casino platform should go to that platform.</p></div>${form('contact')}</div>
    </section>`;
  };

  for (const [k, p] of Object.entries(window.WG_LEGAL)) V[k] = () => head(p.title, p.lede) + `<section class="wrap sec"><div class="prose">
      <div class="draft"><span class="stamp tbd">Draft</span><span>${p.draft || 'Company jurisdiction, legal structure and licensing status are not yet confirmed. Text marked as to be confirmed must be completed and reviewed by qualified counsel before publication.'}</span></div>
      ${p.body}</div>
      <nav class="legal-nav" aria-label="Legal documents">${Object.entries(window.WG_LEGAL).map(([kk, pp]) => `<a href="#${kk}" ${kk === k ? 'aria-current="page"' : ''}>${pp.short}</a>`).join('')}</nav></section>`;

  V.notfound = () => head('Discontinued', 'This page has been withdrawn, or never existed.') + `<section class="wrap sec"><a class="btn solid" href="#home">Back to the homepage</a></section>`;

  /* ---------------- motion: reveal on scroll ---------------- */
  let io;
  function reveal() {
    const els = $$('.rv:not(.in), .hero:not(.in), .sheet:not(.in)');
    if (!('IntersectionObserver' in window) || matchMedia('(prefers-reduced-motion: reduce)').matches) { els.forEach(e => e.classList.add('in')); return; }
    io ??= new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px', threshold: .08 });
    els.forEach(e => io.observe(e));
  }

  /* ---------------- router ---------------- */
  const TITLES = { home: 'Withdrawal Gaming · Not as prescribed.', games: 'The collection', studio: 'The formula', 'coming-soon': 'In the lab', updates: 'Side effects', 'only-on-stake': 'Only on Stake (intended)', contact: 'Contact' };
  const NAV = { games: 'games', game: 'games', studio: 'studio', 'coming-soon': 'coming-soon', updates: 'updates', update: 'updates', contact: 'contact' };
  function route() {
    const h = decodeURIComponent(location.hash.slice(1));
    if (h === 'game-dirty-laundry' || h === 'game-washed-up') { location.replace('#game-down-bros'); return; } // old WG-005 links -> DOWN BROS
    if (h === 'game-doom-scroll') { location.replace('#game-braindead'); return; } // DOOM SCROLL -> BRAINDEAD
    if (h === 'game-cult-classic') { location.replace('#game-false-profits'); return; } // CULT CLASSIC -> FALSE PROFITS
    if (h === 'game-mid-life-crisis') { location.replace('#game-pig-business'); return; } // MID-LIFE CRISIS -> PIG BUSINESS
    let key = h === 'partners' ? 'only-on-stake' : (h || 'home'), arg = null;
    if (h.startsWith('game-')) { key = 'game'; arg = h.slice(5); } else if (h.startsWith('update-')) { key = 'update'; arg = h.slice(7); }
    let html = V[key] ? V[key](arg) : null;
    if (html == null) { key = 'notfound'; html = V.notfound(); }
    const main = $('#main');
    main.innerHTML = html; document.body.dataset.page = key; fitHeads(); cut();
    const g = key === 'game' && D.games.find(x => x.slug === arg), p = key === 'update' && D.posts.find(x => x.slug === arg);
    document.title = g ? `${g.title} · ${code(g)} · Withdrawal Gaming` : p ? `${p.title} · Withdrawal Gaming` : window.WG_LEGAL[key] ? `${window.WG_LEGAL[key].title.replace(/\.$/, '')} · Withdrawal Gaming` : key === 'home' ? TITLES.home : `${TITLES[key] || 'Not found'} · Withdrawal Gaming`;
    $('meta[name=description]').setAttribute('content', g && g.metaDescription ? g.description : g ? `${g.title} (${code(g)}): ${nar(g).headline ? nar(g).headline + ' ' : ''}${g.status === 'in-development' ? 'An' : 'A'} ${STATUS[g.status][0].toLowerCase()} slot release from Withdrawal Gaming.` : 'Withdrawal Gaming is an independent studio making character-led, satirical slot games, intended for exclusive release on Stake via Stake Engine.');
    $$('nav.main a').forEach(a => a.removeAttribute('aria-current'));
    const nk = NAV[key]; if (nk) $(`nav.main a[href="#${nk}"]`)?.setAttribute('aria-current', 'page');
    menu(false); trap();
    window.scrollTo(0, 0);
    if (key !== 'home') { const t = $('#page-h'); if (t) { t.setAttribute('tabindex', '-1'); t.focus({ preventScroll: true }); } }
    if (key === 'home') capsule();
    if (key === 'games') { bindFilters(); drawGrid(); }
    $$('form.form').forEach(bindForm);
    reveal();
  }

  /* mobile menu: full screen, locks the page behind it, closes on Escape or navigation */
  function menu(open) { $('nav.main').classList.toggle('open', open); $('.menu-toggle').setAttribute('aria-expanded', open); $('.menu-toggle .sr').textContent = open ? 'Close menu' : 'Menu'; document.documentElement.classList.toggle('menu-open', open); }
  /* oversized heads: measured in the live fonts, so mixed faces and italic overhang fit their column at any width.
     Section and page heads use the whole line; game titles use their longest word */
  function fitHeads() {
    const run = (sel, width) => { const hs = $$(sel); hs.forEach(h => { h.style.fontSize = '100px'; h.style.width = width; }); const w = hs.map(h => h.getBoundingClientRect().width / 100); hs.forEach((h, i) => { h.style.fontSize = h.style.width = ''; h.style.setProperty('--k', w[i].toFixed(3)); }); };
    run('.fit, .page-head h1:not(.wide)', 'max-content'); run('.rhead h1', 'min-content');
  }
  if (document.fonts) Promise.all([document.fonts.load("italic 900 100px 'Barlow Condensed'"), document.fonts.load("100px 'Bowlby One SC'")]).then(fitHeads);
  /* page cut: a torn sheet pulled off the new page. The page is already there; nothing waits for it */
  let cuts = -1;
  function cut() {
    if (++cuts === 0) return;
    const w = $('.wipe'); w.style.setProperty('--cut', ['var(--ink)', 'var(--acid)', 'var(--lilac)'][cuts % 3]);
    w.classList.remove('go'); w.offsetWidth; w.classList.add('go'); w.onanimationend = () => w.classList.remove('go');
  }
  /* the mousetrap (js/trap.js): fetched only when it is about to be seen */
  let figure = null;
  function trap() {
    figure?.destroy(); figure = null;
    const el = $('[data-trap]'); if (!el) return;
    const go = () => { if (el.isConnected && !figure && window.WG_TRAP) figure = window.WG_TRAP(el); };
    const load = () => { if (window.WG_TRAP) return go(); const s = document.createElement('script'); s.src = 'js/trap.js?v=5.2'; s.onload = go; document.head.append(s); };
    if (!('IntersectionObserver' in window)) return load();
    const o = new IntersectionObserver(e => { if (e[0].isIntersecting) { o.disconnect(); load(); } }, { rootMargin: '400px' }); o.observe(el);
  }

  function capsule() {
    const v = $('.capsule video'); if (!v) return;
    v.muted = true; v.defaultMuted = true; v.controls = false;
    const toEnd = () => { const go = () => { try { v.currentTime = Math.max(0, v.duration - 0.05); } catch { } }; v.readyState >= 1 ? go() : v.addEventListener('loadedmetadata', go, { once: true }); };
    if (matchMedia('(prefers-reduced-motion: reduce)').matches || capsulePlayed) { v.pause(); toEnd(); return; }
    capsulePlayed = true; // internal navigation back to home shows the final frame instead of replaying
    v.addEventListener('ended', () => v.pause());
    const pr = v.play(); // explicit call for Safari/iOS, which can ignore autoplay on injected video
    if (pr) pr.catch(() => { v.poster = 'assets/video/withdrawal-capsule-poster.webp'; toEnd(); });
  }

  function bindFilters() {
    $$('[data-status]').forEach(b => b.addEventListener('click', () => { filt.status = b.dataset.status; $$('[data-status]').forEach(x => x.setAttribute('aria-pressed', x === b)); drawGrid(); }));
    $('#theme').addEventListener('change', e => { filt.theme = e.target.value; drawGrid(); });
    $('#q').addEventListener('input', e => { filt.q = e.target.value; drawGrid(); });
  }

  function bindForm(f) {
    f.addEventListener('submit', async e => {
      e.preventDefault();
      let ok = true;
      $$('[required]', f).forEach(el => {
        const bad = el.type === 'checkbox' ? !el.checked : el.type === 'email' ? !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(el.value.trim()) : !el.value.trim();
        el.setAttribute('aria-invalid', bad);
        const err = el.type === 'checkbox' ? $('#f-ok-err', f) : el.parentNode.querySelector('.err');
        if (err) err.textContent = bad ? (el.type === 'email' && el.value ? 'Enter a valid email address.' : el.type === 'checkbox' ? 'Please confirm to continue.' : 'This field is required.') : '';
        if (bad && ok) { el.focus(); ok = false; }
      });
      if (!ok) return;
      const data = Object.fromEntries(new FormData(f)), n = $('.notice', f);
      if (C.formEndpoint) {
        try { const r = await fetch(C.formEndpoint, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ kind: f.dataset.kind, ...data }) }); if (!r.ok) throw 0; n.textContent = 'Thanks. Your enquiry has been sent.'; }
        catch { n.textContent = 'Sorry, the enquiry could not be sent. Please try again later.'; }
        n.hidden = false; return;
      }
      const text = Object.entries(data).filter(([k]) => k !== 'consent').map(([k, v]) => `${k}: ${v}`).join('\n');
      n.innerHTML = `<strong>Not sent.</strong> This demo is not connected to an enquiry inbox yet, so nothing has been transmitted. You can copy your message and send it once a contact address is published. <button class="btn sm plain" type="button" style="margin-top:10px">Copy enquiry text</button>`;
      n.hidden = false;
      $('button', n).addEventListener('click', ev => { navigator.clipboard?.writeText(text).then(() => ev.target.textContent = 'Copied', () => ev.target.textContent = 'Copy not available'); });
    });
  }

  /* ---------------- chrome ---------------- */
  $('.menu-toggle').addEventListener('click', () => menu(!$('nav.main').classList.contains('open')));
  addEventListener('keydown', e => { if (e.key === 'Escape' && $('nav.main').classList.contains('open')) { menu(false); $('.menu-toggle').focus(); } });
  matchMedia('(min-width: 1181px)').addEventListener('change', () => menu(false));
  { const t = () => document.title; let was; document.addEventListener('visibilitychange', () => { if (document.hidden) { was = t(); document.title = 'Fine. Leave.'; } else if (was) document.title = was; }); }
  if (local.get('wg-18')) $('.strip .age-note')?.remove();
  $('.strip button')?.addEventListener('click', () => { local.set('wg-18', '1'); $('.strip .age-note').remove(); });
  const live = C.social.filter(s => s.url);
  $('#social').innerHTML = live.length ? live.map(s => `<li><a href="${esc(s.url)}">${s.name}</a></li>`).join('') : `<li>${C.social.map(s => s.name).join(', ')}</li><li style="opacity:.7">Handles coming soon</li>`;
  const co = ['legalName', 'regNumber', 'address', 'jurisdiction'].map(k => C.company[k]).filter(Boolean);
  $('#co').textContent = co.length ? co.join(', ') : 'registered name, number, address and jurisdiction to be confirmed.';
  $('#yr').textContent = new Date().getFullYear();
  { const a = $('#play-stake'); a.href = STAKE; a.setAttribute('aria-label', 'Intended for Stake — coming soon (opens stake.com in a new tab; Withdrawal Gaming releases are not available yet and have not been submitted or approved)'); }
  $('footer .big').insertAdjacentHTML('beforeend', stk('tape', '<span>HR has been notified.</span>'));
  $('#foot-bc').innerHTML = barcode('WITHDRAWAL-GAMING');
  addEventListener('hashchange', route);
  route();
}
