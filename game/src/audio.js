// Tiny original sound effects with the WebAudio API — short oscillator blips, no audio files,
// no network. Created lazily on the first user gesture so autoplay policies never bite.
var TB = window.TB || (window.TB = {});
(function (TB) {
  'use strict';

  var ctx = null;
  var muted = false;

  function ensure() {
    if (muted) return null;
    if (!ctx) {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      try { ctx = new AC(); } catch (e) { return null; }
    }
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  }

  function tone(freq, dur, type, gain, at) {
    var c = ctx;
    var o = c.createOscillator();
    var g = c.createGain();
    o.type = type;
    o.frequency.value = freq;
    g.gain.setValueAtTime(gain, c.currentTime + (at || 0));
    g.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + (at || 0) + dur);
    o.connect(g).connect(c.destination);
    o.start(c.currentTime + (at || 0));
    o.stop(c.currentTime + (at || 0) + dur + 0.02);
  }

  var SONGS = {
    select: function () { tone(660, 0.06, 'square', 0.05); },
    move:   function () { tone(330, 0.09, 'triangle', 0.08); tone(392, 0.07, 'triangle', 0.06, 0.07); },
    hit:    function () { tone(180, 0.12, 'sawtooth', 0.12); tone(90, 0.16, 'square', 0.1, 0.02); },
    crit:   function () { tone(240, 0.1, 'sawtooth', 0.14); tone(320, 0.12, 'sawtooth', 0.12, 0.06); tone(120, 0.2, 'square', 0.1, 0.02); },
    miss:   function () { tone(300, 0.07, 'sine', 0.06); tone(200, 0.1, 'sine', 0.05, 0.06); },
    heal:   function () { tone(520, 0.09, 'sine', 0.08); tone(780, 0.12, 'sine', 0.08, 0.08); },
    brace:  function () { tone(300, 0.12, 'square', 0.06); },
    turn:   function () { tone(440, 0.05, 'triangle', 0.05); },
    win:    function () { [523, 659, 784, 1046].forEach(function (f, i) { tone(f, 0.22, 'triangle', 0.1, i * 0.14); }); },
    lose:   function () { [392, 311, 262, 196].forEach(function (f, i) { tone(f, 0.3, 'sine', 0.1, i * 0.18); }); }
  };

  function play(name) {
    if (!ensure()) return;
    if (SONGS[name]) SONGS[name]();
  }

  function toggleMute() {
    muted = !muted;
    return muted;
  }

  TB.Audio = { play: play, toggleMute: toggleMute };
})(TB);
