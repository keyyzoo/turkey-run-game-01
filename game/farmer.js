'use strict';

/* Turkey Run — the farmer. He chases from the left edge, pitchfork in hand.
 * Every stumble lets him close the gap; every clean stretch lets the turkey
 * pull away. Now and then he breaks into a sprint — the "!" and his yell
 * are the warning — and if he reaches the turkey, dinner is served. */

TR.createFarmer = function () {
  var cfg = TR.config;
  var farmer = {
    gap: cfg.farmerStartGap,
    runPhase: 0,
    sprintTimer: 8,
    sprinting: false,
    sprintLeft: 0,
    yellTimer: 0
  };

  function reset() {
    farmer.gap = cfg.farmerStartGap;
    farmer.runPhase = 0;
    farmer.sprintTimer = 8;
    farmer.sprinting = false;
    farmer.sprintLeft = 0;
    farmer.yellTimer = 0;
  }

  /** The farmer lunges forward after the turkey stumbles. Returns true if he caught up. */
  function lunge() {
    farmer.gap = Math.max(cfg.farmerCatchGap, farmer.gap - cfg.farmerHitPenalty);
    return farmer.gap <= cfg.farmerCatchGap;
  }

  function update(dt, speed, distanceMetres, onYell) {
    farmer.runPhase += dt * (5 + speed / 80);
    if (farmer.yellTimer > 0) farmer.yellTimer -= dt;
    if (farmer.sprinting) {
      farmer.sprintLeft -= dt;
      farmer.gap = Math.max(cfg.farmerCatchGap, farmer.gap - cfg.sprintCloseRate * dt);
      if (farmer.sprintLeft <= 0) {
        farmer.sprinting = false;
        farmer.sprintTimer = cfg.sprintEveryMin + Math.random() * (cfg.sprintEveryMax - cfg.sprintEveryMin);
      }
    } else {
      farmer.sprintTimer -= dt;
      if (farmer.sprintTimer <= 0 && farmer.gap > 80 && distanceMetres > 60) {
        farmer.sprinting = true;
        farmer.sprintLeft = cfg.sprintDuration;
        farmer.yellTimer = 1.1;
        if (onYell) onYell();
      }
    }
  }

  /** The turkey gains ground: `metres` clean metres run since last call. */
  function recover(metres) {
    farmer.gap = Math.min(cfg.farmerMaxGap, farmer.gap + metres * cfg.farmerRecoverPerMetre);
  }

  function draw(ctx, turkeyX) {
    var x = turkeyX - farmer.gap;
    if (x < -110) return;
    var legSwing = Math.sin(farmer.runPhase) * 12;
    var bob = Math.abs(Math.sin(farmer.runPhase)) * 3;
    ctx.save();
    ctx.translate(x, cfg.groundY - bob);

    /* Shadow. */
    ctx.fillStyle = 'rgba(0,0,0,0.22)';
    ctx.beginPath();
    ctx.ellipse(0, 4 + bob, 28, 6, 0, 0, Math.PI * 2);
    ctx.fill();

    /* Legs: blue overalls. */
    ctx.strokeStyle = '#2f5d8a';
    ctx.lineWidth = 8;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-8, -34);
    ctx.lineTo(-8 + legSwing, 0);
    ctx.moveTo(8, -34);
    ctx.lineTo(8 - legSwing, 0);
    ctx.stroke();

    /* Torso: red shirt, overalls bib. */
    ctx.fillStyle = '#b3372a';
    ctx.beginPath();
    ctx.roundRect(-16, -66, 32, 34, 6);
    ctx.fill();
    ctx.fillStyle = '#2f5d8a';
    ctx.beginPath();
    ctx.roundRect(-12, -52, 24, 20, 4);
    ctx.fill();

    /* Back arm pumping, front arm holding the pitchfork. */
    var armSwing = Math.sin(farmer.runPhase) * 8;
    ctx.strokeStyle = '#b3372a';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(-14, -58);
    ctx.lineTo(-24, -40 + armSwing);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(14, -58);
    ctx.lineTo(30, -46);
    ctx.stroke();

    /* Pitchfork. */
    ctx.strokeStyle = '#8a6a3b';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(30, -46);
    ctx.lineTo(52, -104);
    ctx.stroke();
    ctx.strokeStyle = '#c9c9c9';
    ctx.lineWidth = 3;
    for (var t = -1; t <= 1; t++) {
      ctx.beginPath();
      ctx.moveTo(52 + t * 6, -104);
      ctx.lineTo(52 + t * 8, -122);
      ctx.stroke();
    }

    /* Head and straw hat. */
    ctx.fillStyle = '#e8b48a';
    ctx.beginPath();
    ctx.arc(2, -78, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#e8c85a';
    ctx.beginPath();
    ctx.ellipse(2, -86, 22, 5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(2, -90, 12, 7, 0, Math.PI, 0);
    ctx.fill();
    ctx.fillStyle = '#7a4a22';
    ctx.beginPath();
    ctx.roundRect(-9, -91, 22, 4, 2);
    ctx.fill();

    /* Angry eyes and moustache. */
    ctx.strokeStyle = '#1c1c1c';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-4, -82);
    ctx.lineTo(2, -80);
    ctx.moveTo(12, -82);
    ctx.lineTo(6, -80);
    ctx.stroke();
    ctx.fillStyle = '#5a3a1a';
    ctx.beginPath();
    ctx.ellipse(4, -72, 7, 2.5, 0, 0, Math.PI * 2);
    ctx.fill();

    /* Sprint warning. */
    if (farmer.sprinting || farmer.yellTimer > 0) {
      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = '#d9382b';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(34, -118, 13, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#d9382b';
      ctx.font = 'bold 20px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('!', 34, -118);
    }

    ctx.restore();
  }

  return {
    farmer: farmer,
    reset: reset,
    lunge: lunge,
    update: update,
    recover: recover,
    draw: draw
  };
};
