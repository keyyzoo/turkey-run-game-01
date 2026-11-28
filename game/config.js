'use strict';

/* Turkey Run — Thanksgiving Escape.
 * One shared tuning table. Every other file reads its numbers from here, so
 * the game's feel can be tuned in a single place. */

var TR = TR || {};

TR.config = {
  canvasWidth: 960,
  canvasHeight: 540,
  groundY: 452,
  gravity: 2000,
  jumpVelocity: -880,
  slideTime: 0.6,
  baseSpeed: 270,
  maxSpeed: 640,
  speedPerMetre: 0.22,
  pixelsPerMetre: 40,
  escapeDistance: 1600,
  startLives: 3,
  cornScore: 10,
  goldCornScore: 50,
  farmerStartGap: 150,
  farmerMaxGap: 175,
  farmerCatchGap: 26,
  farmerHitPenalty: 34,
  farmerRecoverPerMetre: 0.22,
  invulnerableTime: 1.4,
  sprintEveryMin: 9,
  sprintEveryMax: 14,
  sprintDuration: 1.2,
  sprintCloseRate: 40,
  stages: [
    { name: 'Farmyard', from: 0, skyTop: '#ffd98a', skyBottom: '#f6a55c', ground: '#a86f36', grass: '#7fae4c', hill: '#c98d4e' },
    { name: 'Barn', from: 420, skyTop: '#f2b25c', skyBottom: '#d97b3f', ground: '#8a5a30', grass: '#6d8f3e', hill: '#b57a3e' },
    { name: 'Kitchen', from: 900, skyTop: '#e88f4d', skyBottom: '#c65a33', ground: '#7a4a28', grass: '#5d7a35', hill: '#a5662f' },
    { name: 'Forest Edge', from: 1380, skyTop: '#f7c873', skyBottom: '#e89a4e', ground: '#6b4a26', grass: '#4f7d3a', hill: '#8a6a35' }
  ]
};

/** The stage the turkey is running through at `distance` metres. */
TR.stageAt = function (distance) {
  var stage = TR.config.stages[0];
  for (var i = 0; i < TR.config.stages.length; i++) {
    if (distance >= TR.config.stages[i].from) stage = TR.config.stages[i];
  }
  return stage;
};

/** Current run speed in px/s at `distance` metres. */
TR.speedAt = function (distance) {
  var cfg = TR.config;
  return Math.min(cfg.maxSpeed, cfg.baseSpeed + distance * cfg.speedPerMetre);
};
