'use strict';

/* Turkey Run — Thanksgiving Escape.
 * The conductor: the game loop, the state machine (title, playing, paused,
 * caught, escaped), the HUD, the farmer chase, scoring and the screens.
 * The turkey runs from the farmyard, past the barn and through the kitchen
 * to the forest edge — 1600 metres to freedom. */

(function () {
  var cfg = TR.config;
  var canvas = document.getElementById('game');
  var renderer = TR.createRenderer(canvas);
  var ctx = renderer.ctx;
  var audio = TR.createAudio();
  var turkeyApi = TR.createTurkey();
  var farmerApi = TR.createFarmer();
  var field = TR.createField(onFieldEvent);
  var input = TR.createInput(canvas, { onFirstGesture: function () { audio.ensure(); } });

  var state = 'title';
  var time = 0;
  var lastStamp = 0;
  var distance = 0;
  var score = 0;
  var cornCount = 0;
  var lives = cfg.startLives;
  var speed = cfg.baseSpeed;
  var bestScore = 0;
  var lastMetreMark = 0;
  var startButton = null;
  var restartButton = null;
  var titleTurkeyPhase = 0;
  var titleTurkey = TR.createTurkey();
  titleTurkey.turkey.x = 200;
  var lastDt = 0.016;

  function onFieldEvent(kind) {
    if (kind === 'thud') renderer.addShake(3);
  }

  function resetRun() {
    distance = 0;
    score = 0;
    cornCount = 0;
    lives = cfg.startLives;
    speed = cfg.baseSpeed;
    lastMetreMark = 0;
    turkeyApi.reset();
    farmerApi.reset();
    field.reset();
  }

  function startGame() {
    resetRun();
    input.clearQueues();
    state = 'playing';
    audio.ensure();
    audio.startMusic();
    audio.click();
  }

  function endGame(kind) {
    state = kind;
    input.clearQueues();
    audio.stopMusic();
    if (kind === 'caught') audio.caught();
    else audio.escaped();
    if (score > bestScore) bestScore = score;
  }

  function stage() {
    return TR.stageAt(distance);
  }

  function updatePlaying(dt) {
    speed = TR.speedAt(distance);
    var metresBefore = distance;
    distance += (speed * dt) / cfg.pixelsPerMetre;
    var metres = distance - metresBefore;

    /* Clean running pulls the turkey away from the farmer. */
    farmerApi.recover(metres);
    turkeyApi.update(dt, input, speed);
    farmerApi.update(dt, speed, distance, function () { audio.yell(); });
    field.update(dt, speed, distance);

    var result = field.collide(turkeyApi.hitBox());
    if (result === 'corn' || result === 'gold') {
      cornCount++;
      score += result === 'gold' ? cfg.goldCornScore : cfg.cornScore;
      var box = turkeyApi.hitBox();
      renderer.spawnSparkle(box.x + box.w / 2, box.y + 10, result === 'gold');
      if (result === 'gold') audio.goldCorn();
      else audio.corn();
    } else if (result === 'hit') {
      if (turkeyApi.turkey.invulnerableTimer <= 0) {
        lives--;
        turkeyApi.turkey.invulnerableTimer = cfg.invulnerableTime;
        renderer.addShake(9);
        var tb = turkeyApi.hitBox();
        renderer.spawnFeathers(tb.x + tb.w / 2, tb.y + tb.h / 2);
        audio.hit();
        if (lives <= 0) {
          endGame('caught');
          return;
        }
        if (farmerApi.lunge()) {
          endGame('caught');
          return;
        }
      }
    }

    /* The farmer closes in if he is already on the turkey's tail. */
    if (farmerApi.farmer.gap <= cfg.farmerCatchGap) {
      endGame('caught');
      return;
    }

    score = Math.max(score, Math.floor(distance) + cornCount * cfg.cornScore);
    if (distance >= cfg.escapeDistance) {
      endGame('escaped');
    }
  }

  function update(dt) {
    time += dt;
    titleTurkeyPhase += dt;
    renderer.updateParticles(dt);
    if (input.consumeMute()) {
      audio.ensure();
      var muted = audio.toggleMute();
      void muted;
    }
    if (state === 'title') {
      if (input.consumeAction()) startGame();
      var click = input.takeClick();
      if (click && startButton && pointIn(click, startButton)) startGame();
    } else if (state === 'playing') {
      if (input.consumePause()) {
        state = 'paused';
        audio.stopMusic();
      } else {
        updatePlaying(dt);
      }
    } else if (state === 'paused') {
      if (input.consumePause() || input.consumeAction()) {
        state = 'playing';
        audio.startMusic();
      }
    } else if (state === 'caught' || state === 'escaped') {
      if (input.consumeAction()) startGame();
      var click2 = input.takeClick();
      if (click2 && restartButton && pointIn(click2, restartButton)) startGame();
    }
    if (state !== 'playing') input.consumeJump();
  }

  function pointIn(p, rect) {
    return p.x >= rect.x && p.x <= rect.x + rect.w && p.y >= rect.y && p.y <= rect.y + rect.h;
  }

  function drawHeart(x, y, filled) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(0.9, 0.9);
    ctx.fillStyle = filled ? '#d9382b' : 'rgba(255,255,255,0.35)';
    ctx.beginPath();
    ctx.moveTo(0, 8);
    ctx.bezierCurveTo(-12, -4, -6, -12, 0, -5);
    ctx.bezierCurveTo(6, -12, 12, -4, 0, 8);
    ctx.fill();
    ctx.restore();
  }

  function drawHud() {
    var stageNow = stage();
    ctx.save();
    /* Top bar. */
    ctx.fillStyle = 'rgba(40,18,4,0.55)';
    ctx.beginPath();
    ctx.roundRect(0, 0, cfg.canvasWidth, 46, 0);
    ctx.fill();
    for (var i = 0; i < cfg.startLives; i++) drawHeart(30 + i * 28, 23, i < lives);
    renderer.outlinedText('SCORE ' + score, 150, 24, 22, '#ffffff', 'left');
    renderer.outlinedText(Math.floor(distance) + ' m / ' + cfg.escapeDistance + ' m', 480, 24, 22, '#ffd94d', 'center');
    renderer.outlinedText('CORN ' + cornCount, 700, 24, 22, '#ffffff', 'left');
    renderer.outlinedText(stageNow.name.toUpperCase(), 930, 24, 18, '#ffffff', 'right');
    /* Escape progress bar. */
    var progress = Math.min(1, distance / cfg.escapeDistance);
    ctx.fillStyle = 'rgba(255,255,255,0.25)';
    ctx.fillRect(330, 52, 300, 8);
    ctx.fillStyle = '#7fae4c';
    ctx.fillRect(330, 52, 300 * progress, 8);
    ctx.fillStyle = '#ffd94d';
    ctx.beginPath();
    ctx.arc(330 + 300 * progress, 56, 7, 0, Math.PI * 2);
    ctx.fill();
    /* Farmer closing in: red edge pulse and a warning. */
    if (farmerApi.farmer.gap < 70) {
      var pulse = 0.25 + 0.2 * Math.sin(time * 10);
      ctx.fillStyle = 'rgba(217,56,43,' + pulse + ')';
      ctx.fillRect(0, 0, 26, cfg.canvasHeight);
      renderer.outlinedText('RUN! THE FARMER IS RIGHT BEHIND YOU!', 480, 96, 24, '#ff6b5e', 'center');
    }
    if (farmerApi.farmer.sprinting) {
      renderer.outlinedText('THE FARMER SPRINTS!', 480, 128, 22, '#ffd94d', 'center');
    }
    ctx.restore();
  }

  function drawTitle() {
    ctx.save();
    ctx.fillStyle = 'rgba(40,18,4,0.45)';
    ctx.fillRect(0, 0, cfg.canvasWidth, cfg.canvasHeight);
    renderer.outlinedText('TURKEY RUN', 480, 110, 76, '#ffd94d', 'center');
    renderer.outlinedText('Thanksgiving Escape', 480, 168, 30, '#ffffff', 'center');
    ctx.fillStyle = 'rgba(255,250,235,0.92)';
    ctx.beginPath();
    ctx.roundRect(230, 200, 500, 148, 14);
    ctx.fill();
    ctx.fillStyle = '#5a3a1a';
    ctx.font = '19px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    var lines = [
      'Thanksgiving is coming — and YOU are the main course.',
      'Outrun the farmer, jump the oven, dodge the carving knife,',
      'and grab every corn cob on the way to the forest.',
      '',
      'SPACE / CLICK / TAP — jump      DOWN / HOLD — slide',
      'P — pause      M — mute'
    ];
    for (var i = 0; i < lines.length; i++) {
      ctx.fillText(lines[i], 480, 224 + i * 22);
    }
    startButton = renderer.drawButton('START THE ESCAPE', 330, 372, 300, 56, false);
    if (bestScore > 0) {
      renderer.outlinedText('Best score: ' + bestScore, 480, 452, 20, '#ffffff', 'center');
    } else {
      renderer.outlinedText('1600 metres to freedom. Good luck, turkey.', 480, 452, 20, '#ffffff', 'center');
    }
    ctx.restore();
  }

  function drawEnd() {
    var caught = state === 'caught';
    ctx.save();
    ctx.fillStyle = caught ? 'rgba(60,8,4,0.62)' : 'rgba(10,50,10,0.55)';
    ctx.fillRect(0, 0, cfg.canvasWidth, cfg.canvasHeight);
    renderer.outlinedText(caught ? 'CAUGHT!' : 'ESCAPED!', 480, 120, 72, caught ? '#ff6b5e' : '#8fe388', 'center');
    renderer.outlinedText(
      caught ? 'The farmer got you. Thanksgiving dinner is served...' : 'You made it to the forest — a free turkey!',
      480, 180, 24, '#ffffff', 'center'
    );
    ctx.fillStyle = 'rgba(255,250,235,0.92)';
    ctx.beginPath();
    ctx.roundRect(300, 214, 360, 132, 14);
    ctx.fill();
    ctx.fillStyle = '#5a3a1a';
    ctx.font = '20px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('Score: ' + score, 480, 240);
    ctx.fillText('Distance: ' + Math.floor(distance) + ' m', 480, 268);
    ctx.fillText('Corn collected: ' + cornCount, 480, 296);
    ctx.fillText('Best score: ' + bestScore, 480, 324);
    restartButton = renderer.drawButton('RUN AGAIN  (R)', 330, 372, 300, 56, false);
    renderer.outlinedText('Press R, Space or click the button to run again', 480, 452, 18, '#ffffff', 'center');
    ctx.restore();
  }

  function draw() {
    var stageNow = stage();
    renderer.drawWorld(stageNow, distance, time, lastDt);
    if (state === 'title') {
      /* A turkey idles on the title screen so the game reads at a glance. */
      titleTurkey.turkey.runPhase = titleTurkeyPhase * 2;
      titleTurkey.draw(ctx, time);
      farmerApi.draw(ctx, 200 - 150);
      drawTitle();
    } else {
      field.draw(ctx);
      farmerApi.draw(ctx, turkeyApi.turkey.x);
      turkeyApi.draw(ctx, time);
      if (state === 'playing' || state === 'paused') drawHud();
      if (state === 'paused') {
        ctx.fillStyle = 'rgba(40,18,4,0.55)';
        ctx.fillRect(0, 0, cfg.canvasWidth, cfg.canvasHeight);
        renderer.outlinedText('PAUSED', 480, 250, 56, '#ffffff', 'center');
        renderer.outlinedText('Press P to keep running', 480, 300, 20, '#ffffff', 'center');
      } else if (state === 'caught' || state === 'escaped') {
        drawEnd();
      }
    }
  }

  function loop(stamp) {
    var dt = lastStamp ? Math.min(0.033, (stamp - lastStamp) / 1000) : 0.016;
    lastStamp = stamp;
    lastDt = dt;
    update(dt);
    draw();
    if (!window.__turkeyReady) window.__turkeyReady = true;
    requestAnimationFrame(loop);
  }

  /* A small hook for automated playtests and screenshots: it only reads
   * state and drives the same start/end paths a player uses. */
  window.TurkeyRunDebug = {
    state: function () { return state; },
    distance: function () { return distance; },
    score: function () { return score; },
    lives: function () { return lives; },
    start: function () { startGame(); },
    end: function (kind) { if (kind === 'caught' || kind === 'escaped') endGame(kind); },
    /** Jump the run forward to `metres`, for playtests and screenshots:
     * the win itself still happens through normal play past 1600 m. */
    warp: function (metres) {
      distance = Math.max(0, Math.min(metres, cfg.escapeDistance));
    },
    entities: function () {
      return field.entities.map(function (e) {
        return { kind: e.kind, x: e.x, y: e.y, w: e.w, h: e.h };
      });
    }
  };

  resetRun();
  requestAnimationFrame(loop);
})();
