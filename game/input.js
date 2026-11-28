'use strict';

/* Turkey Run — keyboard, mouse and touch, normalized into game actions.
 *
 * Keyboard: Space / Up / W jumps, Down / S slides, Enter / R confirms,
 * P pauses, M mutes. Pointer: a quick tap jumps, pressing and holding
 * slides; a tap also confirms menu buttons. Every press is queued, so the
 * game loop never misses an input that happened between frames. */

TR.createInput = function (canvas, hooks) {
  var jumpQueue = 0;
  var actionQueue = 0;
  var pauseQueue = 0;
  var muteQueue = 0;
  var slideHeld = false;
  var lastClick = null;
  var gestureSeen = false;
  var pointerDownAt = 0;
  var pointerDownPos = null;
  var pointerSliding = false;
  var HOLD_TO_SLIDE_MS = 180;

  function gesture() {
    if (!gestureSeen) {
      gestureSeen = true;
      if (hooks && hooks.onFirstGesture) hooks.onFirstGesture();
    }
  }

  function toCanvas(clientX, clientY) {
    var rect = canvas.getBoundingClientRect();
    return {
      x: (clientX - rect.left) * (canvas.width / rect.width),
      y: (clientY - rect.top) * (canvas.height / rect.height)
    };
  }

  function onKeyDown(e) {
    var k = e.key;
    if (k === ' ' || k === 'ArrowUp' || k === 'w' || k === 'W') {
      e.preventDefault();
      if (!e.repeat) { jumpQueue++; actionQueue++; }
      gesture();
    } else if (k === 'ArrowDown' || k === 's' || k === 'S') {
      e.preventDefault();
      slideHeld = true;
      gesture();
    } else if (k === 'Enter') {
      if (!e.repeat) actionQueue++;
      gesture();
    } else if (k === 'r' || k === 'R') {
      if (!e.repeat) actionQueue++;
    } else if (k === 'p' || k === 'P' || k === 'Escape') {
      if (!e.repeat) pauseQueue++;
    } else if (k === 'm' || k === 'M') {
      if (!e.repeat) muteQueue++;
    }
  }

  function onKeyUp(e) {
    var k = e.key;
    if (k === 'ArrowDown' || k === 's' || k === 'S') slideHeld = false;
  }

  function onPointerDown(e) {
    e.preventDefault();
    gesture();
    pointerDownAt = performance.now();
    pointerDownPos = toCanvas(e.clientX, e.clientY);
    pointerSliding = false;
  }

  function onPointerMove(e) {
    if (!pointerDownPos) return;
    if (performance.now() - pointerDownAt >= HOLD_TO_SLIDE_MS) pointerSliding = true;
  }

  function onPointerUp(e) {
    if (!pointerDownPos) return;
    var held = performance.now() - pointerDownAt;
    var pos = toCanvas(e.clientX, e.clientY);
    lastClick = pos;
    if (held < HOLD_TO_SLIDE_MS) {
      jumpQueue++;
      actionQueue++;
    }
    pointerDownPos = null;
    pointerSliding = false;
  }

  function onPointerCancel() {
    pointerDownPos = null;
    pointerSliding = false;
  }

  function onBlur() {
    slideHeld = false;
    pointerDownPos = null;
    pointerSliding = false;
  }

  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);
  window.addEventListener('blur', onBlur);
  canvas.addEventListener('pointerdown', onPointerDown);
  canvas.addEventListener('pointermove', onPointerMove);
  canvas.addEventListener('pointerup', onPointerUp);
  canvas.addEventListener('pointercancel', onPointerCancel);
  canvas.addEventListener('contextmenu', function (e) { e.preventDefault(); });

  return {
    /** True while Down/S is held, or the pointer is held down past a tap. */
    slideHeldNow: function () { return slideHeld || pointerSliding; },
    consumeJump: function () {
      if (jumpQueue > 0) { jumpQueue--; return true; }
      return false;
    },
    consumeAction: function () {
      if (actionQueue > 0) { actionQueue--; return true; }
      return false;
    },
    consumePause: function () {
      if (pauseQueue > 0) { pauseQueue--; return true; }
      return false;
    },
    consumeMute: function () {
      if (muteQueue > 0) { muteQueue--; return true; }
      return false;
    },
    /** The latest pointer-up position in canvas pixels, or null. */
    takeClick: function () {
      var c = lastClick;
      lastClick = null;
      return c;
    },
    /** Drop every queued press, so stale inputs from play can never leak
     * into a menu or restart a run the player did not ask for. */
    clearQueues: function () {
      jumpQueue = 0;
      actionQueue = 0;
      pauseQueue = 0;
      muteQueue = 0;
      lastClick = null;
    }
  };
};
