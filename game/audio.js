'use strict';

/* Turkey Run — every sound is synthesized with WebAudio. No audio files,
 * no network: the whole soundtrack is oscillators and filtered noise. */

TR.createAudio = function () {
  var ctx = null;
  var muted = false;
  var musicTimer = null;
  var musicStep = 0;

  /* A cheerful little pentatonic line the banjo-ish pluck walks through. */
  var MELODY = [392, 440, 523, 587, 659, 587, 523, 440, 392, 440, 523, 659, 784, 659, 523, 440];
  var BASS = [131, 98, 110, 131];

  function ensure() {
    if (ctx) {
      if (ctx.state === 'suspended') ctx.resume();
      return true;
    }
    try {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return false;
      ctx = new AC();
      return true;
    } catch (e) {
      return false;
    }
  }

  function tone(freq, dur, type, vol, delay, slideTo) {
    if (!ctx || muted) return;
    var t0 = ctx.currentTime + (delay || 0);
    var osc = ctx.createOscillator();
    var gain = ctx.createGain();
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.exponentialRampToValueAtTime(vol || 0.12, t0 + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.05);
  }

  function noiseBurst(dur, vol, cutoff) {
    if (!ctx || muted) return;
    var t0 = ctx.currentTime;
    var len = Math.max(1, Math.floor(ctx.sampleRate * dur));
    var buffer = ctx.createBuffer(1, len, ctx.sampleRate);
    var data = buffer.getChannelData(0);
    for (var i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    var src = ctx.createBufferSource();
    src.buffer = buffer;
    var filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = cutoff || 900;
    var gain = ctx.createGain();
    gain.gain.setValueAtTime(vol || 0.2, t0);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    src.start(t0);
  }

  function pluck() {
    if (!ctx || muted) return;
    var note = MELODY[musicStep % MELODY.length];
    tone(note, 0.22, 'triangle', 0.05);
    tone(note * 2, 0.1, 'sine', 0.02);
    if (musicStep % 4 === 0) tone(BASS[(musicStep / 4 | 0) % BASS.length], 0.5, 'sine', 0.06);
    musicStep++;
  }

  return {
    ensure: ensure,
    isMuted: function () { return muted; },
    toggleMute: function () {
      muted = !muted;
      return muted;
    },
    startMusic: function () {
      if (!ensure() || musicTimer) return;
      musicStep = 0;
      musicTimer = window.setInterval(pluck, 230);
    },
    stopMusic: function () {
      if (musicTimer) window.clearInterval(musicTimer);
      musicTimer = null;
    },
    jump: function () { tone(280, 0.16, 'sine', 0.12, 0, 620); },
    corn: function () { tone(880, 0.09, 'triangle', 0.12); tone(1320, 0.12, 'triangle', 0.09, 0.06); },
    goldCorn: function () { tone(660, 0.1, 'triangle', 0.12); tone(880, 0.1, 'triangle', 0.12, 0.07); tone(1320, 0.18, 'triangle', 0.12, 0.14); },
    hit: function () { noiseBurst(0.22, 0.28, 700); tone(160, 0.25, 'sawtooth', 0.14, 0, 60); },
    yell: function () { tone(220, 0.28, 'sawtooth', 0.1, 0, 330); tone(180, 0.3, 'square', 0.05, 0.05, 260); },
    click: function () { tone(700, 0.06, 'square', 0.07); },
    slide: function () { noiseBurst(0.14, 0.1, 1400); },
    caught: function () {
      tone(392, 0.22, 'sawtooth', 0.12);
      tone(370, 0.22, 'sawtooth', 0.12, 0.2);
      tone(349, 0.22, 'sawtooth', 0.12, 0.4);
      tone(311, 0.55, 'sawtooth', 0.14, 0.6);
      noiseBurst(0.3, 0.2, 500);
    },
    escaped: function () {
      var seq = [523, 659, 784, 1047, 784, 1047];
      for (var i = 0; i < seq.length; i++) tone(seq[i], 0.22, 'triangle', 0.13, i * 0.13);
      tone(1319, 0.5, 'sine', 0.08, seq.length * 0.13);
    }
  };
};
