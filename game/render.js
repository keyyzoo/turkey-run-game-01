'use strict';

/* Turkey Run — the world the turkey runs through: an autumn sky, parallax
 * hills, fences and barns, then the farmhouse kitchen, then the forest
 * edge. Plus the particle bursts (feathers, sparkles) and the buttons the
 * menus are built from. */

TR.createRenderer = function (canvas) {
  var cfg = TR.config;
  var ctx = canvas.getContext('2d');
  var clouds = [
    { x: 120, y: 70, s: 1.0, v: 12 },
    { x: 480, y: 110, s: 0.7, v: 9 },
    { x: 760, y: 56, s: 1.2, v: 14 }
  ];
  var particles = [];
  var shake = 0;

  function addShake(amount) {
    shake = Math.max(shake, amount);
  }

  function spawnFeathers(x, y) {
    for (var i = 0; i < 14; i++) {
      particles.push({
        x: x, y: y - 20,
        vx: -60 - Math.random() * 120, vy: -40 - Math.random() * 140,
        life: 0.9 + Math.random() * 0.5, maxLife: 1.4,
        size: 3 + Math.random() * 5, color: Math.random() < 0.5 ? '#8a5a2b' : '#6b3f1d',
        shape: 'feather'
      });
    }
  }

  function spawnSparkle(x, y, gold) {
    for (var i = 0; i < 10; i++) {
      particles.push({
        x: x, y: y,
        vx: (Math.random() - 0.5) * 120, vy: -30 - Math.random() * 90,
        life: 0.5 + Math.random() * 0.3, maxLife: 0.8,
        size: 2 + Math.random() * 3, color: gold ? '#ffd94d' : '#fff3b0',
        shape: 'dot'
      });
    }
  }

  function updateParticles(dt) {
    for (var i = particles.length - 1; i >= 0; i--) {
      var p = particles[i];
      p.life -= dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += 300 * dt;
      if (p.life <= 0) particles.splice(i, 1);
    }
    if (shake > 0) shake = Math.max(0, shake - dt * 26);
  }

  function drawParticles() {
    for (var i = 0; i < particles.length; i++) {
      var p = particles[i];
      ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
      ctx.fillStyle = p.color;
      if (p.shape === 'feather') {
        ctx.beginPath();
        ctx.ellipse(p.x, p.y, p.size, p.size * 0.55, p.vx * 0.004, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.globalAlpha = 1;
  }

  function drawCloud(x, y, s) {
    ctx.fillStyle = 'rgba(255,250,235,0.9)';
    ctx.beginPath();
    ctx.arc(x, y, 18 * s, 0, Math.PI * 2);
    ctx.arc(x + 20 * s, y - 8 * s, 14 * s, 0, Math.PI * 2);
    ctx.arc(x + 42 * s, y, 16 * s, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawFence(x, baseY) {
    ctx.strokeStyle = '#8a5a2b';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(x, baseY - 44);
    ctx.lineTo(x, baseY);
    ctx.moveTo(x + 46, baseY - 44);
    ctx.lineTo(x + 46, baseY);
    ctx.stroke();
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(x - 8, baseY - 36);
    ctx.lineTo(x + 54, baseY - 36);
    ctx.moveTo(x - 8, baseY - 18);
    ctx.lineTo(x + 54, baseY - 18);
    ctx.stroke();
  }

  function drawPumpkin(x, baseY, s) {
    ctx.fillStyle = '#e07b24';
    ctx.beginPath();
    ctx.ellipse(x, baseY - 12 * s, 16 * s, 12 * s, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#b35c14';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x - 6 * s, baseY - 22 * s);
    ctx.quadraticCurveTo(x, baseY - 4 * s, x - 6 * s, baseY - 2 * s);
    ctx.moveTo(x + 6 * s, baseY - 22 * s);
    ctx.quadraticCurveTo(x, baseY - 4 * s, x + 6 * s, baseY - 2 * s);
    ctx.stroke();
    ctx.strokeStyle = '#4f7d3a';
    ctx.beginPath();
    ctx.moveTo(x, baseY - 24 * s);
    ctx.quadraticCurveTo(x + 3 * s, baseY - 30 * s, x + 8 * s, baseY - 28 * s);
    ctx.stroke();
  }

  function drawBarn(x, baseY) {
    ctx.fillStyle = '#a83c2a';
    ctx.beginPath();
    ctx.moveTo(x, baseY);
    ctx.lineTo(x, baseY - 90);
    ctx.lineTo(x + 70, baseY - 128);
    ctx.lineTo(x + 140, baseY - 90);
    ctx.lineTo(x + 140, baseY);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#7e2a1e';
    ctx.beginPath();
    ctx.moveTo(x, baseY - 90);
    ctx.lineTo(x + 70, baseY - 128);
    ctx.lineTo(x + 140, baseY - 90);
    ctx.lineTo(x + 140, baseY - 78);
    ctx.lineTo(x + 70, baseY - 116);
    ctx.lineTo(x, baseY - 78);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#e8e0c8';
    ctx.beginPath();
    ctx.moveTo(x + 50, baseY);
    ctx.lineTo(x + 50, baseY - 56);
    ctx.lineTo(x + 70, baseY - 70);
    ctx.lineTo(x + 90, baseY - 56);
    ctx.lineTo(x + 90, baseY);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#7e2a1e';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(x + 50, baseY - 56);
    ctx.lineTo(x + 90, baseY);
    ctx.moveTo(x + 90, baseY - 56);
    ctx.lineTo(x + 50, baseY);
    ctx.stroke();
  }

  function drawTree(x, baseY, s, pine) {
    ctx.fillStyle = '#6b4a26';
    ctx.fillRect(x - 3 * s, baseY - 26 * s, 6 * s, 26 * s);
    if (pine) {
      ctx.fillStyle = '#2f6b34';
      for (var i = 0; i < 3; i++) {
        ctx.beginPath();
        ctx.moveTo(x - (26 - i * 6) * s, baseY - (22 + i * 22) * s);
        ctx.lineTo(x, baseY - (52 + i * 22) * s);
        ctx.lineTo(x + (26 - i * 6) * s, baseY - (22 + i * 22) * s);
        ctx.closePath();
        ctx.fill();
      }
    } else {
      ctx.fillStyle = '#c96a1e';
      ctx.beginPath();
      ctx.arc(x, baseY - 52 * s, 26 * s, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#e07b24';
      ctx.beginPath();
      ctx.arc(x - 16 * s, baseY - 40 * s, 14 * s, 0, Math.PI * 2);
      ctx.arc(x + 16 * s, baseY - 42 * s, 15 * s, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function drawKitchenWindow(x, y) {
    ctx.fillStyle = '#f3e2c7';
    ctx.beginPath();
    ctx.roundRect(x, y, 150, 110, 8);
    ctx.fill();
    ctx.fillStyle = '#9ecfeb';
    ctx.beginPath();
    ctx.roundRect(x + 10, y + 10, 130, 90, 4);
    ctx.fill();
    ctx.fillStyle = '#ffd94d';
    ctx.beginPath();
    ctx.arc(x + 108, y + 32, 14, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#7fae4c';
    ctx.beginPath();
    ctx.ellipse(x + 70, y + 100, 60, 10, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#f3e2c7';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(x + 75, y + 10);
    ctx.lineTo(x + 75, y + 100);
    ctx.moveTo(x + 10, y + 55);
    ctx.lineTo(x + 140, y + 55);
    ctx.stroke();
  }

  function drawWorld(stage, distance, time, dt) {
    var W = cfg.canvasWidth;
    var H = cfg.canvasHeight;
    var groundY = cfg.groundY;
    var scroll = distance * cfg.pixelsPerMetre;

    ctx.save();
    if (shake > 0) {
      ctx.translate((Math.random() - 0.5) * shake, (Math.random() - 0.5) * shake);
    }

    /* Sky. */
    var sky = ctx.createLinearGradient(0, 0, 0, groundY);
    sky.addColorStop(0, stage.skyTop);
    sky.addColorStop(1, stage.skyBottom);
    ctx.fillStyle = sky;
    ctx.fillRect(-20, -20, W + 40, groundY + 20);

    /* Sun. */
    ctx.fillStyle = '#fff3b0';
    ctx.beginPath();
    ctx.arc(830, 66, 30, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,243,176,0.35)';
    ctx.beginPath();
    ctx.arc(830, 66, 44, 0, Math.PI * 2);
    ctx.fill();

    /* Clouds, slow parallax. */
    for (var c = 0; c < clouds.length; c++) {
      var cl = clouds[c];
      cl.x -= cl.v * dt;
      if (cl.x < -90) cl.x = W + 60;
      drawCloud(cl.x, cl.y, cl.s);
    }

    /* Far hills. */
    ctx.fillStyle = stage.hill;
    ctx.beginPath();
    ctx.moveTo(0, groundY);
    var hillOff = (scroll * 0.25) % 480;
    for (var hx = -480; hx < W + 480; hx += 480) {
      ctx.quadraticCurveTo(hx + 120 - hillOff, groundY - 110, hx + 240 - hillOff, groundY);
      ctx.quadraticCurveTo(hx + 360 - hillOff, groundY - 60, hx + 480 - hillOff, groundY);
    }
    ctx.lineTo(W, groundY);
    ctx.closePath();
    ctx.fill();

    /* Mid-ground props by stage. */
    var propOff = scroll * 0.6;
    if (stage.name === 'Farmyard' || stage.name === 'Barn') {
      for (var fx = -((propOff % 230) + 230) % 230; fx < W + 60; fx += 230) {
        drawFence(fx + 60, groundY);
      }
      var barnX = 700 - ((propOff % 1400) + 1400) % 1400;
      if (stage.name === 'Barn') drawBarn(barnX, groundY);
      var pkX = 300 - ((propOff % 520) + 520) % 520;
      drawPumpkin(pkX, groundY, 1);
      drawPumpkin(pkX + 260, groundY, 0.8);
    } else if (stage.name === 'Kitchen') {
      /* Farmhouse wall with a window and hanging pots. */
      ctx.fillStyle = '#c98d5a';
      ctx.fillRect(0, 190, W, groundY - 190);
      ctx.fillStyle = 'rgba(0,0,0,0.08)';
      for (var ty = 190; ty < groundY; ty += 34) {
        ctx.fillRect(0, ty, W, 2);
      }
      drawKitchenWindow(120, 230);
      drawKitchenWindow(640, 220);
      ctx.fillStyle = '#5a3a1a';
      ctx.fillRect(380, 250, 180, 10);
      for (var p = 0; p < 3; p++) {
        ctx.fillStyle = '#3a3a3f';
        ctx.beginPath();
        ctx.arc(410 + p * 60, 292, 20, 0, Math.PI);
        ctx.fill();
        ctx.fillRect(388 + p * 60, 288, 44, 5);
      }
    } else {
      /* Forest edge: pines marching past. */
      for (var tx = -((propOff % 170) + 170) % 170; tx < W + 60; tx += 170) {
        drawTree(tx + 40, groundY, 1.15, true);
        drawTree(tx + 120, groundY, 0.85, false);
      }
    }

    /* Ground. */
    ctx.fillStyle = stage.ground;
    ctx.fillRect(-20, groundY, W + 40, H - groundY + 20);
    ctx.fillStyle = stage.grass;
    ctx.fillRect(-20, groundY, W + 40, 12);
    ctx.fillStyle = 'rgba(0,0,0,0.15)';
    var dashOff = scroll % 64;
    for (var dx = -dashOff; dx < W; dx += 64) {
      ctx.beginPath();
      ctx.ellipse(dx + 20, groundY + 34, 14, 4, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(dx + 48, groundY + 62, 10, 3, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    drawParticles();
    ctx.restore();
  }

  function drawButton(label, x, y, w, h, hover) {
    ctx.save();
    ctx.fillStyle = hover ? '#c96a1e' : '#a34d12';
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, 12);
    ctx.fill();
    ctx.strokeStyle = '#ffd94d';
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 24px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, x + w / 2, y + h / 2 + 1);
    ctx.restore();
    return { x: x, y: y, w: w, h: h };
  }

  function outlinedText(text, x, y, size, color, align) {
    ctx.save();
    ctx.font = 'bold ' + size + 'px sans-serif';
    ctx.textAlign = align || 'center';
    ctx.textBaseline = 'middle';
    ctx.lineWidth = Math.max(3, size / 8);
    ctx.strokeStyle = 'rgba(60,25,5,0.85)';
    ctx.strokeText(text, x, y);
    ctx.fillStyle = color;
    ctx.fillText(text, x, y);
    ctx.restore();
  }

  return {
    ctx: ctx,
    drawWorld: drawWorld,
    drawButton: drawButton,
    outlinedText: outlinedText,
    updateParticles: updateParticles,
    spawnFeathers: spawnFeathers,
    spawnSparkle: spawnSparkle,
    addShake: addShake
  };
};
