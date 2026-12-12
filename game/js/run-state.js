/* Ashen Deck — run state: the hero, the deck they carry, relics, gold and
   the tally a finished run is remembered by. */
(function () {
  'use strict';
  var AD = window.AD = window.AD || {};

  var RELICS = [
    { id: 'ember-heart', name: 'Ember Heart', icon: '♥',
      text: 'Raise max HP by 12 and heal 12.' },
    { id: 'bronze-scales', name: 'Bronze Scales', icon: '✦',
      text: 'Whenever you are attacked, deal 3 damage back.' },
    { id: 'war-drum', name: 'War Drum', icon: '◉',
      text: 'Start each combat with 1 Strength.' },
    { id: 'traveler-boots', name: "Traveler's Boots", icon: '➤',
      text: 'Draw 2 extra cards on the first turn of combat.' },
    { id: 'golden-idol', name: 'Golden Idol', icon: '♜',
      text: 'Gain 40% more gold from battles.' },
    { id: 'blood-vial', name: 'Blood Vial', icon: '♦',
      text: 'Heal 3 HP after each combat.' },
    { id: 'iron-plating', name: 'Iron Plating', icon: '⬣',
      text: 'Start each combat with 8 Block.' },
    { id: 'phoenix-ash', name: 'Phoenix Ash', icon: '♨',
      text: 'The first time you would die, revive at 30% HP instead.' }
  ];

  var DIFFICULTIES = [
    { id: 0, name: 'Ember I', blurb: 'The standard climb', enemyHp: 1, enemyDmg: 0 },
    { id: 1, name: 'Ember II', blurb: 'Hardier foes', enemyHp: 1.18, enemyDmg: 1 },
    { id: 2, name: 'Ember III', blurb: 'The King is waiting', enemyHp: 1.35, enemyDmg: 2 }
  ];

  function relicById(id) {
    for (var i = 0; i < RELICS.length; i++) {
      if (RELICS[i].id === id) return RELICS[i];
    }
    return null;
  }

  function newRun(seed, difficultyId) {
    var difficulty = DIFFICULTIES[difficultyId || 0];
    return {
      seed: seed,
      rng: AD.mulberry32(seed ^ 0x9E3779B9),
      difficulty: difficulty,
      map: AD.generateMap(seed),
      currentNodeId: null,
      floor: 0,
      hp: 72,
      maxHp: 72,
      gold: 99,
      deck: AD.starterDeck(),
      relics: [],
      phoenixUsed: false,
      screen: 'map',
      combat: null,
      pendingReward: null,
      shop: null,
      event: null,
      stats: {
        battlesWon: 0, elitesSlain: 0, cardsDrafted: 0,
        damageDealt: 0, goldEarned: 0, floorsClimbed: 0
      },
      victory: false
    };
  }

  function hasRelic(run, id) { return run.relics.indexOf(id) !== -1; }

  function gainRelic(run, id) {
    if (hasRelic(run, id)) return false;
    run.relics.push(id);
    if (id === 'ember-heart') {
      run.maxHp += 12;
      run.hp = Math.min(run.maxHp, run.hp + 12);
    }
    return true;
  }

  function heal(run, amount) {
    run.hp = Math.min(run.maxHp, run.hp + amount);
  }

  function gainGold(run, amount, fromBattle) {
    var gained = amount;
    if (fromBattle && hasRelic(run, 'golden-idol')) {
      gained = Math.round(amount * 1.4);
    }
    run.gold += gained;
    run.stats.goldEarned += gained;
    return gained;
  }

  AD.RELICS = RELICS;
  AD.DIFFICULTIES = DIFFICULTIES;
  AD.relicById = relicById;
  AD.newRun = newRun;
  AD.hasRelic = hasRelic;
  AD.gainRelic = gainRelic;
  AD.healRun = heal;
  AD.gainGold = gainGold;
})();
