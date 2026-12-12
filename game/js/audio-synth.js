/* Ashen Deck — synthesized sound: every noise is made with WebAudio
   oscillators and filtered noise, so the game ships no audio files. */
(function () {
  'use strict';
  var AD = window.AD = window.AD || {};

  var ctx = null;
  var muted = false;
  var droneNodes = null;

  function ensureContext() {
    if (ctx) {
      if (ctx.state === 'suspended') ctx.resume();
      return ctx;
    }
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
    return ctx;
  }

  function tone(freq, dur, type, gain, slideTo) {
    if (muted || !ensureContext()) return;
    var t = ctx.currentTime;
    var osc = ctx.createOscillator();
    var amp = ctx.createGain();
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(freq, t);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
    amp.gain.setValueAtTime(gain || 0.12, t);
    amp.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(amp).connect(ctx.destination);
    osc.start(t);
    osc.stop(t + dur + 0.02);
  }

  function noiseBurst(dur, gain, filterFreq) {
    if (muted || !ensureContext()) return;
    var t = ctx.currentTime;
    var len = Math.max(1, Math.floor(ctx.sampleRate * dur));
    var buffer = ctx.createBuffer(1, len, ctx.sampleRate);
    var data = buffer.getChannelData(0);
    for (var i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    var src = ctx.createBufferSource();
    src.buffer = buffer;
    var filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = filterFreq || 900;
    var amp = ctx.createGain();
    amp.gain.setValueAtTime(gain || 0.16, t);
    amp.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(filter).connect(amp).connect(ctx.destination);
    src.start(t);
  }

  var sounds = {
    cardPlay: function () { noiseBurst(0.09, 0.10, 2400); tone(520, 0.08, 'triangle', 0.05, 760); },
    hit: function () { noiseBurst(0.16, 0.22, 700); tone(140, 0.16, 'sawtooth', 0.10, 70); },
    bigHit: function () { noiseBurst(0.3, 0.3, 500); tone(90, 0.32, 'sawtooth', 0.16, 45); },
    block: function () { tone(340, 0.14, 'square', 0.06, 260); noiseBurst(0.07, 0.07, 1800); },
    coin: function () { tone(1180, 0.09, 'sine', 0.09); setTimeout(function () { tone(1560, 0.14, 'sine', 0.09); }, 70); },
    heal: function () { tone(440, 0.22, 'sine', 0.08, 660); },
    death: function () { tone(220, 0.5, 'sawtooth', 0.10, 55); noiseBurst(0.4, 0.14, 400); },
    victory: function () {
      [392, 523, 659, 784].forEach(function (f, i) {
        setTimeout(function () { tone(f, 0.34, 'triangle', 0.11); }, i * 130);
      });
    },
    defeat: function () {
      [330, 262, 196, 131].forEach(function (f, i) {
        setTimeout(function () { tone(f, 0.42, 'triangle', 0.11); }, i * 190);
      });
    },
    click: function () { tone(700, 0.05, 'triangle', 0.05); },
    turn: function () { tone(262, 0.12, 'triangle', 0.07, 392); }
  };

  /* A low ember drone under the whole run; starts on first interaction. */
  function startDrone() {
    if (droneNodes || !ensureContext()) return;
    var osc = ctx.createOscillator();
    var osc2 = ctx.createOscillator();
    var amp = ctx.createGain();
    osc.type = 'sine'; osc.frequency.value = 55;
    osc2.type = 'sine'; osc2.frequency.value = 82.5;
    amp.gain.value = muted ? 0 : 0.028;
    osc.connect(amp); osc2.connect(amp); amp.connect(ctx.destination);
    osc.start(); osc2.start();
    droneNodes = { amp: amp };
  }

  function setMuted(value) {
    muted = !!value;
    if (droneNodes) droneNodes.amp.gain.value = muted ? 0 : 0.028;
    return muted;
  }

  AD.sound = sounds;
  AD.startDrone = startDrone;
  AD.setMuted = setMuted;
  AD.isMuted = function () { return muted; };
})();
