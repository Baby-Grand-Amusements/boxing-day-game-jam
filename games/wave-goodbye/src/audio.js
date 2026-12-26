// All sound is made here, live. No files.
let ac, master, sea, seaF, hiss, hissF, windG, windF, echo, music, on = true, timer = null, next = 0, beat = 0;
const state = { h: 1, aboard: 0, piano: false, phase: 0, wind: 0, quiet: false };
export const audio = { state, get on() { return on; }, start, mute(v) { on = v; if (master) master.gain.setTargetAtTime(on ? .8 : 0, ac.currentTime, .08); }, pause(v) { if (!ac) return; v ? ac.suspend() : ac.resume(); }, sfx, voice, update, get ctx() { return ac; }, get out() { return master; } };
function noiseBuf(sec, brown) { const b = ac.createBuffer(1, ac.sampleRate * sec, ac.sampleRate), d = b.getChannelData(0); let l = 0; for (let i = 0; i < d.length; i++) { const w = Math.random() * 2 - 1; if (brown) { l = (l + .02 * w) / 1.02; d[i] = l * 3.2; } else d[i] = w; } const n = Math.floor(ac.sampleRate * .4); for (let i = 0; i < n; i++) { const t = i / n; d[i] = d[i] * t + d[d.length - n + i] * (1 - t); } return b; }
let white, brown;
function start() {
  if (ac) { ac.resume(); return; }
  const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
  ac = new AC(); const comp = ac.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 5; master = ac.createGain(); master.gain.value = on ? .8 : 0; master.connect(comp); comp.connect(ac.destination);
  white = noiseBuf(3); brown = noiseBuf(6, true);
  const loop = (buf, type, f, q) => { const s = ac.createBufferSource(); s.buffer = buf; s.loop = true; s.loopEnd = buf.duration - .4; const fl = ac.createBiquadFilter(); fl.type = type; fl.frequency.value = f; fl.Q.value = q; const g = ac.createGain(); g.gain.value = 0; s.connect(fl); fl.connect(g); g.connect(master); s.start(); return [g, fl]; };
  [sea, seaF] = loop(brown, 'lowpass', 400, .5); [hiss, hissF] = loop(white, 'bandpass', 2600, .5); [windG, windF] = loop(white, 'bandpass', 700, 3);
  music = ac.createGain(); music.gain.value = .75; music.connect(master);
  echo = ac.createDelay(1.5); echo.delayTime.value = .55; const fb = ac.createGain(); fb.gain.value = .42; const ef = ac.createBiquadFilter(); ef.type = 'lowpass'; ef.frequency.value = 1900; const eg = ac.createGain(); eg.gain.value = .45; echo.connect(ef); ef.connect(fb); fb.connect(echo); ef.connect(eg); eg.connect(music);
  next = ac.currentTime + .3; timer = setInterval(schedule, 90);
}
function update(dt) {
  if (!ac) return; const t = ac.currentTime, h = state.h, q = state.quiet ? .45 : 1;
  sea.gain.setTargetAtTime((.10 + h * .035) * q, t, .15); seaF.frequency.setTargetAtTime(240 + h * 130, t, .15);
  hiss.gain.setTargetAtTime(Math.max(0, h - 2.2) * .009 * q + .003, t, .12); hissF.frequency.setTargetAtTime(1500 + h * 330, t, .2);
  windG.gain.setTargetAtTime(state.wind * .07, t, .3); windF.frequency.setTargetAtTime(600 + 260 * Math.sin(t * 1.3), t, .2);
}
const hz = m => 440 * Math.pow(2, (m - 69) / 12);
function tone(type, f, t, a, d, vol, { to, out = music, wet = 0, cut, vib } = {}) {
  const o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + a + d);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + a); g.gain.exponentialRampToValueAtTime(.0004, t + a + d);
  if (vib) { const l = ac.createOscillator(), lg = ac.createGain(); l.frequency.value = vib[0]; lg.gain.value = vib[1]; l.connect(lg); lg.connect(o.frequency); l.start(t); l.stop(t + a + d + .1); }
  let n = o; if (cut) { const fl = ac.createBiquadFilter(); fl.type = 'lowpass'; fl.frequency.value = cut; o.connect(fl); n = fl; } n.connect(g); g.connect(out); if (wet) { const w = ac.createGain(); w.gain.value = wet; g.connect(w); w.connect(echo); }
  o.start(t); o.stop(t + a + d + .1);
}
function burst(t, d, vol, type, f, to, q = .7) { const s = ac.createBufferSource(); s.buffer = white; s.loop = true; const fl = ac.createBiquadFilter(); fl.type = type; fl.Q.value = q; fl.frequency.setValueAtTime(f, t); fl.frequency.exponentialRampToValueAtTime(to, t + d); const g = ac.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + Math.min(.05, d * .2)); g.gain.exponentialRampToValueAtTime(.0004, t + d); s.connect(fl); fl.connect(g); g.connect(master); s.start(t, Math.random() * 2); s.stop(t + d + .05); }
const piano = (m, t, vol) => { const f = hz(m); tone('triangle', f, t, .006, 1.5, vol, { wet: .3, cut: 2600 }); tone('sine', f * 2.003, t, .004, .6, vol * .35); tone('sine', f * .998, t, .01, 1.9, vol * .5); };

// D major, slow: the storm sits on the minor side, the dawn opens out
const CH = { 0: [[47, 54, 62, 66], [43, 50, 59, 66], [47, 54, 62, 69], [45, 52, 61, 64]], 1: [[50, 57, 66, 69], [47, 54, 62, 69], [43, 50, 59, 66], [45, 52, 61, 64]], 2: [[43, 55, 59, 66], [50, 57, 66, 69], [45, 57, 61, 64], [47, 54, 62, 66]], 3: [[50, 57, 66, 69], [43, 55, 62, 71], [50, 57, 66, 74], [45, 57, 64, 73]] };
const MEL = [74, 73, 69, 66, 71, 69, 66, 64, 69, 66, 64, 62, 64, 66, 69, 71];
function schedule() {
  if (!ac || ac.state !== 'running') return; if (next < ac.currentTime - 1) next = ac.currentTime + .1;
  while (next < ac.currentTime + .35) {
    const b = beat % 8, ch = CH[state.phase][Math.floor(beat / 8) % 4], t = next; const bl = .46;
    if (b === 0) ch.forEach((m, i) => { tone('triangle', hz(m), t, 1.3, 3.4, i ? .035 : .06, { cut: state.phase > 1 ? 1100 : 700 }); tone('sine', hz(m) * 1.004, t, 1.5, 3.2, .03); });
    const busy = state.phase === 0 ? .12 : .26 + state.aboard * .06;
    if (Math.random() < busy) { const m = ch[1 + Math.floor(Math.random() * 3)] + 12 * (1 + (Math.random() < .35)); tone('sine', hz(m), t, .008, 1.4, .05, { wet: .8 }); tone('sine', hz(m) * 3, t, .004, .25, .008, { wet: .4 }); }
    if (state.piano && Math.floor(beat / 16) % 2 === 1 && (b % 2 === 0 || b === 5)) { let m = MEL[Math.floor(beat / 2) % 16]; if (Math.random() < .12) m += 1; piano(m, t, .07); }
    next += bl; beat++;
  }
}
function sfx(name, v = 1) {
  if (!ac || !on) return; const t = ac.currentTime + .01;
  const S = {
    splash: () => { burst(t, .9 * v, .2 * v, 'lowpass', 3200, 260); burst(t + .05, .5, .06 * v, 'highpass', 2500, 5200); },
    board: () => { S.splash(); [62, 69, 74].forEach((m, i) => tone('triangle', hz(m), t + .08 + i * .09, .01, .7, .09, { wet: .5, cut: 2400 })); },
    lose: () => { burst(t, .6, .13, 'lowpass', 1800, 200); [69, 66, 61].forEach((m, i) => tone('triangle', hz(m), t + i * .12, .01, .5, .07, { wet: .4, cut: 1600 })); },
    tip: () => { burst(t, 1.4, .3, 'lowpass', 2400, 160); tone('sine', 130, t, .01, .5, .2, { to: 48 }); tone('square', 620, t + .3, .01, .8, .03, { cut: 1800 }); },
    duck: () => { [74, 78, 81].forEach((m, i) => tone('sine', hz(m), t + i * .13, .01, .8, .055, { wet: .7 })); },
    bell: () => { for (const [r, g] of [[1, .09], [2.01, .05], [2.76, .04], [5.4, .015]]) tone('sine', 660 * r, t, .003, 1.9 / r + .2, g, { wet: .4 }); },
    thunder: () => { burst(t, .25, .16, 'lowpass', 2500, 300); burst(t + .12, 3.4, .4, 'lowpass', 420, 45); burst(t + .7, 2.6, .2, 'lowpass', 260, 40); },
    rock: () => { burst(t, .5, .26, 'lowpass', 1500, 120); tone('sine', 95, t, .005, .35, .28, { to: 40 }); },
    shallow: () => burst(t, .35, .07, 'bandpass', 1300, 700, 1.4),
    whale: () => { tone('sine', 170, t, .35, 1.5, .13, { to: 330, wet: .9, vib: [5, 5] }); tone('sine', 250, t + 1.5, .3, 1.6, .1, { to: 140, wet: .9, vib: [4, 5] }); },
    calf: () => { tone('sine', 420, t, .12, .5, .09, { to: 700, wet: .8 }); tone('sine', 640, t + .5, .1, .5, .07, { to: 480, wet: .8 }); },
    gulls: () => { for (let i = 0; i < 7; i++) tone('sawtooth', 1150 + Math.random() * 300, t + i * .17 + Math.random() * .1, .03, .24, .022, { to: 700, cut: 2600, wet: .3 }); },
    wind: () => burst(t, 1.6, .07, 'bandpass', 500, 1700, 2),
    crash: () => { burst(t, 4.6, .5, 'lowpass', 3800, 130); burst(t + .2, 3.4, .12, 'highpass', 1800, 5500); tone('sine', 85, t, .02, 1.1, .3, { to: 32 }); },
    party: () => { for (let i = 0; i < 12; i++) { const m = [62, 66, 69, 66, 64, 67, 71, 67, 62, 66, 69, 74][i]; tone('square', hz(m), t + i * .15, .01, .12, .022, { cut: 1500 }); if (i % 2 === 0) tone('triangle', hz(m - 24), t + i * .15, .01, .13, .08); } },
    ui: () => tone('sine', 740, t, .005, .14, .06),
    answer: () => { [50, 57, 62, 66, 69, 74, 78, 81].forEach((m, i) => { tone('triangle', hz(m), t + i * .11, .02, 3.2, .06, { wet: .5, cut: 2600 }); tone('sine', hz(m) * 1.003, t + i * .11, .05, 3.4, .04, { wet: .4 }); }); },
    boom: () => { burst(t, 2.4, .34, 'lowpass', 1400, 60); tone('sine', 110, t, .005, .9, .32, { to: 30 }); for (let i = 0; i < 14; i++) tone('sine', 1300 + Math.random() * 1900, t + .4 + Math.random() * 1.4, .003, .2, .02, { wet: .4 }); },
  }; S[name]?.();
}
// everyone gets their own little noise when they start a line
function voice(id) {
  if (!ac || !on) return; const t = ac.currentTime + .01;
  const talk = (type, base, n, sp, vol, cut = 1500) => { for (let i = 0; i < n; i++) { const f = base * (1 + (Math.random() - .4) * .35); tone(type, f, t + i * sp, .012, sp * .9, vol, { to: f * (.85 + Math.random() * .3), cut }); } };
  ({
    howard: () => talk('triangle', 190, 5, .09, .11), maureen: () => talk('sawtooth', 270, 5, .075, .05, 1200), ingrid: () => talk('triangle', 330, 6, .065, .09), vicar: () => talk('sine', 215, 5, .11, .12),
    bride: () => talk('sine', 1150, 5, .06, .05, 4000), groom: () => talk('sine', 860, 5, .06, .06, 4000), bottle: () => { [81, 85, 88].forEach((m, i) => tone('sine', hz(m), t + i * .1, .004, .7, .05, { wet: .7 })); },
    cat: () => { tone('sawtooth', 520, t, .06, .22, .05, { to: 760, cut: 1700 }); tone('sawtooth', 700, t + .22, .03, .22, .04, { to: 430, cut: 1400 }); }, gull: () => { for (let i = 0; i < 3; i++) tone('sawtooth', 1250, t + i * .16, .02, .14, .03, { to: 800, cut: 2600 }); },
    sleeper: () => { burst(t, .9, .06, 'bandpass', 160, 300, 3); burst(t + 1, .8, .035, 'bandpass', 900, 500, 3); }, mine: () => { for (let i = 0; i < 4; i++) burst(t + i * .28, .05, .12, 'bandpass', i % 2 ? 1500 : 2100, 1500, 6); },
    piano: () => { const r = [50, 57, 62, 66, 70]; r.forEach((m, i) => piano(m, t + i * .05, .08)); }, slide: () => { const up = Math.random() < .5; for (let i = 0; i < 16; i++) piano(up ? 48 + i * 2 : 80 - i * 2, t + i * .045, .045); },
    whale: () => sfx('whale'), calf: () => sfx('calf'),
  })[id]?.();
}
