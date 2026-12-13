/* Ashen Deck — the conductor: screens, input, animation timing and the
   screenshot demo states. Game rules live in the engine; this file only
   asks it questions and shows the answers. */
(function () {
  'use strict';
  var AD = window.AD;

  var ui = {
    screen: 'menu',
    difficulty: 0,
    run: null,
    selectedCard: null,
    raisedCard: null,
    busy: false,
    banner: null,
    shake: false,
    hitIndex: null,
    lungeIndex: null,
    playerLunge: false,
    staticFx: null,
    eventResult: null,
    overlayCards: null,
    overlayTitle: '',
    overlaySub: '',
    overlayPick: null
  };

  var app = document.getElementById('app');
  var overlay = document.getElementById('overlay');
  var fxLayer = document.getElementById('fx-layer');
  var stage = document.getElementById('stage');
  document.getElementById('backdrop').innerHTML = AD.render.backdrop();

  function fitStage() {
    var scale = Math.min(window.innerWidth / 1280, window.innerHeight / 800);
    stage.style.transform = 'scale(' + scale + ')';
  }
  window.addEventListener('resize', fitStage);
  fitStage();

  function render() {
    var run = ui.run;
    if (ui.screen === 'menu') app.innerHTML = AD.render.menu(ui);
    else if (ui.screen === 'combat') app.innerHTML = AD.render.combat(run, ui);
    else if (ui.screen === 'map') app.innerHTML = AD.render.map(run, ui);
    else if (ui.screen === 'reward') app.innerHTML = AD.render.reward(run, ui);
    else if (ui.screen === 'shop') app.innerHTML = AD.render.shop(run, ui);
    else if (ui.screen === 'rest') app.innerHTML = AD.render.rest(run, ui);
    else if (ui.screen === 'event') app.innerHTML = AD.render.event(run, ui);
    else if (ui.screen === 'summary') app.innerHTML = AD.render.summary(run, ui);
    overlay.innerHTML = ui.overlayCards ? AD.render.deckOverlay(run, ui) : '';
  }

  function toast(text) {
    var el = document.createElement('div');
    el.className = 'toast';
    el.textContent = text;
    fxLayer.appendChild(el);
    setTimeout(function () { el.remove(); }, 2400);
  }

  function showBanner(text) {
    ui.banner = text;
    render();
    setTimeout(function () {
      if (ui.banner === text) { ui.banner = null; render(); }
    }, 1150);
  }

  /* Floating combat numbers, placed over the combatant they belong to. */
  function floatNumber(text, cls, enemyIndex) {
    var fighters = app.querySelectorAll('.combatant');
    var el = enemyIndex === null || enemyIndex === undefined
      ? fighters[0] : fighters[enemyIndex + 1];
    var x = 210, y = 300;
    if (el) {
      var stageRect = stage.getBoundingClientRect();
      var rect = el.getBoundingClientRect();
      var scale = stageRect.width / 1280;
      x = (rect.left - stageRect.left) / scale + rect.width / scale / 2;
      y = (rect.top - stageRect.top) / scale + 90;
    }
    var num = document.createElement('div');
    num.className = 'float-num ' + (cls || '');
    num.textContent = text;
    num.style.left = x + 'px';
    num.style.top = y + 'px';
    fxLayer.appendChild(num);
    setTimeout(function () { num.remove(); }, 1050);
  }

  function animateEvents(events) {
    var delay = 0;
    events.forEach(function (ev) {
      setTimeout(function () {
        if (ev.type === 'damage' || ev.type === 'burn') {
          var where = ev.target === 'player' ? null : ev.index;
          if (ev.amount > 0) {
            floatNumber('-' + ev.amount, ev.target === 'player' ? 'hurt' : '', where);
            if (ev.amount >= 14) AD.sound.bigHit(); else AD.sound.hit();
            if (ev.target === 'enemy') {
              ui.hitIndex = ev.index;
              if (ev.amount >= 14) ui.shake = true;
            } else if (ev.amount >= 10) ui.shake = true;
          } else if (ev.blocked > 0) {
            floatNumber('Blocked', 'blocked', where);
            AD.sound.block();
          }
          render();
          setTimeout(function () {
            ui.hitIndex = null; ui.shake = false; render();
          }, 340);
        } else if (ev.type === 'block') {
          floatNumber('+' + ev.amount + ' Block', 'blocked', null);
          AD.sound.block();
        } else if (ev.type === 'heal') {
          floatNumber('+' + ev.amount + ' HP', 'heal', null);
          AD.sound.heal();
        } else if (ev.type === 'death') {
          AD.sound.death();
        } else if (ev.type === 'phoenix') {
          toast('Phoenix Ash burns — you rise again!');
          AD.sound.heal();
        }
      }, delay);
      delay += 150;
    });
    return delay;
  }

  function afterCombatCheck() {
    var run = ui.run;
    var combat = run.combat;
    if (!combat.over) return false;
    ui.busy = true;
    if (combat.won) {
      AD.sound.victory();
      run.stats.battlesWon++;
      if (combat.nodeType === 'elite') run.stats.elitesSlain++;
      if (combat.nodeType === 'boss') {
        run.victory = true;
        setTimeout(function () {
          ui.screen = 'summary'; ui.busy = false; render();
        }, 1100);
        return true;
      }
      var spoils = AD.combatSpoils(run, combat.nodeType);
      run.pendingReward = spoils;
      setTimeout(function () {
        ui.screen = 'reward'; ui.busy = false; render();
        AD.sound.coin();
      }, 1000);
    } else {
      AD.sound.defeat();
      run.victory = false;
      setTimeout(function () {
        ui.screen = 'summary'; ui.busy = false; render();
      }, 1100);
    }
    return true;
  }

  function tryPlayCard(handIndex, targetIndex) {
    var run = ui.run;
    if (ui.busy || ui.screen !== 'combat') return;
    ui.staticFx = null;
    var combat = run.combat;
    var entry = combat.hand[handIndex];
    if (!entry) return;
    var card = AD.resolveCard(entry);
    if (!AD.canPlayCard(run, handIndex)) {
      toast('Not enough Energy for ' + card.name);
      return;
    }
    var living = AD.livingEnemies(combat);
    if (card.target === 'enemy' && living.length > 1 &&
        (targetIndex === null || targetIndex === undefined)) {
      ui.selectedCard = handIndex;
      render();
      return;
    }
    ui.selectedCard = null;
    ui.raisedCard = null;
    AD.sound.cardPlay();
    if (card.type === 'attack') {
      ui.playerLunge = true;
      setTimeout(function () { ui.playerLunge = false; render(); }, 360);
    }
    var events = AD.playCard(run, handIndex, targetIndex);
    render();
    animateEvents(events);
    afterCombatCheck();
  }

  function doEndTurn() {
    var run = ui.run;
    if (ui.busy || ui.screen !== 'combat' || run.combat.over) return;
    ui.busy = true;
    ui.staticFx = null;
    ui.selectedCard = null;
    ui.raisedCard = null;
    showBanner('Enemy Turn');
    AD.sound.turn();
    setTimeout(function () {
      var events = AD.endTurn(run);
      var firstMove = events.filter(function (e) { return e.type === 'enemyMove'; })[0];
      if (firstMove) {
        ui.lungeIndex = firstMove.index;
        setTimeout(function () { ui.lungeIndex = null; render(); }, 380);
      }
      render();
      var wait = animateEvents(events);
      setTimeout(function () {
        ui.busy = false;
        if (!afterCombatCheck()) {
          showBanner('Your Turn');
          render();
        }
      }, Math.max(420, wait));
    }, 620);
  }

  function enterNode(nodeId) {
    var run = ui.run;
    var node = AD.nodeById(run.map, nodeId);
    if (!node) return;
    node.visited = true;
    run.currentNodeId = nodeId;
    run.floor = node.row + 1;
    run.stats.floorsClimbed = Math.max(run.stats.floorsClimbed, run.floor);
    AD.sound.click();
    if (node.type === 'battle' || node.type === 'elite' || node.type === 'boss') {
      AD.startCombat(run, node.type, run.floor);
      ui.screen = 'combat';
      render();
      showBanner(node.type === 'boss' ? 'The Ashen King'
        : node.type === 'elite' ? 'Elite!' : 'Battle');
    } else if (node.type === 'rest') {
      ui.screen = 'rest'; render();
    } else if (node.type === 'shop') {
      run.shop = AD.shopStock(run);
      ui.screen = 'shop'; render();
    } else if (node.type === 'event') {
      run.event = AD.randomEvent(run);
      ui.eventResult = null;
      ui.screen = 'event'; render();
    }
  }

  function startRun(seed) {
    ui.run = AD.newRun(seed, ui.difficulty);
    ui.selectedCard = null;
    ui.raisedCard = null;
    ui.busy = false;
    ui.screen = 'map';
    AD.startDrone();
    render();
  }

  function openOverlay(title, sub, cards, pick) {
    ui.overlayTitle = title;
    ui.overlaySub = sub;
    ui.overlayCards = cards;
    ui.overlayPick = pick || null;
    render();
  }

  var actions = {
    'pick-difficulty': function (el) {
      ui.difficulty = Number(el.dataset.index);
      AD.sound.click();
      render();
    },
    'new-run': function () {
      AD.sound.click();
      startRun((Date.now() % 1000000000) | 0);
    },
    'back-to-menu': function () {
      ui.screen = 'menu';
      ui.run = null;
      render();
    },
    'toggle-mute': function () {
      AD.setMuted(!AD.isMuted());
      render();
    },
    'view-deck': function () {
      openOverlay('Your Deck', ui.run.deck.length + ' cards — the whole climb, in your hand.',
        ui.run.deck.slice(), null);
    },
    'view-pile': function (el) {
      var combat = ui.run.combat;
      if (!combat) return;
      if (el.dataset.index === 'draw') {
        openOverlay('Draw Pile', combat.drawPile.length + ' cards waiting.',
          combat.drawPile.slice(), null);
      } else {
        openOverlay('Discard Pile', combat.discardPile.length + ' cards spent.',
          combat.discardPile.slice(), null);
      }
    },
    'close-overlay': function () {
      ui.overlayCards = null;
      ui.overlayPick = null;
      render();
    },
    'overlay-pick': function (el) {
      var run = ui.run;
      var index = Number(el.dataset.index);
      var entry = ui.overlayCards[index];
      if (ui.overlayPick === 'upgrade') {
        entry.upgraded = true;
        toast(AD.cardById(entry.id).name + ' upgraded!');
        AD.sound.coin();
        ui.overlayCards = null; ui.overlayPick = null;
        ui.screen = 'map';
      } else if (ui.overlayPick === 'remove') {
        var at = run.deck.indexOf(entry);
        if (at !== -1) run.deck.splice(at, 1);
        run.gold -= run.shop.removePrice;
        run.shop.removeUsed = true;
        toast(AD.cardById(entry.id).name + ' removed from your deck.');
        ui.overlayCards = null; ui.overlayPick = null;
      }
      render();
    },
    'enter-node': function (el) { enterNode(Number(el.dataset.index)); },
    'play-card': function (el) { tryPlayCard(Number(el.dataset.index), null); },
    'target-enemy': function (el) {
      if (ui.selectedCard !== null) {
        tryPlayCard(ui.selectedCard, Number(el.dataset.index));
      }
    },
    'end-turn': function () { doEndTurn(); },
    'draft-card': function (el) {
      var run = ui.run;
      var entry = run.pendingReward.choices[Number(el.dataset.index)];
      run.deck.push(entry);
      run.stats.cardsDrafted++;
      toast(AD.cardById(entry.id).name + ' added to your deck.');
      AD.sound.cardPlay();
      run.pendingReward = null;
      ui.screen = 'map';
      render();
    },
    'skip-draft': function () {
      AD.gainGold(ui.run, 15, false);
      AD.sound.coin();
      ui.run.pendingReward = null;
      ui.screen = 'map';
      render();
    },
    'buy-card': function (el) {
      var run = ui.run;
      var item = run.shop.cards[Number(el.dataset.index)];
      if (item.sold) return;
      if (run.gold < item.price) { toast('Not enough gold.'); return; }
      run.gold -= item.price;
      item.sold = true;
      run.deck.push(item.entry);
      run.stats.cardsDrafted++;
      AD.sound.coin();
      toast(AD.cardById(item.entry.id).name + ' added to your deck.');
      render();
    },
    'buy-relic': function () {
      var run = ui.run;
      var item = run.shop.relic;
      if (!item || item.sold) return;
      if (run.gold < item.price) { toast('Not enough gold.'); return; }
      run.gold -= item.price;
      item.sold = true;
      AD.gainRelic(run, item.id);
      AD.sound.coin();
      toast(AD.relicById(item.id).name + ' claimed!');
      render();
    },
    'buy-remove': function () {
      var run = ui.run;
      if (run.shop.removeUsed || run.gold < run.shop.removePrice) return;
      openOverlay('Remove a Card', 'Choose a card to strike from your deck forever.',
        run.deck.slice(), 'remove');
    },
    'leave-room': function () {
      ui.eventResult = null;
      ui.screen = 'map';
      AD.sound.click();
      render();
    },
    'rest-heal': function () {
      var run = ui.run;
      AD.healRun(run, Math.floor(run.maxHp * 0.3));
      AD.sound.heal();
      toast('You rest. The fire keeps watch.');
      ui.screen = 'map';
      render();
    },
    'rest-upgrade': function () {
      var plain = ui.run.deck.filter(function (e) { return !e.upgraded; });
      if (!plain.length) { toast('Every card is already upgraded.'); return; }
      openOverlay('Smith a Card', 'Choose a card to upgrade permanently.',
        plain, 'upgrade');
    },
    'event-choice': function (el) {
      var run = ui.run;
      var choice = run.event.choices[Number(el.dataset.index)];
      ui.eventResult = choice.apply(run);
      AD.sound.click();
      render();
    }
  };

  document.addEventListener('click', function (event) {
    var el = event.target.closest('[data-action]');
    if (!el) return;
    var action = actions[el.dataset.action];
    if (action) action(el, event);
  });

  document.addEventListener('keydown', function (event) {
    if (ui.screen !== 'combat') {
      if (event.key === 'Escape' && ui.overlayCards) actions['close-overlay']();
      return;
    }
    if (event.key >= '1' && event.key <= '9') {
      tryPlayCard(Number(event.key) - 1, null);
    } else if (event.key === 'e' || event.key === 'E' || event.key === ' ') {
      event.preventDefault();
      doEndTurn();
    } else if (event.key === 'Escape') {
      ui.selectedCard = null;
      ui.overlayCards = null;
      render();
    }
  });

  /* ---------- screenshot demo states (?shot=combat|map|reward|boss) ---------- */
  function demoRun(seed) {
    var run = AD.newRun(seed, 0);
    run.hp = 54; run.gold = 137; run.floor = 6;
    run.stats.floorsClimbed = 6;
    AD.gainRelic(run, 'war-drum');
    AD.gainRelic(run, 'bronze-scales');
    AD.gainRelic(run, 'blood-vial');
    ['sunder', 'twin-fangs', 'ash-veil', 'rally', 'kindle', 'quick-step']
      .forEach(function (id) { run.deck.push({ id: id, upgraded: false }); });
    run.deck[2].upgraded = true;
    return run;
  }

  function shotCombat(seed) {
    var run = demoRun(seed);
    AD.startCombat(run, 'battle', 6);
    var c = run.combat;
    c.enemies = [];
    var cultist = {
      typeId: 'hollow-cultist', name: 'Hollow Cultist', art: 'cultist',
      hp: 38, maxHp: 52, block: 0, str: 2, weak: 0, vuln: 1, burn: 3,
      intent: { kind: 'attack', dmg: 7, label: 'Ritual Dagger' },
      moveIndex: 2, elite: false, boss: false, dead: false
    };
    var hound = {
      typeId: 'bone-hound', name: 'Bone Hound', art: 'hound',
      hp: 29, maxHp: 37, block: 0, str: 0, weak: 0, vuln: 0, burn: 0,
      intent: { kind: 'attack', dmg: 4, hits: 2, label: 'Double Bite' },
      moveIndex: 1, elite: false, boss: false, dead: false
    };
    c.enemies = [cultist, hound];
    c.hand = [
      { id: 'ember-bolt', upgraded: true },
      { id: 'sunder', upgraded: false },
      { id: 'ash-veil', upgraded: false },
      { id: 'twin-fangs', upgraded: false },
      { id: 'rally', upgraded: false }
    ];
    c.drawPile = run.deck.slice(0, 14);
    c.discardPile = run.deck.slice(0, 6);
    c.energy = 3;
    c.playerBlock = 9;
    c.playerStr = 1;
    c.powers = [{ kind: 'thorns', n: 3 }];
    c.cardsThisTurn = 2;
    c.turn = 3;
    ui.run = run;
    ui.screen = 'combat';
    ui.raisedCard = 1;
    ui.staticFx = [
      { slash: true, x: 726, y: 196 },
      { text: '-14', x: 846, y: 164 },
      { text: '-6', cls: 'hurt', x: 1136, y: 196 }
    ];
    render();
  }

  function shotBoss(seed) {
    var run = demoRun(seed);
    run.hp = 61; run.floor = 13; run.gold = 212;
    AD.gainRelic(run, 'iron-plating');
    AD.startCombat(run, 'boss', 13);
    var c = run.combat;
    c.enemies[0].hp = 132;
    c.enemies[0].intent = { kind: 'attack', dmg: 22, label: 'Throne Slam' };
    c.enemies[0].burn = 4;
    c.hand = [
      { id: 'phoenix-strike', upgraded: false },
      { id: 'bulwark', upgraded: false },
      { id: 'demon-heart', upgraded: false },
      { id: 'ember-storm', upgraded: false },
      { id: 'expose', upgraded: true }
    ];
    c.drawPile = run.deck.slice(0, 11);
    c.discardPile = run.deck.slice(0, 9);
    c.energy = 3;
    c.playerBlock = 12;
    c.playerStr = 2;
    c.powers = [{ kind: 'thorns', n: 3 }];
    c.cardsThisTurn = 3;
    c.turn = 4;
    ui.run = run;
    ui.screen = 'combat';
    ui.raisedCard = 3;
    ui.staticFx = [
      { slash: true, x: 880, y: 210 },
      { text: '-22', x: 1004, y: 180 }
    ];
    render();
  }

  function shotMap(seed) {
    var run = demoRun(seed);
    run.hp = 58; run.gold = 164;
    var node = run.map.rows[0][1];
    for (var row = 0; row <= 5; row++) {
      node.visited = true;
      run.currentNodeId = node.id;
      if (row < 5) {
        var nextId = node.links[0];
        node = AD.nodeById(run.map, nextId);
      }
    }
    run.floor = 6;
    ui.run = run;
    ui.screen = 'map';
    render();
  }

  function shotReward(seed) {
    var run = demoRun(seed);
    run.floor = 7;
    AD.gainRelic(run, 'golden-idol');
    run.pendingReward = {
      gold: 34,
      relicId: 'golden-idol',
      choices: [
        { id: 'fireball', upgraded: false },
        { id: 'demon-heart', upgraded: false },
        { id: 'cinder-rain', upgraded: false }
      ]
    };
    ui.run = run;
    ui.screen = 'reward';
    render();
  }

  var params = new URLSearchParams(window.location.search);
  var shot = params.get('shot');
  var seed = Number(params.get('seed') || 7);
  if (shot === 'combat') shotCombat(seed);
  else if (shot === 'boss') shotBoss(seed);
  else if (shot === 'map') shotMap(seed);
  else if (shot === 'reward') shotReward(seed);
  else render();

  /* Hooks for the headless smoke test. */
  window.__ashenDeck = {
    ui: ui, AD: AD, startRun: startRun, enterNode: enterNode,
    tryPlayCard: tryPlayCard, doEndTurn: doEndTurn, render: render
  };
})();
