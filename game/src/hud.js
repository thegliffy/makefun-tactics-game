// The DOM chrome around the board: turn-order bar, selected-unit panel with live stats and
// hover preview, action buttons, battle log and the title/victory/defeat overlay.
var TB = window.TB || (window.TB = {});
(function (TB) {
  'use strict';

  var SHORT = {
    knight: 'Knight', archer: 'Archer', mage: 'Mage', cleric: 'Cleric',
    brute: 'Brute', slinger: 'Slinger', wolf: 'Wolf', warlord: 'Warlord'
  };

  function el(id) { return document.getElementById(id); }

  function Hud() {
    this.turnBar = el('turnBar');
    this.roundLabel = el('roundLabel');
    this.unitName = el('unitName');
    this.unitIcon = el('unitIcon');
    this.iconCtx = this.unitIcon.getContext('2d');
    this.unitHpText = el('unitHpText');
    this.unitHpFill = el('unitHpFill');
    this.statMove = el('statMove');
    this.statRange = el('statRange');
    this.statAtk = el('statAtk');
    this.statDef = el('statDef');
    this.terrainNote = el('terrainNote');
    this.unitBlurb = el('unitBlurb');
    this.previewText = el('previewText');
    this.btnBrace = el('btnBrace');
    this.btnHeal = el('btnHeal');
    this.btnEnd = el('btnEnd');
    this.logLines = el('logLines');
    this.overlay = el('overlay');
    this.overlayTitle = el('overlayTitle');
    this.overlayBody = el('overlayBody');
    this.overlayHint = el('overlayHint');
    this.seedLabel = el('seedLabel');
  }

  Hud.prototype.drawTurnBar = function (game) {
    var order = game.order.order;
    // Where is the current unit in the order, and who is the next living chip
    // after it (wrapping)? chip-next marks the upcoming sequence; chip-now stays
    // the emphasis on the unit actually acting.
    var curIdx = -1;
    for (var i = 0; i < order.length; i++) {
      if (order[i] === game.current) { curIdx = i; break; }
    }
    var nextIdx = -1;
    if (curIdx >= 0 && game.phase === 'playing') {
      for (var s = 1; s <= order.length; s++) {
        var j = (curIdx + s) % order.length;
        if (order[j].alive) { nextIdx = j; break; }
      }
    }
    var html = '';
    for (var k = 0; k < order.length; k++) {
      var u = order[k];
      var cls = 'chip ' + (u.side === 'ally' ? 'chip-ally' : 'chip-enemy');
      if (game.current === u && game.phase === 'playing') cls += ' chip-now';
      if (k === nextIdx) cls += ' chip-next';
      if (!u.alive) cls += ' chip-dead';
      else if (u.spent) cls += ' chip-spent';
      html += '<span class="' + cls + '">' + SHORT[u.kind] + '</span>';
    }
    this.turnBar.innerHTML = html;
    this.roundLabel.textContent = 'Round ' + game.round;
  };

  Hud.prototype.drawUnitPanel = function (unit, game) {
    if (!unit) {
      this.unitName.textContent = '—';
      this.unitHpText.textContent = '';
      this.statMove.textContent = this.statRange.textContent = '—';
      this.statAtk.textContent = this.statDef.textContent = '—';
      this.terrainNote.textContent = '';
      this.unitBlurb.textContent = 'Select a fighter of the Watch.';
      this.iconCtx.clearRect(0, 0, 76, 76);
      return;
    }
    this.unitName.textContent = unit.label;
    this.unitHpText.textContent = unit.hp + ' / ' + unit.maxHp + ' HP';
    this.unitHpFill.style.width = Math.round(unit.hpFraction() * 100) + '%';
    this.statMove.textContent = unit.move;
    this.statRange.textContent = unit.range;
    this.statAtk.textContent = unit.atkMin + '-' + unit.atkMax;
    this.statDef.textContent = unit.def;
    var tile = unit.tile(game.grid);
    var tinfo = TB.Terrain.info(tile);
    var note = 'On ' + tinfo.name;
    if (tinfo.def > 0) note += ' (+' + tinfo.def + ' def)';
    if (tinfo.high) note += ' · aims +10% and +1 range';
    this.terrainNote.textContent = note;
    this.unitBlurb.textContent = unit.blurb;
    var ctx = this.iconCtx;
    ctx.clearRect(0, 0, 76, 76);
    TB.Sprites.draw(ctx, unit.kind, 38, 42);
  };

  Hud.prototype.drawPreview = function (game, view) {
    var sel = game.selected;
    if (!sel || !view.hover || game.phase !== 'playing' || game.current !== sel) {
      this.previewText.textContent = 'Hover a tile to preview the odds.';
      return;
    }
    var target = game.unitAt(view.hover.x, view.hover.y);
    if (target && target.side === 'enemy' && game.canAttack(sel, target)) {
      var pv = TB.Combat.preview(sel, target, game.grid);
      var reduced = pv.lo < sel.atkMin || pv.hi < sel.atkMax;
      this.previewText.textContent = sel.label + ' → ' + target.label + ': hit ' + pv.hit +
        '% · ' + pv.lo + '-' + pv.hi + ' dmg' + (reduced ? ' (after terrain)' : '') +
        ' · ' + pv.critPct + '% crit';
      return;
    }
    var mt = game.moveTiles[TB.Pathfinding.key(view.hover.x, view.hover.y)];
    if (mt) {
      var ti = TB.Terrain.info(game.grid[view.hover.y][view.hover.x]);
      this.previewText.textContent = 'Move there: ' + ti.name +
        (ti.def > 0 ? ' (+' + ti.def + ' def)' : '') + (ti.high ? ' (high ground)' : '');
      return;
    }
    this.previewText.textContent = 'Hover a tile to preview the odds.';
  };

  Hud.prototype.drawButtons = function (game) {
    var u = game.current;
    var mine = game.phase === 'playing' && u && u.side === 'ally' && !u.spent;
    this.btnBrace.disabled = !(mine && u.kind === 'knight');
    this.btnHeal.disabled = !(mine && u.kind === 'cleric');
    this.btnEnd.disabled = !mine;
    this.btnHeal.textContent = game.mode === 'healTarget' ? 'Pick a friend…' : 'Heal 7';
  };

  Hud.prototype.drawLog = function (game) {
    var lines = game.log.slice(-5);
    this.logLines.innerHTML = lines.map(function (l) { return '<div>' + l + '</div>'; }).join('');
  };

  Hud.prototype.showOverlay = function (kind, game) {
    this.overlay.classList.remove('hidden', 'overlay-title', 'overlay-win', 'overlay-lose');
    if (kind === 'title') {
      this.overlay.classList.add('overlay-title');
      this.overlayTitle.textContent = 'Foxbridge Skirmish';
      this.overlayBody.innerHTML =
        'The Ashfang raid is crossing the river to burn the village.<br>' +
        'Four of the Watch hold the two bridges — kill the raid or die on the picket line.<br>' +
        '<span class="rules">Click or use arrows + Enter · every fighter moves, then strikes · ' +
        'forest gives cover, hills give aim.</span>';
      this.overlayHint.textContent = 'Press Enter or click to take the field';
    } else if (kind === 'victory') {
      this.overlay.classList.add('overlay-win');
      this.overlayTitle.textContent = 'The raid is broken!';
      this.overlayBody.innerHTML =
        'Foxbridge stands. ' + game.stats.kills + ' raiders fallen, ' + game.stats.dealt +
        ' damage dealt, ' + game.stats.misses + (game.stats.misses === 1 ? ' shot' : ' shots') +
        ' into the leaves, in ' + game.round + (game.round === 1 ? ' round.' : ' rounds.');
      this.overlayHint.textContent = 'Press Enter to Skirmish Again · R for a new seed';
    } else {
      this.overlay.classList.add('overlay-lose');
      this.overlayTitle.textContent = 'The Watch has fallen.';
      this.overlayBody.innerHTML =
        'The raid made the bridges. ' + game.stats.kills + ' raiders took the field with them, in ' +
        game.round + ' rounds.';
      this.overlayHint.textContent = 'Press Enter to try again · R for a new seed';
    }
  };

  Hud.prototype.hideOverlay = function () {
    this.overlay.classList.add('hidden');
  };

  TB.Hud = Hud;
})(TB);
