(() => {
  'use strict';

  // Each stroke has its own starting point so a pupil can lift their finger
  // between stems, crossbars, dots and accents.
  const glyphs = {
    a:['M70 48 C64 39 48 37 36 45 C17 57 21 83 38 85 C53 87 67 76 70 60','M70 42 L70 85'],
    b:['M30 16 L30 85','M31 59 C37 43 51 36 62 42 C77 49 78 69 65 80 C53 90 38 87 30 80'],
    c:['M70 48 C57 32 31 39 26 59 C20 81 48 96 68 77'],
    d:['M70 48 C60 37 45 36 33 47 C19 59 21 79 35 85 C50 91 65 76 70 62','M70 16 L70 85'],
    e:['M26 62 L73 62 C73 46 59 37 47 40 C30 42 23 56 26 70 C30 87 52 93 70 77'],
    f:['M65 21 C51 7 39 22 39 38 L39 85','M25 45 L62 45'],
    g:['M70 47 C52 29 23 46 26 67 C29 91 58 91 70 63','M70 42 L70 86 C70 105 49 110 32 98'],
    h:['M30 16 L30 85','M30 62 C38 39 66 30 69 54 L69 85'],
    i:['M48 43 L48 85','M48 27 l0.3 1'],
    j:['M54 43 L54 87 C54 102 44 109 31 100','M54 27 l0.3 1'],
    k:['M30 16 L30 85','M68 42 L31 67','M44 58 L70 85'],
    l:['M48 16 L48 85'],
    m:['M17 42 L17 85','M17 60 C24 37 46 33 48 55 L48 85','M48 59 C55 37 77 33 80 55 L80 85'],
    n:['M29 42 L29 85','M29 61 C37 39 65 31 70 53 L70 85'],
    o:['M50 40 C34 40 24 52 25 65 C26 78 36 86 50 86 C65 86 75 75 75 62 C75 50 65 40 50 40'],
    p:['M30 42 L30 106','M30 56 C40 36 62 36 71 50 C83 73 55 99 30 79'],
    q:['M70 48 C54 31 24 43 25 66 C25 89 57 96 70 60','M70 42 L70 106'],
    r:['M34 42 L34 85','M34 64 C41 44 53 35 66 42'],
    s:['M67 48 C48 30 23 46 32 58 C38 66 65 61 67 75 C68 89 41 91 29 79'],
    t:['M45 23 L45 72 C45 86 53 90 65 80','M27 44 L65 44'],
    u:['M29 42 L29 68 C29 93 58 90 69 62','M69 42 L69 85'],
    v:['M23 42 L49 85 L75 42'],
    w:['M12 42 L31 85 L49 45 L68 85 L86 42'],
    x:['M26 42 L73 85','M73 42 L26 85'],
    y:['M24 42 L50 83','M76 42 L39 106'],
    z:['M27 42 L71 42 L26 85 L74 85'],
    A:['M17 85 L49 17 L81 85','M30 58 L68 58'],
    B:['M26 85 L26 17','M26 17 L49 17 C78 17 79 48 50 49 L26 49','M26 49 L50 49 C83 48 82 85 52 85 L26 85'],
    C:['M77 29 C52 2 17 22 18 53 C19 84 52 100 77 73'],
    D:['M25 85 L25 17','M25 17 L42 17 C86 17 88 84 43 85 L25 85'],
    E:['M74 17 L27 17 L27 85 L74 85','M27 50 L66 50'],
    F:['M74 17 L27 17 L27 85','M27 50 L65 50'],
    G:['M76 28 C50 1 16 26 18 55 C20 88 56 98 77 73 L77 55 L55 55'],
    H:['M24 17 L24 85','M74 17 L74 85','M24 51 L74 51'],
    I:['M28 17 L70 17','M49 17 L49 85','M28 85 L70 85'],
    J:['M70 17 L70 65 C70 92 34 95 24 72'],
    K:['M25 17 L25 85','M75 17 L25 62','M44 45 L77 85'],
    L:['M27 17 L27 85 L75 85'],
    M:['M16 85 L16 17 L49 61 L82 17 L82 85'],
    N:['M23 85 L23 17 L75 85 L75 17'],
    O:['M49 16 C8 16 8 86 49 86 C90 86 90 16 49 16'],
    P:['M26 85 L26 17','M26 17 L52 17 C83 17 82 54 52 54 L26 54'],
    Q:['M49 16 C8 16 8 86 49 86 C90 86 90 16 49 16','M55 66 L78 90'],
    R:['M26 85 L26 17','M26 17 L53 17 C83 17 82 53 53 53 L26 53','M49 53 L78 85'],
    S:['M75 28 C54 2 16 20 26 41 C36 58 71 45 75 68 C79 92 38 94 22 74'],
    T:['M16 17 L82 17','M49 17 L49 85'],
    U:['M23 17 L23 58 C23 95 75 95 75 58 L75 17'],
    V:['M17 17 L49 85 L81 17'],
    W:['M8 17 L27 85 L49 39 L71 85 L90 17'],
    X:['M20 17 L78 85','M78 17 L20 85'],
    Y:['M17 17 L49 53 L81 17','M49 53 L49 85'],
    Z:['M20 17 L77 17 L20 85 L79 85'],
    0:['M49 17 C16 17 16 85 49 85 C82 85 82 17 49 17'],
    1:['M31 35 L51 17 L51 85','M33 85 L69 85'],
    2:['M23 35 C28 8 71 10 71 35 C71 51 37 71 24 85 L75 85'],
    3:['M26 27 C44 8 75 16 69 36 C66 46 55 50 44 50 C77 45 82 78 60 85 C46 90 32 84 24 75'],
    4:['M62 85 L62 17 L19 63 L78 63'],
    5:['M73 17 L32 17 L28 50 C51 36 79 48 71 72 C63 93 35 88 23 77'],
    6:['M67 19 C40 24 24 42 24 65 C24 92 70 96 73 66 C75 39 41 36 25 58'],
    7:['M22 17 L77 17 L39 85'],
    8:['M50 50 C16 35 32 13 51 16 C80 17 75 42 50 50 C17 62 21 86 49 86 C79 85 81 60 50 50'],
    9:['M73 43 C74 10 28 5 24 35 C20 63 59 69 73 43 C70 63 55 80 36 87'],
    'ə':['M26 72 C35 91 63 92 71 72 C83 45 54 30 33 47','M71 65 L26 65 C24 68 25 73 27 75'],
    'ɛ':['M68 47 C49 31 21 47 31 59 C35 64 44 65 54 64 C36 64 26 69 28 78 C31 92 56 89 69 79'],
    'ɔ':['M28 47 C46 30 73 43 74 63 C75 83 46 96 28 78'],
    'ŋ':['M30 42 L30 85','M30 61 C37 39 66 31 70 54 L70 87 C70 102 63 107 52 104']
  };

  const languages = [
    {key:'se',name:'Bahasa Semai',short:'Semai'},
    {key:'ms',name:'Bahasa Melayu',short:'Melayu'},
    {key:'en',name:'Bahasa Inggeris',short:'Inggeris'}
  ];
  const escape = value => String(value ?? '').replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
  const splitWord = value => Array.from(String(value).normalize('NFC'));
  const isLetter = char => /[\p{L}\p{N}]/u.test(char);
  const shuffle = items => {
    const arr = [...items];
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i],arr[j]] = [arr[j],arr[i]];
    }
    return arr;
  };
  const ns = 'http://www.w3.org/2000/svg';
  function glyphPaths(letter) {
    const [base,...accents] = Array.from(letter.normalize('NFD'));
    if (!glyphs[base]) return null;
    const result = [...glyphs[base]];
    if (accents.length && (base === 'i' || base === 'j')) result.pop();
    const high = /[A-Z]/.test(base);
    const y = high ? 7 : 28;
    const accentStrokes = {
      '\u0301':[`M43 ${y} l12 -9`],
      '\u0300':[`M55 ${y} l-12 -9`],
      '\u0302':[`M36 ${y} l13 -9 l13 9`],
      '\u030c':[`M36 ${y-9} l13 9 l13 -9`],
      '\u0303':[`M35 ${y} q6 -10 14 -4 t14 -4`],
      '\u0308':[`M39 ${y-3} l0.3 1`,`M60 ${y-3} l0.3 1`],
      '\u0304':[`M36 ${y-3} h26`],
      '\u0327':['M49 87 q14 12 -5 17']
    };
    for (const accent of accents) {
      if (!accentStrokes[accent]) return null;
      result.push(...accentStrokes[accent]);
    }
    return result;
  }

  const selectors = new WeakMap();

  function mount(root, api) {
    if (root.dataset.traceReady) return;
    root.dataset.traceReady = 'true';
    const deck = shuffle(api.cards.filter(card => languages.every(lang =>
      card[lang.key] && splitWord(card[lang.key]).some(isLetter))));
    if (!deck.length) {
      root.innerHTML = '<p>Tiada kad untuk aktiviti ini.</p>';
      return;
    }
    const progressByCard = new Map();
    let cardIndex = 0, langIndex = 0, mode = 'trace';
    let drawing = null;
    let strokeSamples = [], strokeIndex = 0, gate = 0, activePointer = null, previousPoint = null;
    let roundComplete = false;
    const getCard = () => deck[cardIndex];
    const getLanguage = () => languages[langIndex];
    const getProgress = () => {
      if (!progressByCard.has(cardIndex)) progressByCard.set(cardIndex, {se:0,ms:0,en:0});
      return progressByCard.get(cardIndex);
    };
    const wordOf = lang => String(getCard()[lang.key]);
    const lettersOf = lang => splitWord(wordOf(lang)).filter(isLetter);
    const indexOfLetter = () => getProgress()[getLanguage().key];
    const letter = () => lettersOf(getLanguage())[indexOfLetter()];
    const complete = lang => getProgress()[lang.key] >= lettersOf(lang).length;
    const allDone = () => languages.every(complete);
    const el = selector => root.querySelector(selector);

    root.innerHTML = `<div class="tr-activity">
      <header class="tr-hero">
        <div class="tr-hero-copy"><span class="tr-overline">AKTIVITI MENULIS</span>
        <h1>Surih di kebun durian</h1>
        <p>Lihat kad gambar. Kemudian, surih perkataannya di atas tanah dalam tiga bahasa.</p></div>
        <div class="tr-hero-art"><img src="./art/trace.webp" alt="Watak Semai sedang menyurih di atas tanah di kebun durian."></div>
      </header>
      <div class="tr-work">
        <aside class="tr-cardbox"><div class="tr-cardtop"><h2>Kad gambar</h2><button type="button" class="tr-switch" data-action="card">Tukar kad</button></div>
          <button type="button" class="tr-picture" data-action="enlarge" data-music="picture" aria-haspopup="dialog"></button>
          <p class="tr-cardword"></p>
          <nav class="tr-langs" aria-label="Bahasa untuk menyurih"></nav>
        </aside>
        <section class="tr-panel" aria-label="Latihan menyurih">
          <div class="tr-panelhead"><div><p class="tr-kicker"></p><h2>Jejak huruf</h2></div><button class="tr-mode" data-action="mode" type="button"></button></div>
          <div class="tr-learning"></div>
          <div class="tr-foot"></div>
          <p class="tr-status" role="status" aria-live="polite" aria-atomic="true"></p>
        </section>
      </div></div>`;
    function setStatus(text) {
      const node = el('.tr-status');
      if (node.textContent !== text) node.textContent = text;
    }
    function updateCard() {
      const card = getCard();
      const picture = el('.tr-picture');
      picture.innerHTML = api.cardImage(card, 'tr-specimen') +
        '<span class="sq-enlarge-label">' + api.icon('expand') + ' Besarkan gambar</span>';
      picture.setAttribute('aria-label', 'Besarkan gambar ' + card.ms + ' dan mainkan melodi');
      el('.tr-cardword').textContent = card.ms;
    }
    function updateLanguages() {
      el('.tr-langs').innerHTML = languages.map((lang,i) => {
        const done = complete(lang);
        return `<button type="button" class="tr-lang" data-lang="${i}" aria-pressed="${i === langIndex}">
          <span class="tr-langdot ${done?'tr-done':''}" aria-hidden="true">${done?'✓':''}</span>
          <span>${lang.name}</span><small>${getProgress()[lang.key]} / ${lettersOf(lang).length}</small>
        </button>`;
      }).join('');
    }
    function showWord() {
      let position = 0;
      return splitWord(wordOf(getLanguage())).map((c) => {
        if (!isLetter(c)) return `<span class="tr-punc">${escape(c)}</span>`;
        const i = position++;
        const cls = i < indexOfLetter() ? 'passed' : i === indexOfLetter() ? 'current' : '';
        return `<span class="${cls}">${escape(c)}</span>`;
      }).join('');
    }
    function render() {
      drawing = null;
      activePointer = null;
      previousPoint = null;
      strokeSamples = [];
      strokeIndex = gate = 0;
      const lang = getLanguage();
      const finished = complete(lang);
      const canDraw = !finished && Boolean(glyphPaths(letter()));
      roundComplete = false;
      el('.tr-panel').classList.remove('tr-complete');
      updateLanguages();
      el('.tr-kicker').textContent = lang.name;
      el('.tr-mode').hidden = finished || !canDraw;
      el('.tr-mode').textContent = mode === 'trace' ? 'Mod pilih huruf' : 'Mod surih';
      el('.tr-foot').innerHTML = '';
      setStatus('');
      if (finished) {
        const won = allDone();
        el('.tr-learning').innerHTML = `<div class="tr-celebrate"><span class="tr-stamp" aria-hidden="true">✓</span><h3>${won?'Tiga bahasa selesai!':'Perkataan selesai!'}</h3>
          <p>${escape(won?'Kamu telah melengkapkan semua perkataan pada kad ini.':wordOf(lang))}</p></div>`;
        el('.tr-foot').innerHTML = `<button type="button" class="tr-primary" data-action="${won?'card':'language'}">${won?'Kad seterusnya':'Cuba bahasa berikutnya'}</button>
          <button type="button" class="tr-clear" data-action="repeat">Ulang perkataan</button>`;
        return;
      }
      const count = lettersOf(lang).length;
      const meta = `<div class="tr-wordhead"><div class="tr-word" aria-label="${escape(wordOf(lang))}">${showWord()}</div><span>Huruf ${indexOfLetter()+1} / ${count}</span></div>`;
      if (mode === 'select' || !canDraw) {
        const correct = letter();
        const alphabet = Array.from(correct === correct.toUpperCase()?'ABDEGHKMNPRSTUY':'abdeghkmnprstuy');
        const picks = shuffle([correct,...shuffle(alphabet.filter(x=>x!==correct)).slice(0,2)]);
        el('.tr-learning').innerHTML = `${meta}<div class="tr-choices"><p>Pilih huruf yang diserlahkan.</p><div>${picks.map(item=>`<button type="button" data-letter="${escape(item)}">${escape(item)}</button>`).join('')}</div></div>`;
        el('.tr-foot').innerHTML = '<button type="button" class="tr-primary" data-action="next" disabled>Seterusnya</button>';
        return;
      }
      el('.tr-learning').innerHTML = `${meta}<div class="tr-earth"><svg class="tr-board" viewBox="0 0 180 122" preserveAspectRatio="xMidYMid meet" role="img" aria-label="Papan surih huruf ${escape(letter())}">
          <g class="tr-grid" aria-hidden="true"><path d="M-400 24H600 M-400 49H600 M-400 92H600 M-400 113H600"/></g>
          <g class="tr-glyph" transform="translate(41 7)"><g class="tr-guides"></g><g class="tr-filled"></g>
          <circle class="tr-point-halo" r="6.5"/><circle class="tr-point" r="3.3"/></g>
        </svg><span class="tr-stamp" aria-hidden="true">✓</span></div>`;
      el('.tr-foot').innerHTML = `<button class="tr-clear" type="button" data-action="clear">Padam surihan</button><button type="button" class="tr-primary" data-action="next" disabled>Seterusnya</button>`;
      drawing = el('.tr-board');
      glyphPaths(letter()).forEach(d => {
        const guide = svgPath(d, 'tr-ribbon', '.tr-guides');
        svgPath(d, 'tr-centre', '.tr-guides');
        const finishedPath = svgPath(d, 'tr-finished', '.tr-filled');
        const length = guide.getTotalLength();
        const n = Math.max(1,Math.ceil(length/3));
        const samples = Array.from({length:n+1},(_,i) => guide.getPointAtLength(i*length/n));
        finishedPath.style.strokeDasharray = ''+length+' '+(length+1);
        finishedPath.style.strokeDashoffset = length;
        finishedPath.style.visibility = 'hidden';
        strokeSamples.push({points:samples,length,path:finishedPath});
      });
      placeMarker();
      setStatus('Mula pada titik hijau dan ikut garisan putus-putus.');
      drawing.addEventListener('pointerdown', start);
      drawing.addEventListener('pointermove', move);
      drawing.addEventListener('pointerup', stop);
      drawing.addEventListener('pointercancel', stop);
      drawing.addEventListener('lostpointercapture', stop);
    }
    function svgPath(d, className, group) {
      const p = document.createElementNS(ns,'path');
      p.setAttribute('d',d);
      p.setAttribute('class',className);
      el(group).appendChild(p);
      return p;
    }
    function placeMarker() {
      const stroke = strokeSamples[strokeIndex];
      const point = stroke?.points[Math.min(gate,stroke.points.length-1)];
      for (const node of root.querySelectorAll('.tr-point-halo, .tr-point')) {
        node.style.visibility = point?'visible':'hidden';
        if (point) {
          node.setAttribute('cx',point.x);
          node.setAttribute('cy',point.y);
        }
      }
    }
    function convert(e) {
      const m = el('.tr-glyph')?.getScreenCTM();
      if (!m) return null;
      return new DOMPoint(e.clientX,e.clientY).matrixTransform(m.inverse());
    }
    function accept(point) {
      if (roundComplete || !strokeSamples[strokeIndex]) return;
      const stroke = strokeSamples[strokeIndex];
      const startGate = gate;
      // Ordered gates ensure touching isolated spots or drawing a straight
      // line across a curved letter cannot finish its stroke.
      while (gate < stroke.points.length && Math.hypot(stroke.points[gate].x-point.x,stroke.points[gate].y-point.y) <= 6.4) gate++;
      if (gate === startGate) return;
      stroke.path.style.visibility = 'visible';
      const fraction = (gate-1)/(stroke.points.length-1);
      stroke.path.style.strokeDashoffset = stroke.length*(1-fraction);
      if (gate >= stroke.points.length) {
        strokeIndex++;
        gate = 0;
        if (strokeIndex === strokeSamples.length) markComplete();
        else setStatus('Bagus! Sambung pada titik hijau yang baharu.');
      }
      placeMarker();
    }
    function start(e) {
      if (roundComplete || activePointer !== null || e.button !== 0) return;
      const p = convert(e);
      if (!p) return;
      e.preventDefault();
      activePointer = e.pointerId;
      drawing.setPointerCapture(e.pointerId);
      previousPoint = p;
      accept(p);
    }
    function move(e) {
      if (activePointer !== e.pointerId || roundComplete) return;
      const p = convert(e);
      if (!p || !previousPoint) return;
      const start = previousPoint;
      const steps = Math.max(1,Math.ceil(Math.hypot(p.x-start.x,p.y-start.y)/2.5));
      for (let i=1;i<=steps;i++) accept({x:start.x+(p.x-start.x)*i/steps,y:start.y+(p.y-start.y)*i/steps});
      previousPoint = p;
    }
    function stop(e) {
      if (activePointer !== e.pointerId) return;
      if (e.type === 'pointerup') move(e);
      activePointer = null;
      previousPoint = null;
      if (!roundComplete && !(strokeIndex > 0 && gate === 0)) setStatus('Sambung surihan dari titik hijau.');
    }
    function markComplete() {
      const next = el('[data-action="next"]');
      const lastLetter = indexOfLetter() + 1 >= lettersOf(getLanguage()).length;
      roundComplete = true;
      el('.tr-panel').classList.add('tr-complete');
      next.disabled = false;
      next.textContent = lastLetter ? 'Lengkapkan perkataan' : 'Huruf seterusnya';
      setStatus('Bagus! Huruf '+letter()+' selesai.');
      // Credit this letter before the pupil can switch languages or cards.
      getProgress()[getLanguage().key]++;
      updateLanguages();
      window.SemaiMusic?.play('letter');
    }
    root.addEventListener('click', e => {
      const btn = e.target.closest('button');
      if (!btn || !root.contains(btn)) return;
      if (btn.dataset.lang !== undefined) {
        const i = Number(btn.dataset.lang);
        if (i === langIndex) return;
        langIndex = i;
        render();
        el(`[data-lang="${i}"]`).focus();
        return;
      }
      if (btn.dataset.letter !== undefined) {
        if (roundComplete) return;
        if (btn.dataset.letter === letter()) {
          btn.classList.add('right');
          markComplete();
        } else {
          btn.disabled = true;
          setStatus('Cuba lagi. Cari huruf '+letter()+'.');
        }
        return;
      }
      switch(btn.dataset.action) {
        case 'enlarge': api.enlargePicture(btn, getCard(), 'Gambar aktiviti'); return;
        case 'next':
          if (!roundComplete) return;
          render();
          if (complete(getLanguage())) el('.tr-foot .tr-primary')?.focus();
          else if (mode === 'select') el('[data-letter]')?.focus();
          return;
        case 'clear':
          if (roundComplete) getProgress()[getLanguage().key]--;
          render();
          return;
        case 'repeat': getProgress()[getLanguage().key]=0; render(); return;
        case 'mode': mode=mode==='trace'?'select':'trace'; render(); return;
        case 'card': selectCard(deck[(cardIndex + 1) % deck.length].id); return;
        case 'language':
          for (let n=1;n<=languages.length;n++) {
            const i=(langIndex+n)%languages.length;
            if (!complete(languages[i])) { langIndex=i; break; }
          }
          render();
          return;
      }
    });
    function selectCard(id) {
      const index = deck.findIndex(card => card.id === id);
      cardIndex = Math.max(0, index);
      langIndex = 0;
      updateCard();
      render();
    }
    selectors.set(root, selectCard);
    selectCard(api.focusCardId);
  }
  window.SemiTrace = {mount, focusCard: (root, id) => selectors.get(root)?.(id)};
})();
