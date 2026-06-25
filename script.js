const EMOTIONS = [
  { name:'calmness',      color:'#7ec8d8', size:320, startX:0.06, startY:0.06 },
  { name:'groundedness',  color:'#7aaa68', size:290, startX:0.24, startY:0.18 },
  { name:'focus',         color:'#7878c8', size:305, startX:0.44, startY:0.04 },
  { name:'anxiety',       color:'#c060b0', size:310, startX:0.64, startY:0.10 },
  { name:'overwhelm',     color:'#e04868', size:325, startX:0.84, startY:0.05 },
  { name:'tiredness',     color:'#c09080', size:285, startX:0.92, startY:0.34 },
  { name:'hope',          color:'#d8b030', size:298, startX:0.80, startY:0.60 },
  { name:'reflection',    color:'#9070b8', size:298, startX:0.90, startY:0.82 },
  { name:'anger',         color:'#d45040', size:312, startX:0.04, startY:0.42 },
  { name:'grief',         color:'#6878b8', size:320, startX:0.18, startY:0.68 },
  { name:'loneliness',    color:'#6898b8', size:305, startX:0.38, startY:0.82 },
  { name:'curiosity',     color:'#9868c8', size:312, startX:0.60, startY:0.74 },
  { name:'uncertainty',   color:'#80a870', size:290, startX:0.74, startY:0.46 },
  { name:'fear',          color:'#b05888', size:285, startX:0.04, startY:0.80 },
  { name:'anticipation',  color:'#d8b840', size:298, startX:0.48, startY:0.50 },
  { name:'joy',           color:'#e8cc48', size:335, startX:0.26, startY:0.36 },
];

const HALO = 2.4;
const root     = document.getElementById('root');
const orbLayer = document.getElementById('orb-layer');

function hexToRgb(hex) {
  return [parseInt(hex.slice(1,3),16), parseInt(hex.slice(3,5),16), parseInt(hex.slice(5,7),16)];
}

function makeGrad(color, a) {
  const [r,g,b] = hexToRgb(color);
  return `radial-gradient(circle at 50% 50%,
    rgba(${r},${g},${b},${(0.82*a).toFixed(2)})  0%,
    rgba(${r},${g},${b},${(0.68*a).toFixed(2)}) 10%,
    rgba(${r},${g},${b},${(0.50*a).toFixed(2)}) 20%,
    rgba(${r},${g},${b},${(0.32*a).toFixed(2)}) 32%,
    rgba(${r},${g},${b},${(0.16*a).toFixed(2)}) 46%,
    rgba(${r},${g},${b},${(0.06*a).toFixed(2)}) 62%,
    rgba(${r},${g},${b},${(0.02*a).toFixed(2)}) 76%,
    rgba(${r},${g},${b},0.00) 90%)`;
}

function darkenColor(hex) {
  const [r,g,b] = hexToRgb(hex);
  return `rgba(${Math.round(r*0.38)},${Math.round(g*0.38)},${Math.round(b*0.38)},0.82)`;
}

function vw() { return window.innerWidth; }
function vh() { return window.innerHeight; }

const orbs = EMOTIONS.map((e, i) => {
  const el  = document.createElement('div');
  el.className = 'orb';
  const lbl = document.createElement('div');
  lbl.className = 'orb-label';
  lbl.textContent = e.name;
  el.appendChild(lbl);
  orbLayer.appendChild(el);

  const seed  = i * 1.618 + 0.5;
  const phase = (i / EMOTIONS.length) * Math.PI * 2;

  return {
    el, lbl, data: e,
    activeLabel: darkenColor(e.color),
    anchorX: e.startX, anchorY: e.startY,
    phase,
    rx: 8 + (seed % 6), ry: 7 + (seed % 5),
    spd:  0.00055 + i * 0.000038,
    spd2: 0.00042 + i * 0.000028,
    floatX: 0, floatY: 0,
    alpha: 1,
    currentSize: e.size,
    labelOpacity: 0.28,
    labelSize: 11,
    sizeVel: 0,
    holding: false,
    active: false,
  };
});

function renderOrb(o) {
  const sc     = Math.min(vw() / 1440, vh() / 900);
  const visual = o.currentSize * sc;
  const halo   = visual * HALO;
  const a      = Math.max(o.alpha, 0.08);
  const cx     = o.anchorX * vw() + o.floatX;
  const cy     = o.anchorY * vh() + o.floatY;

  o.el.style.width        = halo + 'px';
  o.el.style.height       = halo + 'px';
  o.el.style.left         = (cx - halo/2) + 'px';
  o.el.style.top          = (cy - halo/2) + 'px';
  o.el.style.background   = makeGrad(o.data.color, a);
  o.el.style.borderRadius = '50%';

  o.lbl.style.fontSize = o.labelSize.toFixed(1) + 'px';
  o.lbl.style.color    = o.active
    ? o.activeLabel
    : `rgba(41,26,10,${(o.labelOpacity * a).toFixed(2)})`;
}

orbs.forEach(o => renderOrb(o));

let t = 0, lastTs = null, activeOrb = null;

function loop(ts) {
  const dt = lastTs ? Math.min(ts - lastTs, 40) : 16;
  lastTs = ts;
  t += dt;

  orbs.forEach(o => {
    if (!o.holding) {
      o.floatX = Math.sin(t * o.spd  + o.phase) * o.rx;
      o.floatY = Math.cos(t * o.spd2 + o.phase) * o.ry;
    }

    const targetAlpha = (activeOrb && activeOrb !== o) ? 0.08 : 1.0;
    o.alpha += (targetAlpha - o.alpha) * 0.008;

    const targetSize = o.holding ? o.data.size * 2.2 : o.data.size;
    const force = (targetSize - o.currentSize) * 0.003;
    o.sizeVel = o.sizeVel * 0.92 + force;
    o.currentSize += o.sizeVel;

    const scale = o.currentSize / o.data.size;
    const targetLabelSize = o.active ? Math.min(11 + (scale - 1) * 40, 42) : 11;
    o.labelSize    += (targetLabelSize - o.labelSize) * 0.018;
    o.labelOpacity += ((o.active ? 0.72 : 0.28) - o.labelOpacity) * 0.025;

    if (!o.holding && o.active &&
        Math.abs(o.currentSize - o.data.size) < 0.8 &&
        Math.abs(o.sizeVel) < 0.05) {
      o.active = false;
    }

    renderOrb(o);
  });

  requestAnimationFrame(loop);
}

requestAnimationFrame(loop);

// ── Mouse interaction ─────────────────────────────────────────────────────────
function startHold(o) {
  if (activeOrb && activeOrb !== o) endHold(activeOrb);
  o.holding = true; o.active = true; o.sizeVel = 0;
  o.floatX = 0; o.floatY = 0; activeOrb = o;
}
function endHold(o) {
  if (!o.holding) return;
  o.holding = false; activeOrb = null;
}

orbs.forEach(o => {
  o.el.addEventListener('mousedown', e => { e.preventDefault(); startHold(o); });
  o.el.addEventListener('mouseup',   () => endHold(o));
  o.el.addEventListener('mouseleave',() => { if (o.holding) endHold(o); });
});
window.addEventListener('mouseup', () => { if (activeOrb) endHold(activeOrb); });

// ── Auto-demo loop ────────────────────────────────────────────────────────────
window.addEventListener('load', function() {
  const HOLD_DURATION = 6000;
  const RELEASE_PAUSE = 6000;
  let lastIdx = -1;
  let demoTimeout = null;

  function next() {
    let idx;
    do { idx = Math.floor(Math.random() * orbs.length); }
    while (idx === lastIdx);
    lastIdx = idx;

    const o = orbs[idx];

    // start expanding
    o.holding = true;
    o.active  = true;
    o.sizeVel = 0;
    o.floatX  = 0;
    o.floatY  = 0;
    activeOrb = o;

    // after 6 seconds — release
    demoTimeout = setTimeout(() => {
      o.holding = false;
      activeOrb = null;

      // after 6 seconds of releasing — next orb
      demoTimeout = setTimeout(next, RELEASE_PAUSE);

    }, HOLD_DURATION);
  }

  // Start after 1 second so page fully renders first
  demoTimeout = setTimeout(next, 1000);
});