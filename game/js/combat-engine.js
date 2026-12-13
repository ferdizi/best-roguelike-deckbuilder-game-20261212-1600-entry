/* Ashen Deck — the combat engine: turns, energy, block, statuses and
   telegraphed enemy intents. Pure state transitions; every action returns
   a list of events the renderer turns into numbers, flashes and sound. */
(function () {
  'use strict';
  var AD = window.AD = window.AD || {};

  function shuffle(list, rng) {
    for (var i = list.length - 1; i > 0; i--) {
      var j = Math.floor(rng() * (i + 1));
      var t = list[i]; list[i] = list[j]; list[j] = t;
    }
    return list;
  }

  function rollIntent(run, foe) {
    var type = AD.enemyById(foe.typeId);
    var moves = (type.boss && foe.hp <= foe.maxHp / 2 && type.enragedMoves)
      ? type.enragedMoves : type.moves;
    foe.intent = moves[foe.moveIndex % moves.length];
    foe.moveIndex++;
  }

  function makeEnemy(run, typeId) {
    var type = AD.enemyById(typeId);
    var hp = type.hpMin + Math.floor(run.rng() * (type.hpMax - type.hpMin + 1));
    hp = Math.round(hp * run.difficulty.enemyHp);
    var foe = {
      typeId: typeId, name: type.name, art: type.art,
      hp: hp, maxHp: hp, block: 0, str: 0,
      weak: 0, vuln: 0, burn: 0,
      intent: null, moveIndex: Math.floor(run.rng() * type.moves.length),
      elite: !!type.elite, boss: !!type.boss, dead: false
    };
    rollIntent(run, foe);
    return foe;
  }

  function startCombat(run, nodeType, floor) {
    var ids = AD.encounterFor(nodeType, floor, run.rng);
    var combat = {
      nodeType: nodeType,
      enemies: ids.map(function (id) { return makeEnemy(run, id); }),
      drawPile: shuffle(run.deck.slice(), run.rng),
      hand: [], discardPile: [], exhaustPile: [],
      energy: 3, maxEnergy: 3, turn: 1, cardsThisTurn: 0,
      playerBlock: AD.hasRelic(run, 'iron-plating') ? 8 : 0,
      playerStr: AD.hasRelic(run, 'war-drum') ? 1 : 0,
      playerWeak: 0, playerVuln: 0, playerBurn: 0,
      powers: [], over: false, won: false
    };
    run.combat = combat;
    var opening = 5 + (AD.hasRelic(run, 'traveler-boots') ? 2 : 0);
    drawCards(run, opening);
    return combat;
  }

  function drawCards(run, count) {
    var combat = run.combat;
    for (var i = 0; i < count; i++) {
      if (combat.drawPile.length === 0) {
        if (combat.discardPile.length === 0) return;
        combat.drawPile = shuffle(combat.discardPile, run.rng);
        combat.discardPile = [];
      }
      if (combat.hand.length >= 10) return;
      combat.hand.push(combat.drawPile.pop());
    }
  }

  function livingEnemies(combat) {
    return combat.enemies.filter(function (e) { return !e.dead; });
  }

  /* Damage numbers: strength adds, Weak cuts a quarter, Vulnerable
     multiplies by half again, Block soaks what it can. */
  function strikeAmount(base, strength, weak, targetVuln) {
    var amount = base + strength;
    if (weak > 0) amount = Math.floor(amount * 0.75);
    if (targetVuln > 0) amount = Math.floor(amount * 1.5);
    return Math.max(0, amount);
  }

  function damageEnemy(run, foe, amount, events) {
    if (foe.dead) return;
    var blocked = Math.min(foe.block, amount);
    foe.block -= blocked;
    var dealt = amount - blocked;
    foe.hp -= dealt;
    run.stats.damageDealt += dealt;
    events.push({
      type: 'damage', target: 'enemy', index: run.combat.enemies.indexOf(foe),
      amount: dealt, blocked: blocked
    });
    if (foe.hp <= 0 && !foe.dead) {
      foe.hp = 0;
      foe.dead = true;
      events.push({ type: 'death', index: run.combat.enemies.indexOf(foe) });
    }
  }

  function damagePlayer(run, amount, isAttack, events) {
    var combat = run.combat;
    var total = amount;
    if (combat.playerVuln > 0 && isAttack) total = Math.floor(total * 1.5);
    var blocked = Math.min(combat.playerBlock, total);
    combat.playerBlock -= blocked;
    var dealt = total - blocked;
    run.hp -= dealt;
    events.push({ type: 'damage', target: 'player', amount: dealt, blocked: blocked });
    if (run.hp <= 0 && AD.hasRelic(run, 'phoenix-ash') && !run.phoenixUsed) {
      run.phoenixUsed = true;
      run.hp = Math.max(1, Math.floor(run.maxHp * 0.3));
      events.push({ type: 'phoenix' });
    }
  }

  function thornsTotal(run) {
    var total = AD.hasRelic(run, 'bronze-scales') ? 3 : 0;
    run.combat.powers.forEach(function (p) {
      if (p.kind === 'thorns') total += p.n;
    });
    return total;
  }

  function checkCombatEnd(run, events) {
    var combat = run.combat;
    if (combat.over) return;
    if (livingEnemies(combat).length === 0) {
      combat.over = true;
      combat.won = true;
      events.push({ type: 'victory' });
    } else if (run.hp <= 0) {
      run.hp = 0;
      combat.over = true;
      combat.won = false;
      events.push({ type: 'defeat' });
    }
  }

  function canPlay(run, handIndex) {
    var combat = run.combat;
    if (!combat || combat.over) return false;
    var entry = combat.hand[handIndex];
    if (!entry) return false;
    return AD.resolveCard(entry).cost <= combat.energy;
  }

  function playCard(run, handIndex, targetIndex) {
    var combat = run.combat;
    var events = [];
    if (!canPlay(run, handIndex)) return events;
    var entry = combat.hand[handIndex];
    var card = AD.resolveCard(entry);
    combat.energy -= card.cost;
    combat.cardsThisTurn++;
    combat.hand.splice(handIndex, 1);
    events.push({ type: 'play', card: card });

    var targets = [];
    if (card.target === 'all') targets = livingEnemies(combat);
    else if (card.target === 'enemy') {
      var foe = combat.enemies[targetIndex];
      if (!foe || foe.dead) foe = livingEnemies(combat)[0];
      if (foe) targets = [foe];
    }

    var fx = card.fx;
    targets.forEach(function (foe) {
      if (fx.vuln) foe.vuln += fx.vuln;
      if (fx.weak) foe.weak += fx.weak;
      if (fx.burn) foe.burn += fx.burn;
      if (fx.dmg || fx.dmgEqualBlock) {
        var base = fx.dmgEqualBlock ? combat.playerBlock : fx.dmg;
        if (fx.bonusVsVuln && foe.vuln > 0) base += fx.bonusVsVuln;
        var hits = fx.hits || 1;
        for (var h = 0; h < hits; h++) {
          damageEnemy(run, foe,
            strikeAmount(base, combat.playerStr, combat.playerWeak, foe.vuln),
            events);
        }
      }
    });
    if (fx.block) {
      combat.playerBlock += fx.block;
      events.push({ type: 'block', amount: fx.block });
    }
    if (fx.str) combat.playerStr += fx.str;
    if (fx.energy) combat.energy += fx.energy;
    if (fx.loseHp) {
      run.hp -= fx.loseHp;
      events.push({ type: 'damage', target: 'player', amount: fx.loseHp, blocked: 0 });
    }
    if (fx.heal) {
      AD.healRun(run, fx.heal);
      events.push({ type: 'heal', amount: fx.heal });
    }
    if (fx.power) combat.powers.push(fx.power);
    if (fx.draw) drawCards(run, fx.draw);

    if (card.type === 'power') {
      /* Powers stay in play; they leave the deck for this combat. */
    } else if (card.exhaust) {
      combat.exhaustPile.push(entry);
    } else {
      combat.discardPile.push(entry);
    }
    checkCombatEnd(run, events);
    return events;
  }

  function enemyActs(run, foe, events) {
    var combat = run.combat;
    if (foe.burn > 0) {
      var burnDmg = foe.burn;
      foe.burn = Math.max(0, foe.burn - 1);
      foe.hp -= burnDmg;
      run.stats.damageDealt += burnDmg;
      events.push({
        type: 'burn', target: 'enemy',
        index: combat.enemies.indexOf(foe), amount: burnDmg, blocked: 0
      });
      if (foe.hp <= 0) {
        foe.hp = 0; foe.dead = true;
        events.push({ type: 'death', index: combat.enemies.indexOf(foe) });
        return;
      }
    }
    var move = foe.intent;
    if (!move) return;
    events.push({ type: 'enemyMove', index: combat.enemies.indexOf(foe), move: move });
    if (move.kind === 'attack') {
      var hits = move.hits || 1;
      for (var h = 0; h < hits; h++) {
        var per = move.dmg + foe.str + run.difficulty.enemyDmg;
        if (foe.weak > 0) per = Math.floor(per * 0.75);
        damagePlayer(run, per, true, events);
        var thorns = thornsTotal(run);
        if (thorns > 0 && !foe.dead) damageEnemy(run, foe, thorns, events);
        if (run.hp <= 0) return;
      }
    } else if (move.kind === 'defend') {
      foe.block += move.block;
      if (move.str) foe.str += move.str;
    } else if (move.kind === 'buff') {
      foe.str += move.str;
    } else if (move.kind === 'debuff') {
      if (move.burn) combat.playerBurn += move.burn;
      if (move.weak) combat.playerWeak += move.weak;
      if (move.vuln) combat.playerVuln += move.vuln;
      events.push({ type: 'debuffed', move: move });
    }
  }

  function endTurn(run) {
    var combat = run.combat;
    var events = [];
    if (!combat || combat.over) return events;

    combat.hand.forEach(function (entry) {
      var card = AD.resolveCard(entry);
      if (card.ethereal) combat.exhaustPile.push(entry);
      else combat.discardPile.push(entry);
    });
    combat.hand = [];

    combat.enemies.forEach(function (foe) {
      if (!foe.dead && run.hp > 0) enemyActs(run, foe, events);
    });
    checkCombatEnd(run, events);
    if (combat.over) return events;

    combat.enemies.forEach(function (foe) {
      if (foe.weak > 0) foe.weak--;
      if (foe.vuln > 0) foe.vuln--;
      if (!foe.dead) rollIntent(run, foe);
    });

    combat.turn++;
    combat.cardsThisTurn = 0;
    combat.playerBlock = 0;
    combat.energy = combat.maxEnergy;
    if (combat.playerBurn > 0) {
      var burnDmg = combat.playerBurn;
      combat.playerBurn = Math.max(0, combat.playerBurn - 1);
      run.hp -= burnDmg;
      events.push({ type: 'burn', target: 'player', amount: burnDmg, blocked: 0 });
      checkCombatEnd(run, events);
      if (combat.over) return events;
    }
    if (combat.playerWeak > 0) combat.playerWeak--;
    if (combat.playerVuln > 0) combat.playerVuln--;

    var extraDraw = 0;
    combat.powers.forEach(function (p) {
      if (p.kind === 'strPerTurn') combat.playerStr += p.n;
      if (p.kind === 'blockPerTurn') combat.playerBlock += p.n;
      if (p.kind === 'drawPerTurn') extraDraw += p.n;
    });
    drawCards(run, 5 + extraDraw);
    events.push({ type: 'newTurn', turn: combat.turn });
    return events;
  }

  AD.startCombat = startCombat;
  AD.drawCards = drawCards;
  AD.canPlayCard = canPlay;
  AD.playCard = playCard;
  AD.endTurn = endTurn;
  AD.livingEnemies = livingEnemies;
})();
