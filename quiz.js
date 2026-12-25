(() => {
  'use strict';

  const languageNames = { se: 'Bahasa Semai', ms: 'Bahasa Melayu', en: 'Bahasa Inggeris' };
  const languageKeys = Object.keys(languageNames);
  const roundLength = 5;
  const attached = new WeakMap();

  const escape = value => String(value).replace(/[&<>"']/g, char => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[char]));
  const normalized = word => String(word || '').normalize('NFC').trim().replace(/\s+/g, ' ').toLocaleLowerCase();
  const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function shuffled(items) {
    const copy = [...items];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }

  function uniqueWords(cards, lang) {
    const seen = new Set();
    return cards.filter(card => {
      const word = normalized(card[lang]);
      if (!word || seen.has(word)) return false;
      seen.add(word);
      return true;
    });
  }

  function makeRound(cards, lang, focusCardId) {
    const deck = shuffled(cards.filter(card => card && card.quizEligible !== false && card[lang]));
    const first = deck.findIndex(card => card.id === focusCardId);
    if (first > 0) deck.unshift(deck.splice(first, 1)[0]);
    const eligible = uniqueWords(deck, lang);
    const questions = [];
    for (const target of eligible) {
      const others = eligible.filter(other => other !== target && !languageKeys.some(key =>
        normalized(target[key]) && normalized(other[key]) === normalized(target[key])
      ));
      // Nearby vocabulary makes the choices meaningful. Broaden to other topics when needed.
      const related = others.filter(other => target.topic && other.topic === target.topic);
      const pool = [...shuffled(related), ...shuffled(others.filter(other => !related.includes(other)))];
      if (pool.length === 0) continue;
      questions.push({ target, choices: shuffled([target, ...pool.slice(0, 2)]), misses: new Set(), solved: false });
      if (questions.length === roundLength) break;
    }
    return { questions, current: 0, score: 0, finished: false };
  }

  const star = '<svg aria-hidden="true" viewBox="0 0 24 24" fill="currentColor"><path d="m12 2.5 2.9 5.9 6.5.9-4.7 4.6 1.1 6.5-5.8-3.1-5.8 3.1 1.1-6.5-4.7-4.6 6.5-.9z"/></svg>';
  const trophy = '<svg aria-hidden="true" viewBox="0 0 52 52" fill="none"><g stroke="currentColor" stroke-width="3.1" stroke-linecap="round" stroke-linejoin="round"><path fill="#ffcf66" d="M15 9h22v10c0 8.5-5 14-11 14s-11-5.5-11-14z"/><path d="M14.5 13H8v3c0 6 3.5 10 9 11m20.5-14H44v3c0 6-3.5 10-9 11M26 33v8m-8 2h16"/></g></svg>';

  const motion = { frameWidth: 344, frameHeight: 342, frames: 36, columns: 6, release: 582, flight: 340, duration: 1180 };
  let atlas;
  function loadCharacter() {
    if (atlas) return;
    atlas = new Image();
    atlas.decoding = 'async';
    atlas.src = './art/quiz-motion.webp';
    if (atlas.decode) atlas.decode().catch(() => {});
  }

  function scenePlacement(stage) {
    const width = stage.clientWidth, height = stage.clientHeight;
    const imageWidth = Math.min(width, height * 16 / 9);
    const imageHeight = imageWidth * 9 / 16;
    return { width: imageWidth, height: imageHeight, left: (width - imageWidth) / 2, top: (height - imageHeight) / 2 };
  }

  function launchPellet(stage, can, isCorrect) {
    if (reducedMotion() || !Element.prototype.animate) return;
    const bounds = stage.getBoundingClientRect();
    const end = can.getBoundingClientRect();
    const scene = scenePlacement(stage);
    const x = scene.width * .275 + scene.left;
    const y = scene.height * .375 + scene.top;
    const dx = end.left - bounds.left + end.width / 2 - x;
    const dy = end.top - bounds.top + end.height / 2 - y;
    const pellet = document.createElement('span');
    pellet.className = 'sq-pellet';
    pellet.style.left = x + 'px';
    pellet.style.top = y + 'px';
    stage.append(pellet);
    const flight = pellet.animate([
      { transform: 'translate(-50%, -50%) scale(.6)', opacity: 0 },
      { transform: 'translate(-50%, -50%) scale(1.15)', opacity: 1, offset: 0.08 },
      { transform: 'translate(' + (dx * 0.54) + 'px,' + (dy * 0.53 - Math.min(52, bounds.height * 0.15)) + 'px) scale(.95)', opacity: 1, offset: .54 },
      { transform: 'translate(' + dx + 'px,' + dy + 'px) scale(.7)', opacity: 1 }
    ], { duration: motion.flight, easing: 'ease-in-out' });
    flight.onfinish = flight.oncancel = () => pellet.remove();
    if (isCorrect) {
      const glint = document.createElement('span');
      glint.className = 'sq-hit-star';
      glint.textContent = '✦';
      glint.setAttribute('aria-hidden', 'true');
      glint.style.left = (end.left - bounds.left + end.width * .68) + 'px';
      glint.style.top = (end.top - bounds.top) + 'px';
      stage.append(glint);
      const sparkle = glint.animate([
        { transform: 'scale(.1)', opacity: 0 },
        { transform: 'scale(1.1) rotate(16deg)', opacity: 1, offset: .4 },
        { transform: 'translateY(-22px) scale(.65) rotate(-9deg)', opacity: 0 }
      ], { duration: 560, delay: motion.flight, fill: 'both' });
      sparkle.onfinish = sparkle.oncancel = () => glint.remove();
    }
  }

  function playShot(stage, can, correct, onImpact, onDone) {
    const canvas = stage.querySelector('.sq-character-motion');
    const ctx = canvas.getContext('2d');
    let raf = 0, previousFrame = -1, launched = false, hit = false, start;
    const waitingSince = performance.now();
    function cancel() {
      cancelAnimationFrame(raf);
      canvas.hidden = true;
    }
    function impact(audible) {
      if (hit) return;
      hit = true;
      if (audible) window.SemaiMusic?.play(correct ? 'correct' : 'retry');
      onImpact();
    }
    function tick(now) {
      if (!stage.isConnected || !stage.getClientRects().length || document.hidden) {
        impact(false);
        cancel();
        onDone();
        return;
      }
      if (reducedMotion() || !ctx) {
        if (!launched) window.SemaiMusic?.play('shot');
        cancel();
        impact(true);
        onDone();
        return;
      }
      // Give the local atlas a moment to decode on the very first visit.
      if (!atlas.complete && now - waitingSince < 1200) {
        raf = requestAnimationFrame(tick);
        return;
      }
      if (start === undefined) start = now;
      const elapsed = now - start;
      const frame = Math.min(motion.frames - 1, Math.round(elapsed / motion.duration * (motion.frames - 1)));
      if (frame !== previousFrame && atlas.naturalWidth) {
        previousFrame = frame;
        const scene = scenePlacement(stage);
        // The strip contains just the actor, in the original scene coordinates.
        canvas.style.left = (scene.left + 38 / 1000 * scene.width) + 'px';
        canvas.style.top = (scene.top + 59 / 562.5 * scene.height) + 'px';
        canvas.style.width = (284 / 1000 * scene.width) + 'px';
        canvas.style.height = (282 / 562.5 * scene.height) + 'px';
        canvas.hidden = false;
        ctx.drawImage(atlas, frame % motion.columns * motion.frameWidth, Math.floor(frame / motion.columns) * motion.frameHeight,
          motion.frameWidth, motion.frameHeight, 0, 0, canvas.width, canvas.height);
      }
      if (elapsed >= motion.release && !launched) {
        launched = true;
        window.SemaiMusic?.play('shot');
        launchPellet(stage, can, correct);
      }
      if (elapsed >= motion.release + motion.flight) impact(true);
      if (elapsed >= motion.duration) {
        cancel();
        onDone();
      } else raf = requestAnimationFrame(tick);
    }
    raf = requestAnimationFrame(tick);
    return cancel;
  }

  function mount(root, api) {
    if (attached.has(root)) {
      if (api.focusCardId) attached.get(root)(api.focusCardId);
      return;
    }
    root.classList.add('sq-module');
    let active = 'se', cancelShot = null, firstTargetId = api.focusCardId;
    if (!reducedMotion()) loadCharacter();
    const rounds = new Map();
    const getRound = () => {
      if (!rounds.has(active)) rounds.set(active, makeRound(api.cards, active, firstTargetId));
      return rounds.get(active);
    };

    function languageControls() {
      return '<div class="sq-languages" role="group" aria-label="Bahasa kuiz">' + languageKeys.map(key =>
        '<button type="button" class="sq-lang" data-sq-lang="' + key + '" aria-pressed="' + (key === active) + '">' + languageNames[key] + '</button>'
      ).join('') + '</div>';
    }
    function heading() {
      return '<header class="sq-header"><div><h1>Kuiz lastik tin</h1><p>Lihat kad gambar. Pilih tin dengan perkataan yang sepadan.</p></div>' + languageControls() + '</header>';
    }
    function canMarkup(question, index) {
      const text = question.choices[index][active];
      const dismissed = question.misses.has(index);
      const hit = question.solved && question.choices[index] === question.target;
      return '<div class="sq-can-slot"><button type="button" class="sq-can sq-can-' + index +
        (dismissed ? ' sq-missed' : '') + (hit ? ' sq-hit' : '') + '" data-sq-can="' + index +
        '" aria-label="Tin ' + (index + 1) + ', ' + escape(text) + '" aria-disabled="' + (dismissed || question.solved) + '">' +
        '<span class="sq-can-cap" aria-hidden="true"></span><span class="sq-band"><span class="sq-can-label">' + escape(text) +
        '</span></span><span class="sq-can-base" aria-hidden="true"></span></button></div>';
    }
    function statusMarkup(question, round) {
      if (question.solved) {
        const message = question.misses.size ? 'Tepat! ' : 'Tepat! +1 bintang. ';
        return '<div class="sq-status sq-status-good" role="status">' + message + '<strong>' + escape(question.target[active]) +
          '</strong></div><button type="button" class="sq-next" data-sq-next>' + (round.current === round.questions.length - 1 ? 'Lihat keputusan' : 'Kad seterusnya') + '</button>';
      }
      return '<div class="sq-status' + (question.misses.size ? ' sq-status-retry' : '') + '" role="status">' +
        (question.misses.size ? 'Cuba lagi. Perhatikan gambar dan pilih tin lain.' : '') + '</div>';
    }

    function fitWords() {
      root.querySelectorAll('.sq-can-label').forEach(label => {
        const band = label.parentElement;
        if (!band.clientWidth) return;
        const availableHeight = band.clientHeight - 4;
        let size = Math.max(13, Math.min(25, Math.floor(band.clientWidth * .21)));
        // Fit whole words first. Only break a word if it still cannot fit at 12px.
        label.style.overflowWrap = 'normal';
        label.style.fontSize = size + 'px';
        while (size > 12 && (label.scrollHeight > availableHeight || label.scrollWidth > label.clientWidth)) {
          size -= 1;
          label.style.fontSize = size + 'px';
        }
        if (label.scrollWidth > label.clientWidth) label.style.overflowWrap = 'anywhere';
      });
    }

    function render() {
      if (cancelShot) { cancelShot(); cancelShot = null; }
      const round = getRound();
      if (!round.questions.length) {
        root.innerHTML = heading() + '<p class="sq-empty">Kad untuk bahasa ini belum tersedia.</p>';
        return;
      }
      const total = round.questions.length;
      if (round.finished) {
        root.innerHTML = heading() + '<section class="sq-end"><div class="sq-end-card"><span class="sq-trophy">' + trophy + '</span>' +
          '<h2>Pusingan selesai!</h2><p class="sq-result">' + round.score + ' / ' + total + ' bintang</p><p>' +
          (round.score === total ? 'Hebat! Semua jawapan betul pada cubaan pertama.' : 'Anda menjawab ' + round.score + ' daripada ' + total + ' soalan dengan betul pada cubaan pertama.') +
          '</p><button type="button" data-sq-replay class="sq-next">Main lagi</button></div></section>';
        return;
      }
      const question = round.questions[round.current];
      const progress = round.questions.map((_, i) =>
        '<span aria-hidden="true" class="' + (i < round.current || (i === round.current && question.solved) ? 'sq-bar-done' : i === round.current ? 'sq-bar-here' : '') + '"></span>'
      ).join('');
      root.innerHTML = heading() + '<div class="sq-play"><div class="sq-prompt"><div class="sq-prompt-head"><span class="sq-card-count">Kad ' + (round.current + 1) +
        ' daripada ' + total + '</span><span class="sq-score" aria-label="' + round.score + ' bintang">' + star + '<b>' + round.score + '</b></span></div>' +
        '<div class="sq-progress">' + progress + '</div><button type="button" class="sq-picture" data-sq-expand data-music="picture" aria-haspopup="dialog">' +
        api.cardImage(question.target, 'sq-specimen') +
        '<span class="sq-enlarge-label">' + api.icon('expand') + ' Besarkan gambar</span></button><div class="sq-prompt-foot"><span class="sq-picture-label">Kad gambar</span>' +
        '<span class="sq-language-label">' + languageNames[active] + '</span></div></div>' +
        '<div class="sq-main"><div class="sq-stage" role="group" aria-label="Pilih tin jawapan">' +
        '<img class="sq-scene" src="./art/quiz.webp" alt="Watak Semai bermain lastik tin di kebun durian." draggable="false">' +
        '<canvas class="sq-character-motion" aria-hidden="true" width="344" height="342" hidden></canvas>' +
        '<div class="sq-rack"><div class="sq-cans">' + question.choices.map((_, i) => canMarkup(question, i)).join('') +
        '</div><div class="sq-shelf" aria-hidden="true"></div></div></div><div class="sq-answer-area">' +
        statusMarkup(question, round) + '</div></div></div>';
      fitWords();
      if ('requestAnimationFrame' in window) requestAnimationFrame(fitWords);
    }

    root.addEventListener('click', event => {
      const btn = event.target.closest('button');
      if (!btn || !root.contains(btn)) return;
      const keyboard = event.detail === 0;
      const focusOn = selector => { if (keyboard) root.querySelector(selector)?.focus({ preventScroll: true }); };
      if (btn.hasAttribute('data-sq-expand')) {
        const round = getRound();
        api.enlargePicture(btn, round.questions[round.current].target, 'Gambar kuiz');
        return;
      }
      if (btn.dataset.sqLang) {
        if (active === btn.dataset.sqLang) return;
        active = btn.dataset.sqLang;
        render();
        focusOn('[data-sq-lang="' + active + '"]');
        return;
      }
      const round = getRound();
      if (btn.hasAttribute('data-sq-replay')) {
        rounds.set(active, makeRound(api.cards, active));
        render();
        focusOn('[data-sq-can="0"]');
        return;
      }
      const question = round.questions[round.current];
      if (!question || round.finished) return;
      if (btn.hasAttribute('data-sq-next') && question.solved) {
        if (round.current === round.questions.length - 1) round.finished = true;
        else round.current++;
        render();
        focusOn(round.finished ? '[data-sq-replay]' : '[data-sq-can="0"]');
        return;
      }
      if (!btn.hasAttribute('data-sq-can') || question.solved || cancelShot) return;
      const selected = Number(btn.dataset.sqCan);
      if (question.misses.has(selected)) return;
      const correct = question.choices[selected] === question.target;
      // Record the attempt once, even if the learner changes language during the shot.
      if (correct) {
        question.solved = true;
        if (!question.misses.size) round.score++;
      } else question.misses.add(selected);
      root.querySelectorAll('[data-sq-can]').forEach(el => el.setAttribute('aria-disabled', 'true'));
      if (!reducedMotion()) loadCharacter();
      const stage = root.querySelector('.sq-stage');
      cancelShot = playShot(stage, btn, correct, () => {
        btn.classList.add(correct ? 'sq-hit' : 'sq-missed');
        if (correct) {
          const scoreEl = root.querySelector('.sq-score');
          scoreEl.setAttribute('aria-label', round.score + ' bintang');
          scoreEl.querySelector('b').textContent = round.score;
          root.querySelector('.sq-bar-here').className = 'sq-bar-done';
        }
        const area = root.querySelector('.sq-answer-area');
        const status = area.querySelector('[role="status"]');
        const fresh = document.createElement('div');
        fresh.innerHTML = statusMarkup(question, round);
        status.className = fresh.firstElementChild.className;
        status.innerHTML = fresh.firstElementChild.innerHTML;
        if (fresh.children[1]) area.append(fresh.children[1]);
        if (correct && stage.getClientRects().length) focusOn('[data-sq-next]');
      }, () => {
        cancelShot = null;
        if (!correct) {
          root.querySelectorAll('[data-sq-can]').forEach(el => el.setAttribute('aria-disabled', String(question.misses.has(Number(el.dataset.sqCan)))));
          if (stage.getClientRects().length) focusOn('[data-sq-can][aria-disabled="false"]');
        }
      });
    });
    attached.set(root, id => {
      if (!api.cards.some(card => card.id === id && card.quizEligible !== false)) return false;
      const round = rounds.get(active);
      if (firstTargetId === id && !round?.finished && round?.current === 0 && round.questions[0]?.target.id === id) return true;
      firstTargetId = id;
      rounds.clear();
      render();
      return true;
    });
    render();
    if (typeof ResizeObserver !== 'undefined') new ResizeObserver(fitWords).observe(root);
    else window.addEventListener('resize', fitWords);
    document.fonts?.ready.then(fitWords);
  }

  window.SemiQuiz = { mount, focusCard: (root, id) => attached.get(root)?.(id) || false };
})();
