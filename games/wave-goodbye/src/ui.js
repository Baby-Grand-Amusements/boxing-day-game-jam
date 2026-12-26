import '@fontsource/young-serif/latin-400.css';
import '@fontsource/alegreya/latin-500.css';
import '@fontsource/alegreya/latin-500-italic.css';
import '@fontsource/alegreya/latin-700.css';
import './style.css';
const $ = s => document.querySelector(s);
const root = $('#ui');
root.innerHTML = `
<div id="white"></div>
<div id="hud" hidden>
  <div id="trip"><span>storm</span><div class="line"><i></i></div><span>shore</span></div>
  <div id="marks"></div>
  <div id="bubble"><b></b><b></b><b></b></div>
  <div id="strength"><span>Strength</span><div class="bar"><i></i></div></div>
</div>
<div id="cap" aria-live="polite"><div class="in"><span class="who"></span><span class="txt"></span></div></div>
<div id="next" hidden>click or press Space to go on</div>
<div id="hold" hidden></div>
<div id="tools" hidden><button id="mute" title="Sound (M)"></button><button id="pause" title="Pause (P)">Pause</button></div>
<section id="title">
  <h1>Wave Goodbye</h1>
  <p class="sub">You are a wave. A storm has just made you, and you have one crossing before you break on a beach.</p>
  <button id="go" class="big">Set off</button>
  <dl><div><dt>Move the mouse, or A and D</dt><dd>steer</dd></div><div><dt>Hold the mouse button, or Space</dt><dd>stand up tall</dd></div><div><dt>Let go</dt><dd>lie low</dd></div><div><dt>M, P</dt><dd>sound, pause</dd></div></dl>
  <p class="mem"></p>
</section>
<section id="paused" hidden><h2>Holding still</h2>
  <p>Steer with the mouse, or A and D.<br>Hold the button or Space to stand tall: faster, lifts things up, uses strength.<br>Let go to lie low: slower, rests you, slips under boats and over shallows.<br>Turn gently when you’re carrying people. If you lie low for too long they slide off the back.<br>Stand tall in the pale streaks of wind to get your strength back.</p>
  <button id="resume" class="big">Carry on</button><button id="over">Start again from the storm</button></section>
<section id="card" hidden><h2></h2><div class="body"></div><button id="again" class="big">Cross again</button><p class="mem"></p></section>`;

const cap = $('#cap'), who = $('#cap .who'), txt = $('#cap .txt');
const marks = []; for (let i = 0; i < 6; i++) { const m = document.createElement('div'); m.className = 'mark'; $('#marks').append(m); marks.push(m); }
export const ui = {
  $,
  show(sel, v = true) { $(sel).hidden = !v; },
  caption(name, col, text, cls = '') { if (!text) { cap.className = ''; return; } who.textContent = name || ''; who.style.color = col || ''; txt.textContent = text; cap.className = 'on ' + cls + (name ? '' : ' narr'); },
  strength(v, wind) { const e = $('#strength'); e.querySelector('i').style.transform = `scaleX(${Math.max(0, v / 100)})`; e.className = v < 18 ? 'low' : wind ? 'wind' : ''; },
  trip(p) { $('#trip i').style.left = Math.min(100, p * 100) + '%'; },
  mark(i, x, y, kind, a = 1, label = '') { const m = marks[i]; if (!m) return; if (x == null) { m.style.opacity = 0; return; } m.style.opacity = a; m.style.transform = `translate(${x}px,${y}px)`; if (m._k !== kind + label) { m._k = kind + label; m.className = 'mark ' + kind; m.innerHTML = kind === 'place' ? `<em>${label}</em>` : kind === 'low' ? '<svg viewBox="0 0 40 30"><path d="M4 8 L20 24 L36 8"/></svg><em>low</em>' : '<svg viewBox="0 0 40 30"><path d="M4 23 L20 7 L36 23"/></svg><em>tall</em>'; } },
  marks: marks.length,
  bubble(x, y) { const b = $('#bubble'); if (x == null) { b.style.opacity = 0; return; } b.style.opacity = 1; b.style.transform = `translate(${x}px,${y}px)`; },
  white(v, sec = .8) { const w = $('#white'); w.style.transition = `opacity ${sec}s`; w.style.opacity = v; },
};
