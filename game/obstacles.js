'use strict';

/* Turkey Run — everything the turkey must dodge or grab: the oven and the
 * carving knife it must jump, hay bales in its path, and the corn it
 * collects for score. One spawner, one update, one draw, one collision
 * pass — the field owns all of it. */

TR.createField = function (onEvent) {
  var cfg = TR.config;
  var entities = [];
  var spawnTimer = 0.9;
  var lastSpawnX = 0;

  function reset() {
    entities.length = 0;
    spawnTimer = 0.9;
    lastSpawnX = 0;
  }

  function kindFor(distance) {
    var r = Math.random();
    var t = Math.min(1, distance / TR.config.escapeDistance);
    if (r < 0.30) return 'oven';
    if (r < 0.52) return 'knife';
    if (r < 0.62 + t * 0.08) return 'dropknife';
    if (r < 0.78) return 'hay';
    if (r < 0.94) return 'corn';
    return 'goldcorn';
  }

  function spawn(distance, speed) {
    var kind = kindFor(distance);
    var x = cfg.canvasWidth + 80;
    var groundY = cfg.groundY;
    if (kind === 'oven') {
      entities.push({ kind: kind, x: x, y: groundY - 96, w: 74, h: 96, scored: false });
    } else if (kind === 'knife') {
      entities.push({ kind: kind, x: x, y: groundY - 26, w: 92, h: 26, scored: false });
    } else if (kind === 'dropknife') {
      entities.push({ kind: kind, x: x, y: -90, w: 26, h: 92, vy: 0, scored: false });
    } else if (kind === 'hay') {
      entities.push({ kind: kind, x: x, y: groundY - 52, w: 66, h: 52, scored: false });
    } else if (kind === 'corn') {
      var high = Math.random() < 0.5;
      entities.push({ kind: kind, x: x, y: high ? groundY - 150 : groundY - 76, w: 30, h: 42, bob: Math.random() * 6, scored: false });
    } else {
      entities.push({ kind: kind, x: x, y: groundY - 150, w: 36, h: 48, bob: Math.random() * 6, scored: false });
    }
    lastSpawnX = x;
    void speed;
  }

  function update(dt, speed, distance) {
    spawnTimer -= dt;
    if (spawnTimer <= 0) {
      spawn(distance, speed);
      /* Keep the pixel gap between spawns wide enough that one jump
       * (whose flight grows with speed) can never overshoot into the
       * next obstacle: the gap grows with speed, the timer shrinks. */
      spawnTimer = (460 + speed * 0.25 + Math.random() * 140) / speed;
    }
    for (var i = entities.length - 1; i >= 0; i--) {
      var e = entities[i];
      e.x -= speed * dt;
      if (e.kind === 'dropknife') {
        e.vy += 2600 * dt;
        e.y += e.vy * dt;
        if (e.y > cfg.groundY - e.h) {
          e.y = cfg.groundY - e.h;
          e.vy = 0;
          if (!e.landed) { e.landed = true; if (onEvent) onEvent('thud', e); }
        }
      }
      if (e.kind === 'corn' || e.kind === 'goldcorn') e.bob += dt * 3;
      if (e.x < -140) entities.splice(i, 1);
    }
  }

  /** AABB overlap, with both boxes shrunk a little so near-misses feel fair. */
  function overlaps(a, b) {
    return a.x + 6 < b.x + b.w - 6 && a.x + a.w - 6 > b.x + 6 &&
      a.y + 6 < b.y + b.h - 6 && a.y + a.h - 6 > b.y + 6;
  }

  /** Checks the turkey against the field. Returns 'hit', 'corn', 'gold' or null. */
  function collide(turkeyBox) {
    for (var i = entities.length - 1; i >= 0; i--) {
      var e = entities[i];
      if (e.kind === 'corn' || e.kind === 'goldcorn') {
        var cx = e.x + e.w / 2;
        var cy = e.y + e.h / 2;
        if (cx > turkeyBox.x - 6 && cx < turkeyBox.x + turkeyBox.w + 6 &&
            cy > turkeyBox.y - 6 && cy < turkeyBox.y + turkeyBox.h + 6) {
          entities.splice(i, 1);
          return e.kind === 'goldcorn' ? 'gold' : 'corn';
        }
        continue;
      }
      if (overlaps(turkeyBox, e)) return 'hit';
    }
    return null;
  }

  function drawOven(ctx, e) {
    ctx.fillStyle = '#3a3a3f';
    ctx.beginPath();
    ctx.roundRect(e.x, e.y, e.w, e.h, 6);
    ctx.fill();
    ctx.fillStyle = '#55555c';
    ctx.beginPath();
    ctx.roundRect(e.x + 6, e.y + 8, e.w - 12, 22, 4);
    ctx.fill();
    /* Fire glow in the door window. */
    var flicker = 0.7 + Math.sin(performance.now() / 90 + e.x) * 0.3;
    ctx.fillStyle = 'rgba(255,' + Math.floor(120 + 60 * flicker) + ',30,' + (0.55 + 0.35 * flicker) + ')';
    ctx.beginPath();
    ctx.roundRect(e.x + 10, e.y + 40, e.w - 20, 34, 4);
    ctx.fill();
    ctx.fillStyle = '#1c1c1c';
    ctx.beginPath();
    ctx.roundRect(e.x + 10, e.y + 40, e.w - 20, 34, 4);
    ctx.strokeStyle = '#222';
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.fillStyle = 'rgba(255,140,30,0.9)';
    ctx.beginPath();
    ctx.moveTo(e.x + 20, e.y + 70);
    ctx.quadraticCurveTo(e.x + 30, e.y + 46, e.x + 38, e.y + 70);
    ctx.quadraticCurveTo(e.x + 48, e.y + 52, e.x + 56, e.y + 70);
    ctx.closePath();
    ctx.fill();
    /* Chimney and dials. */
    ctx.fillStyle = '#2c2c31';
    ctx.fillRect(e.x + e.w - 22, e.y - 16, 14, 16);
    ctx.fillStyle = '#e8b64c';
    ctx.beginPath();
    ctx.arc(e.x + 16, e.y + 19, 4, 0, Math.PI * 2);
    ctx.arc(e.x + 30, e.y + 19, 4, 0, Math.PI * 2);
    ctx.fill();
    /* Danger stripes on the base. */
    ctx.fillStyle = '#e8b64c';
    ctx.fillRect(e.x, e.y + e.h - 8, e.w, 8);
    ctx.fillStyle = '#1c1c1c';
    for (var s = 0; s < 4; s++) ctx.fillRect(e.x + 6 + s * 18, e.y + e.h - 8, 8, 8);
  }

  function drawKnife(ctx, e) {
    ctx.save();
    ctx.translate(e.x + e.w / 2, e.y + e.h / 2);
    ctx.rotate(-0.06);
    /* Handle. */
    ctx.fillStyle = '#5a3a1a';
    ctx.beginPath();
    ctx.roundRect(-46, -7, 34, 14, 6);
    ctx.fill();
    ctx.fillStyle = '#c9c9c9';
    ctx.beginPath();
    ctx.arc(-10, 0, 4, 0, Math.PI * 2);
    ctx.fill();
    /* Blade. */
    ctx.fillStyle = '#d7dde3';
    ctx.beginPath();
    ctx.moveTo(-12, -9);
    ctx.lineTo(44, -4);
    ctx.lineTo(48, 0);
    ctx.lineTo(44, 4);
    ctx.lineTo(-12, 9);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.moveTo(-12, -9);
    ctx.lineTo(44, -4);
    ctx.lineTo(40, -1);
    ctx.lineTo(-12, -5);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  function drawDropKnife(ctx, e) {
    /* Telegraph: a shadow marker on the ground where it will land. */
    if (!e.landed) {
      ctx.fillStyle = 'rgba(217,56,43,0.35)';
      ctx.beginPath();
      ctx.ellipse(e.x + e.w / 2, cfg.groundY + 4, 22, 6, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.save();
    ctx.translate(e.x + e.w / 2, e.y + e.h / 2);
    ctx.rotate(Math.PI / 2);
    ctx.fillStyle = '#5a3a1a';
    ctx.beginPath();
    ctx.roundRect(-46, -7, 34, 14, 6);
    ctx.fill();
    ctx.fillStyle = '#d7dde3';
    ctx.beginPath();
    ctx.moveTo(-12, -9);
    ctx.lineTo(44, -4);
    ctx.lineTo(48, 0);
    ctx.lineTo(44, 4);
    ctx.lineTo(-12, 9);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  function drawHay(ctx, e) {
    ctx.fillStyle = '#d9a441';
    ctx.beginPath();
    ctx.ellipse(e.x + e.w / 2, e.y + e.h / 2, e.w / 2, e.h / 2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#a67c2e';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(e.x + e.w / 2, e.y + e.h / 2, e.w / 2 - 8, e.h / 2 - 8, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(e.x + 8, e.y + 12);
    ctx.quadraticCurveTo(e.x + e.w / 2, e.y + e.h / 2, e.x + e.w - 8, e.y + 14);
    ctx.moveTo(e.x + 10, e.y + e.h - 12);
    ctx.quadraticCurveTo(e.x + e.w / 2, e.y + 8, e.x + e.w - 10, e.y + e.h - 10);
    ctx.stroke();
  }

  function drawCorn(ctx, e, gold) {
    var bobY = Math.sin(e.bob) * 4;
    ctx.save();
    ctx.translate(e.x + e.w / 2, e.y + e.h / 2 + bobY);
    if (gold) {
      ctx.fillStyle = 'rgba(255,215,80,0.5)';
      ctx.beginPath();
      ctx.arc(0, 0, 24 + Math.sin(e.bob * 2) * 3, 0, Math.PI * 2);
      ctx.fill();
    }
    /* Cob. */
    ctx.fillStyle = gold ? '#ffd94d' : '#f2c230';
    ctx.beginPath();
    ctx.ellipse(0, 0, 9, 15, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = gold ? '#ffe98a' : '#ffd94d';
    for (var r = -1; r <= 1; r++) {
      for (var c = -1; c <= 1; c++) {
        ctx.beginPath();
        ctx.arc(c * 5, r * 8, 2.2, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    /* Husk leaves. */
    ctx.fillStyle = '#5d9b3a';
    ctx.beginPath();
    ctx.moveTo(-8, 8);
    ctx.quadraticCurveTo(-18, 18, -12, 24);
    ctx.quadraticCurveTo(-6, 16, -4, 10);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(8, 8);
    ctx.quadraticCurveTo(18, 18, 12, 24);
    ctx.quadraticCurveTo(6, 16, 4, 10);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  function draw(ctx) {
    for (var i = 0; i < entities.length; i++) {
      var e = entities[i];
      if (e.kind === 'oven') drawOven(ctx, e);
      else if (e.kind === 'knife') drawKnife(ctx, e);
      else if (e.kind === 'dropknife') drawDropKnife(ctx, e);
      else if (e.kind === 'hay') drawHay(ctx, e);
      else drawCorn(ctx, e, e.kind === 'goldcorn');
    }
  }

  return {
    entities: entities,
    reset: reset,
    update: update,
    collide: collide,
    draw: draw
  };
};
