'use strict';

/* Turkey Run — the player: a turkey running for its life.
 * Drawn entirely with canvas shapes: a fanned tail, a brown body, a red
 * wattle and a beak that means business. Jumps, slides under low danger,
 * and flaps its legs as it runs. */

TR.createTurkey = function () {
  var cfg = TR.config;
  var turkey = {
    x: 220,
    y: cfg.groundY,
    vy: 0,
    onGround: true,
    sliding: false,
    slideTimer: 0,
    invulnerableTimer: 0,
    runPhase: 0,
    gobbleTimer: 2,
    jumpBuffer: 0
  };

  function reset() {
    turkey.y = cfg.groundY;
    turkey.vy = 0;
    turkey.onGround = true;
    turkey.sliding = false;
    turkey.slideTimer = 0;
    turkey.invulnerableTimer = 0;
    turkey.runPhase = 0;
    turkey.jumpBuffer = 0;
  }

  function update(dt, input, speed) {
    if (turkey.invulnerableTimer > 0) turkey.invulnerableTimer -= dt;
    if (turkey.slideTimer > 0) {
      turkey.slideTimer -= dt;
      if (turkey.slideTimer <= 0) turkey.sliding = false;
    }
    if (turkey.jumpBuffer > 0) turkey.jumpBuffer -= dt;
    if (turkey.onGround && input.slideHeldNow() && !turkey.sliding) {
      turkey.sliding = true;
      turkey.slideTimer = cfg.slideTime;
    }
    /* Jump buffering: a press made just before landing is remembered
     * briefly, so an early press is never silently eaten mid-air. */
    while (input.consumeJump()) {
      if (turkey.onGround) {
        turkey.vy = cfg.jumpVelocity;
        turkey.onGround = false;
        turkey.sliding = false;
        turkey.slideTimer = 0;
      } else {
        turkey.jumpBuffer = 0.12;
      }
    }
    if (turkey.onGround && turkey.jumpBuffer > 0) {
      turkey.vy = cfg.jumpVelocity;
      turkey.onGround = false;
      turkey.sliding = false;
      turkey.slideTimer = 0;
      turkey.jumpBuffer = 0;
    }
    if (!turkey.onGround) {
      turkey.vy += cfg.gravity * dt;
      turkey.y += turkey.vy * dt;
      if (turkey.y >= cfg.groundY) {
        turkey.y = cfg.groundY;
        turkey.vy = 0;
        turkey.onGround = true;
      }
    }
    turkey.runPhase += dt * (4 + speed / 90);
    turkey.gobbleTimer -= dt;
  }

  /** The turkey's body box, forgiving by a few pixels so near-misses feel fair. */
  function hitBox() {
    if (turkey.sliding) return { x: turkey.x - 28, y: turkey.y - 30, w: 56, h: 30 };
    return { x: turkey.x - 24, y: turkey.y - 56, w: 48, h: 56 };
  }

  function drawFeather(ctx, angle, len, color) {
    ctx.save();
    ctx.translate(0, -34);
    ctx.rotate(angle);
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.ellipse(0, -len / 2, 9, len / 2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#e8b64c';
    ctx.beginPath();
    ctx.ellipse(0, -len + 8, 4, 6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function draw(ctx, time) {
    if (turkey.invulnerableTimer > 0 && Math.floor(time * 14) % 2 === 0) return;
    var legSwing = Math.sin(turkey.runPhase) * (turkey.onGround ? 10 : 4);
    ctx.save();
    ctx.translate(turkey.x, turkey.y);

    /* Shadow. */
    var airHeight = Math.max(0, cfg.groundY - turkey.y);
    ctx.fillStyle = 'rgba(0,0,0,0.22)';
    ctx.beginPath();
    ctx.ellipse(0, 4, 30 - Math.min(14, airHeight / 12), 6, 0, 0, Math.PI * 2);
    ctx.fill();

    if (turkey.sliding) {
      /* Low slide: body flattened, tail up behind. */
      ctx.fillStyle = '#8a5a2b';
      ctx.beginPath();
      ctx.ellipse(0, -14, 34, 14, -0.12, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#a06a33';
      ctx.beginPath();
      ctx.ellipse(-26, -22, 16, 7, -0.7, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#f3e2c7';
      ctx.beginPath();
      ctx.arc(28, -18, 9, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#f2a541';
      ctx.beginPath();
      ctx.moveTo(36, -20);
      ctx.lineTo(48, -15);
      ctx.lineTo(36, -12);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#d9382b';
      ctx.beginPath();
      ctx.arc(30, -8, 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      return;
    }

    /* Legs. */
    ctx.strokeStyle = '#e8912d';
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-6, -12);
    ctx.lineTo(-6 + legSwing, 0);
    ctx.moveTo(8, -12);
    ctx.lineTo(8 - legSwing, 0);
    ctx.stroke();

    /* Tail fan. */
    drawFeather(ctx, -0.85, 46, '#7a4a22');
    drawFeather(ctx, -0.45, 54, '#8a5a2b');
    drawFeather(ctx, 0, 58, '#6b3f1d');
    drawFeather(ctx, 0.45, 54, '#8a5a2b');
    drawFeather(ctx, 0.85, 46, '#7a4a22');

    /* Body. */
    ctx.fillStyle = '#8a5a2b';
    ctx.beginPath();
    ctx.ellipse(0, -30, 26, 24, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#a06a33';
    ctx.beginPath();
    ctx.ellipse(2, -28, 18, 16, 0, 0, Math.PI * 2);
    ctx.fill();

    /* Wing, flapping a little with the run. */
    var flap = Math.sin(turkey.runPhase * 1.4) * 0.25;
    ctx.save();
    ctx.translate(-4, -30);
    ctx.rotate(-0.5 + flap);
    ctx.fillStyle = '#6b3f1d';
    ctx.beginPath();
    ctx.ellipse(-8, 0, 16, 9, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    /* Neck and head. */
    ctx.strokeStyle = '#d98a4a';
    ctx.lineWidth = 9;
    ctx.beginPath();
    ctx.moveTo(14, -46);
    ctx.quadraticCurveTo(22, -58, 24, -66);
    ctx.stroke();
    ctx.fillStyle = '#e8a05c';
    ctx.beginPath();
    ctx.arc(26, -70, 11, 0, Math.PI * 2);
    ctx.fill();

    /* Beak, wattle, eye. */
    ctx.fillStyle = '#f2a541';
    ctx.beginPath();
    ctx.moveTo(34, -72);
    ctx.lineTo(46, -68);
    ctx.lineTo(34, -64);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#d9382b';
    ctx.beginPath();
    ctx.arc(30, -60, 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#1c1c1c';
    ctx.beginPath();
    ctx.arc(29, -73, 2.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(30, -74, 0.9, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  return {
    turkey: turkey,
    reset: reset,
    update: update,
    hitBox: hitBox,
    draw: draw
  };
};
