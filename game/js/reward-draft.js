/* Ashen Deck — what a room gives back: card drafts, gold, relics, shop
   stock, campfire choices and the strange events between fights. */
(function () {
  'use strict';
  var AD = window.AD = window.AD || {};

  function pickWeightedRarity(run, nodeType) {
    var roll = run.rng();
    var rareChance = nodeType === 'elite' ? 0.22 : nodeType === 'boss' ? 0.6 : 0.07;
    var uncommonChance = nodeType === 'elite' ? 0.45 : 0.32;
    if (roll < rareChance) return 'rare';
    if (roll < rareChance + uncommonChance) return 'uncommon';
    return 'common';
  }

  function draftChoices(run, nodeType, count) {
    var pool = AD.draftPool();
    var choices = [];
    var guard = 0;
    while (choices.length < count && guard++ < 200) {
      var rarity = pickWeightedRarity(run, nodeType);
      var ofRarity = pool.filter(function (c) { return c.rarity === rarity; });
      var pick = ofRarity[Math.floor(run.rng() * ofRarity.length)];
      if (choices.indexOf(pick.id) === -1) choices.push(pick.id);
    }
    return choices.map(function (id) { return { id: id, upgraded: false }; });
  }

  function unownedRelics(run) {
    return AD.RELICS.filter(function (r) { return !AD.hasRelic(run, r.id); });
  }

  function randomRelic(run) {
    var pool = unownedRelics(run);
    if (!pool.length) return null;
    return pool[Math.floor(run.rng() * pool.length)].id;
  }

  /* Spoils for winning a fight, before the player picks a card. */
  function combatSpoils(run, nodeType) {
    var gold;
    if (nodeType === 'boss') gold = 120;
    else if (nodeType === 'elite') gold = 55 + Math.floor(run.rng() * 30);
    else gold = 18 + Math.floor(run.rng() * 22);
    var gained = AD.gainGold(run, gold, true);
    var relicId = (nodeType === 'elite' || nodeType === 'boss')
      ? randomRelic(run) : null;
    if (relicId) AD.gainRelic(run, relicId);
    if (AD.hasRelic(run, 'blood-vial')) AD.healRun(run, 3);
    return {
      gold: gained,
      relicId: relicId,
      choices: draftChoices(run, nodeType, 3)
    };
  }

  var CARD_PRICE = { common: 55, uncommon: 85, rare: 150 };

  function shopStock(run) {
    var cards = draftChoices(run, 'elite', 4).map(function (entry) {
      var card = AD.cardById(entry.id);
      var price = CARD_PRICE[card.rarity] || 60;
      price = Math.round(price * (0.9 + run.rng() * 0.25));
      return { entry: entry, price: price, sold: false };
    });
    var relicId = randomRelic(run);
    return {
      cards: cards,
      relic: relicId ? { id: relicId, price: 160, sold: false } : null,
      removePrice: 75,
      removeUsed: false
    };
  }

  var EVENTS = [
    {
      id: 'shrine', title: 'Shrine of Cinders',
      text: 'A shrine of black glass breathes warm air. Offerings of ash ' +
        'have been left by climbers who never came down. The flame leans ' +
        'toward you, waiting to see what you will trade.',
      choices: [
        { label: 'Rest in the warmth', detail: 'Heal 18 HP',
          apply: function (run) { AD.healRun(run, 18); return 'Warmth knits your wounds.'; } },
        { label: 'Breathe the deep ash', detail: 'Gain 8 max HP, lose 6 HP',
          apply: function (run) {
            run.maxHp += 8; run.hp = Math.max(1, run.hp - 6);
            return 'Your lungs burn, then hold more air than before.';
          } }
      ]
    },
    {
      id: 'gambler', title: 'The Ash Gambler',
      text: 'A hooded figure shuffles three cups on a tombstone. "One ' +
        'ember under one cup, climber. Double your stake, or feed the ' +
        'mountain." The cups never stop moving.',
      choices: [
        { label: 'Stake 40 gold', detail: '50% to win 90 gold',
          apply: function (run) {
            if (run.gold < 40) return 'You cannot cover the stake.';
            run.gold -= 40;
            if (run.rng() < 0.5) {
              AD.gainGold(run, 90, false);
              return 'The ember was yours all along. +90 gold.';
            }
            return 'Empty cup. The mountain eats well tonight.';
          } },
        { label: 'Walk away', detail: 'Keep your gold',
          apply: function () { return 'The cups keep shuffling behind you.'; } }
      ]
    },
    {
      id: 'chest', title: 'A Chest, Breathing',
      text: 'The chest is warm. Something inside shifts its weight when ' +
        'you approach, and a smell of cedar and old coins leaks from ' +
        'the seam. It might be treasure. It might be teeth.',
      choices: [
        { label: 'Force it open', detail: 'Gain a relic, lose 9 HP',
          apply: function (run) {
            run.hp = Math.max(1, run.hp - 9);
            var id = randomRelic(run);
            if (id) {
              AD.gainRelic(run, id);
              return 'Teeth, then treasure: ' + AD.relicById(id).name + '.';
            }
            AD.gainGold(run, 80, false);
            return 'Teeth, then coins. +80 gold.';
          } },
        { label: 'Leave it breathing', detail: 'Nothing happens',
          apply: function () { return 'Some doors stay shut for a reason.'; } }
      ]
    },
    {
      id: 'forge', title: 'The Abandoned Forge',
      text: 'Coals still glow in a forge built into the mountainside. ' +
        'Whoever worked here left in a hurry, but the hammer is heavy ' +
        'and the anvil is true.',
      choices: [
        { label: 'Work the forge', detail: 'Upgrade a random card',
          apply: function (run) {
            var plain = run.deck.filter(function (e) { return !e.upgraded; });
            if (!plain.length) return 'Every card already shines.';
            var pick = plain[Math.floor(run.rng() * plain.length)];
            pick.upgraded = true;
            return AD.cardById(pick.id).name + ' is reforged, sharper.';
          } },
        { label: 'Take the scrap', detail: 'Gain 45 gold',
          apply: function (run) {
            AD.gainGold(run, 45, false);
            return 'Good steel sells anywhere. +45 gold.';
          } }
      ]
    }
  ];

  function randomEvent(run) {
    return EVENTS[Math.floor(run.rng() * EVENTS.length)];
  }

  AD.draftChoices = draftChoices;
  AD.combatSpoils = combatSpoils;
  AD.shopStock = shopStock;
  AD.randomRelic = randomRelic;
  AD.randomEvent = randomEvent;
  AD.EVENTS = EVENTS;
})();
