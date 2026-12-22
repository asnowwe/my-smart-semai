/* Local moving details drawn from the cover illustration, in its original 1920 × 1080 coordinates. */
(() => {
  'use strict';
  const art = new URL('art/', document.baseURI);
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const instances = new Map();
  const names = [
    'enggang', 'raja-udang', 'sungai', 'langit', 'rama-rama',
    'hidup', 'belalai', 'tangan-kiri', 'tangan-kanan', 'helaian'
  ];
  let artwork;
  let clock;

  function loadArtwork() {
    if (!artwork) {
      artwork = Promise.all(names.map(name => new Promise((resolve, reject) => {
        const image = new Image();
        image.onload = () => resolve([name, image]);
        image.onerror = reject;
        image.src = new URL('cover-' + name + '.webp', art).href;
      }))).then(entries => Object.fromEntries(entries)).catch(error => {
        artwork = null;
        throw error;
      });
    }
    return artwork;
  }

  function patch(layer, x, y, width, height) {
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    Object.assign(canvas.style, {
      left: x / 1920 * 100 + '%', top: y / 1080 * 100 + '%',
      width: width / 1920 * 100 + '%', height: height / 1080 * 100 + '%'
    });
    layer.append(canvas);
    return { context: canvas.getContext('2d'), width, height, previous: -1 };
  }

  function drawPose(patch, image, frame, columns) {
    if (patch.previous === frame) return;
    const { context, width, height } = patch;
    context.clearRect(0, 0, width, height);
    context.drawImage(image, (frame % columns) * width, Math.floor(frame / columns) * height,
                      width, height, 0, 0, width, height);
    patch.previous = frame;
  }

  function butterfly(context, images, time) {
    context.clearRect(0, 0, context.canvas.width, context.canvas.height);
    context.drawImage(images.langit, 85, 92);
    // The body runs diagonally from the head to the lower left. Each wing folds about this axis.
    const progress = (time % 10.8) / 10.8;
    const phase = progress * 2 * Math.PI;
    const flying = Math.sin(phase / 2) ** 2;
    const beat = (1 - Math.cos(time * 13 + 0.75 * Math.sin(time * 3))) / 2;
    const strength = (0.12 + 0.85 * Math.sqrt(flying)) * beat;
    const x = 85 + 63 + flying * (-12 + 32 * Math.sin(phase + 0.1));
    const y = 92 + 78 - flying * (55 + 3 * Math.sin(phase * 3));
    const axis = -1.052;
    context.save();
    context.translate(x, y);
    context.rotate(flying * (0.06 + 0.095 * Math.sin(phase * 2)));
    context.rotate(axis);
    for (const side of [-1, 1]) {
      context.save();
      context.scale(1, 1 - (side < 0 ? 0.60 : 0.72) * strength);
      context.beginPath();
      context.rect(-160, side < 0 ? -160 : -0.45, 320, 160.6);
      context.clip();
      context.rotate(-axis);
      context.drawImage(images['rama-rama'], -63, -78);
      context.restore();
    }
    context.restore();
  }

  // Each entry identifies a cutout in cover-hidup and its rest position on the original cover.
  // [source x, source y, width, height, cover x, cover y]
  const pieces = {
    boy: [0, 0, 228, 248, 704, 435],
    girl: [232, 0, 234, 240, 964, 445],
    ear: [470, 0, 104, 144, 1419, 524],
    farEar: [578, 0, 85, 116, 1304, 525],
    dog: [667, 0, 150, 146, 1210, 648],
    rooster: [821, 0, 104, 146, 1522, 645],
    feathers: [929, 0, 131, 181, 1601, 702],
    squirrel: [1064, 0, 120, 169, 1437, 805],
    nut: [0, 252, 104, 133, 1362, 809],
    cat: [108, 252, 128, 147, 1236, 827],
    catTail: [240, 252, 135, 66, 1352, 965],
    goat: [379, 252, 147, 167, 1382, 646],
    deer: [530, 252, 122, 156, 521, 517],
    tiger: [656, 252, 198, 195, 329, 677],
    tortoise: [858, 252, 115, 94, 567, 889],
    wingHorn: [977, 252, 141, 158, 274, 138],
    wingKing: [0, 451, 125, 127, 1495, 121],
    leafLeft: [129, 451, 296, 147, 68, 54],
    leafRight: [429, 451, 274, 175, 1572, 55],
    leafSide: [707, 451, 241, 240, 57, 170],
    flowerLeft: [952, 451, 165, 156, 49, 847],
    flowers: [0, 695, 155, 163, 271, 860],
    flowerRight: [159, 695, 151, 148, 1621, 859],
    bouquet: [314, 695, 145, 114, 1488, 911]
  };

  function ease(value) {
    const t = Math.min(1, Math.max(0, value));
    return t * t * (3 - 2 * t);
  }

  function blink(context, x, y, tilt, amount) {
    if (amount <= 0) return;
    context.save();
    context.translate(x, y);
    context.rotate(tilt);
    context.beginPath();
    context.ellipse(0, 0, 15, 16, 0, 0, Math.PI * 2);
    context.clip();
    const edge = -16 + 19 * amount;
    const skin = context.createLinearGradient(0, -16, 0, 13);
    skin.addColorStop(0, '#f59223');
    skin.addColorStop(1, '#ffa432');
    context.fillStyle = skin;
    context.beginPath();
    context.moveTo(-16, -17);
    context.lineTo(16, -17);
    context.lineTo(16, edge);
    context.quadraticCurveTo(0, edge + 8, -16, edge);
    context.fill();
    context.fillRect(-16, 16 - 13 * amount, 32, 16);
    context.strokeStyle = '#431e0b';
    context.lineWidth = 2.6;
    context.beginPath();
    context.moveTo(-12, edge);
    context.quadraticCurveTo(0, edge + 7, 12, edge);
    context.stroke();
    context.restore();
  }

  function drawForest(context, atlas, time, turn) {
    const sin = Math.sin;
    context.clearRect(0, 0, 1920, 1080);
    function pose(part, pivotX, pivotY, angle, x = 0, y = 0, widthScale = 1) {
      const [sx, sy, w, h, ox, oy] = pieces[part];
      context.save();
      context.translate(pivotX + x, pivotY + y);
      context.rotate(angle);
      context.scale(widthScale, 1);
      context.translate(-pivotX, -pivotY);
      context.drawImage(atlas, sx, sy, w, h, ox, oy, w, h);
      if (part === 'boy') {
        const amount = ease(1.7 - Math.abs((time + .4) % 4.9 - 3.75) * 13);
        blink(context, 806, 582, .10, amount);
        blink(context, 865, 588, .27, amount);
      } else if (part === 'girl') {
        const amount = ease(1.7 - Math.abs(time % 5.3 - 1.35) * 13);
        blink(context, 1020, 593, -.26, amount);
        blink(context, 1075, 586, -.13, amount);
      }
      context.restore();
    }
    const breeze = .65 * sin(time * 1.75) + .35 * sin(time * 2.57 + .48);
    pose('leafLeft', 151, 80, .023 * breeze);
    pose('leafSide', 112, 277, -.021 * sin(time * 1.35 + 1));
    pose('leafRight', 1780, 85, .023 * sin(time * 1.61 + .56));
    pose('wingHorn', 385, 168, .042 * sin(time * 2.16));
    pose('wingKing', 1534, 144, -.045 * sin(time * 2.82 + .4));
    pose('deer', 578, 637, .043 * sin(time * 1.48 + 1.7), 0, 2.2 * sin(time * 2.4));
    pose('tiger', 429, 825, .032 * sin(time * 1.3), 0, 2.7 * sin(time * 1.87));
    pose('tortoise', 593, 946, -.044 * sin(time * 1.48), 3.2 * sin(time * 1.48), 0);
    const flap = Math.pow(.5 + .5 * sin(time * 2.24), 3);
    pose('farEar', 1363, 579, .065 * flap, 0, 0, 1 + .052 * flap);
    pose('ear', 1438, 585, -.09 * flap, 0, 0, 1 + .12 * flap);
    pose('dog', 1280, 755, .05 * sin(time * 1.96), 0, 2.1 * sin(time * 4.28));
    pose('goat', 1466, 742, -.046 * sin(time * 1.82 + .8), 0, 1.8 * sin(time * 1.33));
    pose('feathers', 1630, 823, .055 * sin(time * 2.16 + .6));
    const peck = Math.pow(.5 + .5 * sin(time * 3.15 - .5), 4);
    pose('rooster', 1581, 747, -.071 * peck, -1.4 * peck, 4 * peck);
    pose('catTail', 1448, 990, -.059 * sin(time * 2.4));
    pose('cat', 1293, 925, .055 * sin(time * 1.72 + .1), 0, 1.8 * sin(time * 1.97));
    pose('squirrel', 1499, 928, .062 * sin(time * 2.67));
    pose('nut', 1416, 897, -.043 * sin(time * 4.25), 0, 1.7 * sin(time * 6.9));
    pose('flowerLeft', 123, 962, -.069 * breeze);
    pose('flowers', 343, 955, .059 * sin(time * 1.83));
    pose('bouquet', 1566, 999, .046 * sin(time * 2.23 + 1));
    pose('flowerRight', 1693, 964, -.068 * sin(time * 1.85 + .58));
    pose('boy', 804, 640, .024 * sin(time * 1.48) + .018 * turn, 0, 2.9 * sin(time * 1.9) + 2 * turn);
    pose('girl', 1072, 641, -.023 * sin(time * 1.62 + 1.4) - .015 * turn, 0, 2.9 * sin(time * 1.69 + .6) + 2 * turn);
  }

  function readTogether(patches, images, time) {
    // The child lifting the corner and the child catching the leaf swap after each turn.
    const cycle = 5.8;
    const phase = (time + .32) % cycle;
    const fromLeft = (time + .32) % (cycle * 2) < cycle;
    const lift = ease((phase - .25) / .82) * (1 - ease((phase - 1.37) / .9));
    const receive = ease((phase - 1.91) / .83) * (1 - ease((phase - 3.13) / .75));
    const progress = Math.min(1, Math.max(0, (phase - 1) / 1.94));
    const sheet = .52 * progress + .48 * ease(progress);
    drawPose(patches.page, images.helaian, Math.round(41 * (fromLeft ? 1 - sheet : sheet)), 6);
    drawPose(patches.leftHand, images['tangan-kiri'], Math.round(25 * (fromLeft ? lift : receive)), 6);
    drawPose(patches.rightHand, images['tangan-kanan'], Math.round(25 * (fromLeft ? receive : lift)), 6);
    return Math.sin(sheet * Math.PI);
  }

  function draw(instance) {
    const { time, images, patches } = instance;
    const turn = readTogether(patches, images, time);
    drawForest(patches.forest.context, images.hidup, time, turn);
    const wave = Math.sin;
    const sway = .5 + .34 * wave(time * 1.72 + .3) + .16 * wave(time * 3.44 - 1);
    drawPose(patches.trunk, images.belalai, Math.round(30 * sway), 6);
    const horn = 0.67 * wave(time * 0.99) + 0.33 * wave(time * 1.97);
    const king = 0.68 * wave(time * 1.17) - 0.32 * wave(time * 2.23);
    drawPose(patches.horn, images.enggang, Math.round(10 + horn * 10), 5);
    drawPose(patches.king, images['raja-udang'], Math.round(10 + king * 10), 5);
    drawPose(patches.water, images.sungai, Math.floor(time * 14) % 24, 6);
    butterfly(patches.butter.context, images, time);
  }

  function setup(instance, images) {
    const layer = document.createElement('span');
    layer.className = 'semai-cover-layers';
    layer.setAttribute('aria-hidden', 'true');
    instance.images = images;
    instance.patches = {
      forest: patch(layer, 0, 0, 1920, 1080),
      page: patch(layer, 699, 578, 396, 180),
      leftHand: patch(layer, 606, 671, 168, 174),
      rightHand: patch(layer, 1032, 671, 201, 174),
      trunk: patch(layer, 1287, 610, 160, 156),
      horn: patch(layer, 326, 55, 218, 169),
      king: patch(layer, 1410, 61, 215, 233),
      water: patch(layer, 1654, 663, 178, 103),
      butter: patch(layer, 1264, 164, 255, 240)
    };
    // Match the resolution to the displayed size on smaller screens.
    const forest = instance.patches.forest;
    const width = instance.host.clientWidth * (window.devicePixelRatio || 1);
    if (width && width < 820 && !instance.host.closest('dialog')) {
      forest.context.canvas.width = 1152;
      forest.context.canvas.height = 648;
      forest.context.scale(.6, .6);
    }
    instance.layer = layer;
    draw(instance);
    instance.host.append(layer);
  }

  function visible(instance, dialog) {
    return !document.hidden && !motion.matches && instance.visible &&
      (dialog ? dialog.contains(instance.host) : !instance.host.closest('dialog:not([open])'));
  }

  function tick() {
    clock = undefined;
    const now = performance.now();
    const dialog = document.querySelector('dialog[open]');
    let active = false;
    for (const instance of instances.values()) {
      if (!visible(instance, dialog) || !instance.layer) {
        instance.last = 0;
        continue;
      }
      if (instance.last) instance.time += Math.min(0.1, (now - instance.last) / 1000);
      instance.last = now;
      draw(instance);
      active = true;
    }
    if (active) clock = setTimeout(tick, 42);
  }

  function refresh() {
    const dialog = document.querySelector('dialog[open]');
    for (const instance of instances.values()) {
      if (!instance.host.isConnected) {
        detach(instance.host);
        continue;
      }
      if (visible(instance, dialog) && !instance.layer && !instance.loading) {
        instance.loading = true;
        const img = instance.host.querySelector('img');
        const ready = img.decode ? img.decode() : Promise.resolve();
        Promise.all([ready, loadArtwork()]).then(([, images]) => {
          if (instances.get(instance.host) !== instance) return;
          setup(instance, images);
          if (!clock) tick();
        }).catch(() => { instance.loading = false; });
      }
    }
    if (clock) clearTimeout(clock);
    tick();
  }

  const observer = 'IntersectionObserver' in window ? new IntersectionObserver(entries => {
    for (const entry of entries) {
      const instance = instances.get(entry.target);
      if (instance) instance.visible = entry.isIntersecting;
    }
    refresh();
  }) : null;

  // Removed page content, the enlarged reader, and switches in system settings share the same lifecycle.
  const changes = new MutationObserver(() => { if (instances.size) refresh(); });
  changes.observe(document.documentElement, { childList: true, subtree: true, attributes: true, attributeFilter: ['open'] });
  document.addEventListener('visibilitychange', refresh);
  if (motion.addEventListener) motion.addEventListener('change', refresh);
  else motion.addListener(refresh);

  function detach(host) {
    const instance = instances.get(host);
    if (!instance) return;
    instances.delete(host);
    observer?.unobserve(host);
    instance.layer?.remove();
    host.classList.remove('semai-living-cover');
  }

  function attach(host) {
    if (!host || instances.has(host) || !host.querySelector('img')) return;
    const home = instances.values().next().value;
    const instance = { host, visible: !observer, time: home?.time || 0, last: 0 };
    instances.set(host, instance);
    host.classList.add('semai-living-cover');
    observer?.observe(host);
    refresh();
  }

  window.SemaiCover = { attach, detach };
})();
