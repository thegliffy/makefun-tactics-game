// The screenshot scenes behind ?shot=…: each one drives the REAL rules forward with the
// autopilot (the enemy AI plays both sides), then freezes a frame — so every screenshot is a
// genuine game state, and the same seed always gives the same frame.
//   title   the opening overlay
//   select  an ally turn just begun, move + attack ranges lit
//   cover   mid-battle: armies met at the bridges, an archer picking a target
//   strike  frozen on the Watch's first kill, damage number in the air
//   victory played out to the end, overlay up
var TB = window.TB || (window.TB = {});
(function (TB) {
  'use strict';

  var FROZEN_NOW = 4000;

  function autopilotTurn(game, effects, now) {
    var u = game.current;
    if (!u || game.phase !== 'playing') return false;
    effects.items.length = 0; // only the current turn's numbers should be on a frozen frame
    var d = TB.EnemyAI.decide(game, u);
    if (d.moveTo) { u.x = d.moveTo.x; u.y = d.moveTo.y; }
    if (d.attack) {
      var r = game.attackWith(u, d.attack);
      if (r.hit) {
        effects.addDamage(d.attack.x, d.attack.y, '−' + r.damage,
          r.crit ? '#d94f3d' : '#8a2f24');
        effects.addRing(d.attack.x, d.attack.y, '#ffffff');
      }
      game.lastAutopilotHit = { x: d.attack.x, y: d.attack.y, result: r };
    }
    game.endUnitTurn();
    return true;
  }

  function apply(app, shot) {
    var game = app.game;
    var effects = app.effects;
    effects.now = FROZEN_NOW;
    var guard = 0;

    if (shot === 'title') {
      app.showTitle();
      return;
    }
    if (!game.current) { try { game.beginTurn(); } catch (err) { window.TB.__shotErr = 'beginTurn: ' + String(err) + ' @ ' + (err.stack || '').split('\n').slice(1, 3).join(' <- '); } }
    try {
      runScene(app, shot, game, effects, guard);
    } catch (err) {
      window.TB.__shotErr = String(err) + ' @ ' + (err.stack || '').split('\n').slice(1, 3).join(' <- ');
    }
  }

  function runScene(app, shot, game, effects, guard) {
    if (shot === 'select') {
      while (game.phase === 'playing' && guard++ < 120) {
        autopilotTurn(game, effects, FROZEN_NOW);
        if (game.round >= 2 && game.current && game.current.side === 'ally') break;
      }
      if (game.current) game.select(game.current);
      app.finishShot(FROZEN_NOW);
      return;
    }
    if (shot === 'cover') {
      while (game.phase === 'playing' && guard++ < 160) {
        var c = game.current;
        // Freeze early — round 3, raid still thick (>= 4 enemies alive) — before
        // attrition thins it. This early the armies are still apart, so walk the
        // ally into bow range first (the same approach move the autopilot would
        // pick), then freeze on the aimed shot: move tiles lit, red rings on the
        // foes it can strike.
        var livingEnemies = game.units.filter(function (u) {
          return u.side === 'enemy' && u.alive;
        }).length;
        if (game.round >= 3 && c && c.side === 'ally' && livingEnemies >= 4) {
          var d = TB.EnemyAI.decide(game, c);
          if (d.moveTo) { c.x = d.moveTo.x; c.y = d.moveTo.y; }
          var targets = game.foesOf(c).filter(function (f) { return game.canAttack(c, f); });
          if (targets.length) {
            game.select(c);
            app.view.hover = { x: targets[0].x, y: targets[0].y };
            effects.items.length = 0; // clean board: the story here is the shot being aimed
            break;
          }
          if (d.attack) { game.attackWith(c, d.attack); }
          game.endUnitTurn();
          continue;
        }
        autopilotTurn(game, effects, FROZEN_NOW);
      }
      app.finishShot(FROZEN_NOW);
      return;
    }
    if (shot === 'strike') {
      var killsBefore = game.stats.kills;
      while (game.phase === 'playing' && guard++ < 160) {
        autopilotTurn(game, effects, FROZEN_NOW);
        if (game.stats.kills > killsBefore) break;
      }
      app.finishShot(FROZEN_NOW);
      return;
    }
    // victory (default): play the whole match out and raise the end overlay.
    while (game.phase === 'playing' && guard++ < 400) autopilotTurn(game, effects, FROZEN_NOW);
    effects.items.length = 0; // no leftover damage popups behind the win card
    app.finishShot(FROZEN_NOW);
  }

  TB.ShotScenes = { apply: apply, FROZEN_NOW: FROZEN_NOW };
})(TB);
