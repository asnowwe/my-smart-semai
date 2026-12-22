(() => {
  'use strict';

  // Original short melodies. Each note is [start in seconds, MIDI pitch, duration].
  const melodies = {
    pictureA: [[0, 72, .23], [.14, 76, .23], [.28, 79, .32]],
    pictureB: [[0, 74, .23], [.14, 79, .23], [.28, 81, .32]],
    pictureC: [[0, 79, .23], [.14, 76, .23], [.28, 74, .32]],
    open: [[0, 67, .26], [.14, 72, .24], [.28, 76, .24], [.42, 79, .38]],
    correct: [[0, 72, .21], [.11, 76, .21], [.22, 79, .23], [.36, 84, .34]],
    retry: [[0, 74, .22], [.17, 72, .29]],
    shot: [[0, 66, .14]],
    letter: [[0, 76, .18], [.1, 79, .22]]
  };
  const pictures = ['pictureA', 'pictureB', 'pictureC'];
  const preferenceKey = 'my-smart-semai.music';
  const AudioEngine = window.AudioContext || window.webkitAudioContext;
  const forest = document.getElementById('forest-audio');
  const supportsForest = typeof forest?.play === 'function';
  const toggle = document.getElementById('music-toggle');
  const bufferCache = new Map();
  let enabled = true;
  let context;
  let voice;
  let pictureIndex = 0;
  let request = 0;
  let forestWanted = true;
  let forestStarting = false;
  let forestTicket = 0;
  let forestError = false;
  let awaitingGesture = false;

  try { enabled = localStorage.getItem(preferenceKey) !== 'off'; } catch { /* Optional storage. */ }

  function updateToggle() {
    if (!toggle) return;
    const waves = enabled
      ? '<path d="M15 8a5 5 0 0 1 0 8m3-11a9 9 0 0 1 0 14"/>'
      : '<path d="m16 9 5 6m0-6-5 6"/>';
    toggle.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 9h4l5-4v14l-5-4H3z"/>'+waves+'</svg><span>'+ (enabled ? 'Muzik' : 'Senyap') +'</span>';
    toggle.disabled = !AudioEngine && !supportsForest;
    toggle.setAttribute('aria-label', 'Muzik interaktif');
    toggle.setAttribute('aria-pressed', String(enabled && !toggle.disabled));
    toggle.title = !toggle.disabled ? (enabled ? 'Senyapkan muzik' : 'Hidupkan muzik') : 'Peranti ini tidak menyokong muzik';
  }

  function onHome() {
    return ['', '#utama', '#kulit'].includes(location.hash);
  }

  function wantsForest() {
    return supportsForest && onHome() && !document.hidden && enabled && forestWanted;
  }

  function setEnabled(value) {
    enabled = value;
    try { localStorage.setItem(preferenceKey, enabled ? 'on' : 'off'); } catch { /* Optional storage. */ }
    updateToggle();
  }

  function forestControls() {
    const active = wantsForest() && !forest.paused && !forestStarting;
    for (const button of document.querySelectorAll('[data-forest-toggle]')) {
      button.setAttribute('aria-pressed', String(active));
      button.disabled = !supportsForest;
      const label = !supportsForest ? 'Audio tidak disokong' : active ? 'Jeda bunyi hutan' :
        forestStarting ? 'Memuatkan muzik…' : forestError ? 'Cuba bunyi hutan lagi' :
        awaitingGesture ? 'Bunyi hutan' : 'Mainkan bunyi hutan';
      if (button.textContent !== label) button.textContent = label;
      button.title = awaitingGesture ? 'Pelayar memerlukan interaksi pertama sebelum bunyi boleh dimainkan' :
        active ? 'Jeda muzik dan suasana hutan' : 'Dengar muzik, burung dan air sungai';
    }
  }

  function pauseForest() {
    ++forestTicket;
    forestStarting = false;
    awaitingGesture = false;
    if (supportsForest) {
      forest.autoplay = false;
      if (!forest.paused) forest.pause();
    }
    forestControls();
  }

  function syncHome() {
    if (!wantsForest()) {
      pauseForest();
      return;
    }
    // Give the browser its native autoplay path, loading the track only on Home.
    forest.autoplay = true;
    if (!forest.hasAttribute('src')) {
      forest.volume = .88;
      forest.src = forest.dataset.src;
    }
    if (forestStarting || !forest.paused) { forestControls(); return; }
    const ticket = ++forestTicket;
    forestStarting = true;
    forestError = false;
    forestControls();
    try {
      Promise.resolve(forest.play()).then(() => {
        if (ticket !== forestTicket) return;
        awaitingGesture = false;
        forestStarting = false;
        forestControls();
      }).catch(error => forestFailed(ticket, error));
    } catch (error) { forestFailed(ticket, error); }
  }

  function forestFailed(ticket, error) {
    if (ticket !== forestTicket) return;
    forestStarting = false;
    if (!forest.paused) { forestControls(); return; }
    awaitingGesture = error?.name === 'NotAllowedError' || error?.name === 'AbortError';
    forestWanted = awaitingGesture;
    forestError = !awaitingGesture;
    if (forestError) forest.autoplay = false;
    forestControls();
  }

  if (supportsForest) {
    // A native start may follow an earlier rejected play() request.
    forest.addEventListener('playing', () => {
      if (!wantsForest()) { pauseForest(); return; }
      awaitingGesture = false;
      forestStarting = false;
      forestError = false;
      forestControls();
    });
    forest.addEventListener('canplay', () => {
      if (awaitingGesture && wantsForest()) syncHome();
    }, {once: true});
  }

  // A browser can defer audible playback until the first trusted interaction.
  function resumeOnGesture(event) {
    if (!event.isTrusted || !awaitingGesture || !enabled || !forestWanted || !onHome()) return;
    if (event.target.closest?.('[data-forest-toggle], #music-toggle, a[href]')) return;
    if (event.type === 'keydown' && (event.repeat || event.ctrlKey || event.metaKey || event.altKey)) return;
    awaitingGesture = false;
    syncHome();
  }

  function getContext() {
    if (!enabled || !AudioEngine || document.hidden) return null;
    if (!context) {
      try { context = new AudioEngine(); } catch { return null; }
    }
    return context;
  }

  function prepareAudio() {
    const ctx = getContext();
    if (ctx && ctx.state !== 'running' && ctx.state !== 'closed') {
      ctx.resume().catch(() => {});
    }
  }

  function soundBuffer(ctx, name) {
    if (bufferCache.has(name)) return bufferCache.get(name);
    const notes = melodies[name];
    const rate = 24000;
    const seconds = Math.max(...notes.map(([start, , length]) => start + length));
    const buffer = ctx.createBuffer(1, Math.ceil(seconds * rate) + 1, rate);
    const samples = buffer.getChannelData(0);
    for (const [start, midi, length] of notes) {
      const hz = 440 * 2 ** ((midi - 69) / 12);
      const offset = Math.round(start * rate);
      for (let i = 0; i < length * rate; i++) {
        const t = i / rate;
        const attack = Math.min(1, t / .006);
        const release = Math.min(1, Math.max(0, (length - t) / .032));
        const phase = 2 * Math.PI * hz * t;
        // A warm fundamental, a faster-decaying wooden overtone and a soft tap.
        const body = name === 'shot'
          ? .22 * Math.sin(phase + 14 * (1 - Math.exp(-38*t))) * Math.exp(-29*t)
          : .20 * Math.sin(phase) * Math.exp(-8.7*t);
        const wood = .07 * Math.sin(phase * 3.01) * Math.exp(-23*t);
        const tap = .018 * Math.sin(phase * 5.04) * Math.exp(-55*t);
        samples[offset + i] += attack * release * (body + wood + tap);
      }
    }
    bufferCache.set(name, buffer);
    return buffer;
  }

  function fadeOut() {
    if (!voice || !context) return;
    const now = context.currentTime;
    voice.gain.gain.setValueAtTime(1, now);
    voice.gain.gain.linearRampToValueAtTime(0, now + .018);
    voice.source.stop(now + .019);
    voice = null;
  }

  async function play(cue = 'picture') {
    if (cue !== 'picture' && !Object.hasOwn(melodies, cue)) return;
    const ctx = getContext();
    if (!ctx) return;
    const ticket = ++request;
    try {
      if (ctx.state !== 'running') await ctx.resume();
      if (ctx.state !== 'running' || ticket !== request || !enabled || document.hidden) return;
      const name = cue === 'picture' ? pictures[pictureIndex++ % pictures.length] : cue;
      const source = ctx.createBufferSource();
      source.buffer = soundBuffer(ctx, name);
      const gain = ctx.createGain();
      source.connect(gain);
      gain.connect(ctx.destination);
      fadeOut();
      voice = {source, gain};
      source.onended = () => {
        source.disconnect();
        gain.disconnect();
        if (voice?.source === source) voice = null;
      };
      source.start();
    } catch { /* Learning interactions stay available if the device declines audio. */ }
  }

  updateToggle();
  syncHome();
  toggle?.addEventListener('click', () => {
    setEnabled(!enabled);
    ++request;
    if (enabled && onHome()) {
      forestWanted = true;
      awaitingGesture = false;
    }
    if (enabled && !onHome()) play('picture');
    if (!enabled) fadeOut();
    syncHome();
  });

  document.addEventListener('pointerdown', event => {
    if (event.pointerType === 'mouse') resumeOnGesture(event);
  }, true);
  document.addEventListener('pointerup', resumeOnGesture, true);
  document.addEventListener('keydown', resumeOnGesture, true);
  document.addEventListener('click', event => {
    const forestButton = event.target.closest?.('[data-forest-toggle]');
    if (forestButton && supportsForest) {
      if (!enabled) { setEnabled(true); forestWanted = true; }
      else forestWanted = awaitingGesture || !forestWanted;
      awaitingGesture = false;
      syncHome();
      return;
    }
    resumeOnGesture(event);
    if (event.isTrusted && !toggle?.contains(event.target)) prepareAudio();
    const target = event.target.closest?.('[data-music]');
    if (target && !target.matches(':disabled,[aria-disabled="true"]')) play(target.dataset.music);
  }, true);

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      ++request;
      fadeOut();
    }
    syncHome();
  });
  window.addEventListener('pagehide', pauseForest);
  window.addEventListener('pageshow', syncHome);
  window.addEventListener('hashchange', syncHome);
  window.addEventListener('focus', () => {
    if (wantsForest() && forest.paused) syncHome();
  });
  window.SemaiMusic = {play, syncHome};
})();
