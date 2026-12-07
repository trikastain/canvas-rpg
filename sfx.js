/**
 * RPG Audio Manager — fully synthesized with the Web Audio API.
 * No external audio files required.
 * Exports window.RPGAudio
 */
(function (root) {
  'use strict';

  let ctx = null;
  let master = null;
  let enabled = true;

  function init() {
    if (ctx) return true;
    const AC = root.AudioContext || root.webkitAudioContext;
    if (!AC) return false;
    try {
      ctx = new AC();
      master = ctx.createGain();
      master.gain.value = 0.35;
      master.connect(ctx.destination);
      return true;
    } catch (e) {
      return false;
    }
  }

  function unlock() {
    if (!init()) return false;
    if (ctx.state === 'suspended') {
      ctx.resume();
    }
    return true;
  }

  function env(gainNode, when, attack, decay, peak, release) {
    const t = ctx.currentTime + (when || 0);
    gainNode.gain.setValueAtTime(0.0001, t);
    gainNode.gain.linearRampToValueAtTime(peak, t + attack);
    gainNode.gain.exponentialRampToValueAtTime(0.0001, t + attack + decay);
    if (release) {
      gainNode.gain.setTargetAtTime(0.0001, t + attack + decay, release);
    }
  }

  function tone(opts) {
    if (!enabled) return;
    if (!init()) return;
    if (ctx.state === 'suspended') ctx.resume();

    const {
      freq = 440, type = 'sine', dur = 0.15, vol = 0.3,
      when = 0, slideTo = null, attack = 0.005, curve = 'exp'
    } = opts || {};

    const t0 = ctx.currentTime + when;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(30, slideTo), t0 + dur * 0.8);
    env(g, 0, attack, dur, vol, 0.02);
    osc.connect(g);
    g.connect(master);
    osc.start(t0);
    osc.stop(t0 + dur + 0.05);
  }

  function noise(dur, vol, filterType, freqVal) {
    if (!enabled) return;
    if (!init()) return;
    const t0 = ctx.currentTime;
    const len = Math.max(0.01, Math.floor(dur * 44100));
    const buf = ctx.createBuffer(1, len, 44100);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const filt = ctx.createBiquadFilter();
    filt.type = filterType || 'lowpass';
    filt.frequency.value = freqVal || 1000;
    const g = ctx.createGain();
    env(g, 0, 0.005, dur, vol, 0.02);
    src.connect(filt); filt.connect(g); g.connect(master);
    src.start(t0);
    src.stop(t0 + dur + 0.02);
  }

  const RPGAudio = {
    init,
    unlock,
    setEnabled(v) { enabled = !!v; },
    isEnabled() { return enabled; },

    click() {
      tone({ freq: 880, type: 'square', dur: 0.06, vol: 0.12 });
      tone({ freq: 1320, type: 'square', dur: 0.05, vol: 0.06, when: 0.05 });
    },
    step() {
      tone({ freq: 140 + Math.random() * 40, type: 'triangle', dur: 0.05, vol: 0.14 });
      noise(0.04, 0.06, 'lowpass', 300);
    },
    slash() {
      tone({ freq: 900, type: 'sawtooth', dur: 0.18, vol: 0.2, slideTo: 180, attack: 0.008 });
      noise(0.14, 0.18, 'highpass', 1800);
    },
    hit() {
      tone({ freq: 180, type: 'square', dur: 0.14, vol: 0.3, slideTo: 60 });
      noise(0.16, 0.3, 'lowpass', 500);
    },
    spell() {
      tone({ freq: 220, type: 'sine', dur: 0.5, vol: 0.25, slideTo: 1400, attack: 0.02 });
      tone({ freq: 440, type: 'triangle', dur: 0.6, vol: 0.14, slideTo: 2800, when: 0.03 });
      noise(0.4, 0.1, 'highpass', 3000);
    },
    potion() {
      tone({ freq: 520, type: 'sine', dur: 0.12, vol: 0.2, slideTo: 1040 });
      tone({ freq: 780, type: 'sine', dur: 0.16, vol: 0.2, slideTo: 1560, when: 0.12 });
      tone({ freq: 1100, type: 'sine', dur: 0.22, vol: 0.16, slideTo: 2200, when: 0.24 });
    },
    pickup() {
      tone({ freq: 880, type: 'square', dur: 0.08, vol: 0.15 });
      tone({ freq: 1320, type: 'square', dur: 0.1, vol: 0.14, when: 0.07 });
    },
    levelUp() {
      [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
        tone({ freq: f, type: 'triangle', dur: 0.28, vol: 0.2, when: i * 0.12 });
      });
    },
    victory() {
      [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((f, i) => {
        tone({ freq: f, type: 'triangle', dur: 0.4, vol: 0.22, when: i * 0.16 });
      });
      tone({ freq: 261.63, type: 'sine', dur: 1.4, vol: 0.16, when: 0.8 });
    },
    gameOver() {
      [440, 392, 349.23, 261.63].forEach((f, i) => {
        tone({ freq: f, type: 'sawtooth', dur: 0.5, vol: 0.16, when: i * 0.3, slideTo: f * 0.9 });
      });
    },
    shield() {
      tone({ freq: 300, type: 'sine', dur: 0.5, vol: 0.2, slideTo: 900 });
    },
    unlockDoor() {
      tone({ freq: 600, type: 'square', dur: 0.12, vol: 0.18, slideTo: 1200 });
      tone({ freq: 1200, type: 'sine', dur: 0.3, vol: 0.16, when: 0.12 });
    },
    // Public generic play
    play(name) {
      const map = {
        step: this.step, slash: this.slash, hit: this.hit, spell: this.spell,
        potion: this.potion, pickup: this.pickup, levelUp: this.levelUp,
        click: this.click, victory: this.victory, gameOver: this.gameOver,
        shield: this.shield, unlock: this.unlockDoor
      };
      if (map[name] && typeof map[name] === 'function') map[name].call(this);
    }
  };

  root.RPGAudio = RPGAudio;
})(typeof window !== 'undefined' ? window : globalThis);