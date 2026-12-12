/* Ashen Deck — the bestiary: enemy types, their hit points and the intent
   patterns they telegraph. Every move is announced a turn ahead, so the
   player always plans against a known threat. */
(function () {
  'use strict';
  var AD = window.AD = window.AD || {};

  function enemy(id, name, hpMin, hpMax, art, moves, extra) {
    var e = { id: id, name: name, hpMin: hpMin, hpMax: hpMax, art: art, moves: moves };
    if (extra) { for (var k in extra) e[k] = extra[k]; }
    return e;
  }

  var ENEMIES = [
    enemy('ash-imp', 'Ash Imp', 26, 32, 'imp', [
      { kind: 'attack', dmg: 6, label: 'Claw' },
      { kind: 'debuff', burn: 3, label: 'Spit Cinders' },
      { kind: 'attack', dmg: 7, label: 'Claw' }
    ]),
    enemy('bone-hound', 'Bone Hound', 34, 40, 'hound', [
      { kind: 'attack', dmg: 4, hits: 2, label: 'Double Bite' },
      { kind: 'attack', dmg: 9, label: 'Lunge' },
      { kind: 'attack', dmg: 4, hits: 2, label: 'Double Bite' }
    ]),
    enemy('hollow-cultist', 'Hollow Cultist', 46, 54, 'cultist', [
      { kind: 'buff', str: 2, label: 'Chant' },
      { kind: 'attack', dmg: 7, label: 'Ritual Dagger' },
      { kind: 'attack', dmg: 8, label: 'Ritual Dagger' }
    ]),
    enemy('plague-rat', 'Plague Rat', 22, 28, 'rat', [
      { kind: 'attack', dmg: 5, label: 'Gnaw' },
      { kind: 'debuff', weak: 1, label: 'Sicken' },
      { kind: 'attack', dmg: 6, label: 'Gnaw' }
    ]),
    enemy('grave-archer', 'Grave Archer', 38, 44, 'archer', [
      { kind: 'attack', dmg: 8, label: 'Bone Arrow' },
      { kind: 'attack', dmg: 8, label: 'Bone Arrow' },
      { kind: 'defend', block: 9, label: 'Take Cover' }
    ]),
    enemy('ember-witch', 'Ember Witch', 42, 50, 'witch', [
      { kind: 'debuff', weak: 2, label: 'Hex' },
      { kind: 'attack', dmg: 10, label: 'Ember Bolt' },
      { kind: 'buff', str: 1, label: 'Stoke' },
      { kind: 'attack', dmg: 10, label: 'Ember Bolt' }
    ]),
    enemy('cinder-golem', 'Cinder Golem', 62, 72, 'golem', [
      { kind: 'attack', dmg: 12, label: 'Slam' },
      { kind: 'defend', block: 12, label: 'Harden' },
      { kind: 'attack', dmg: 9, label: 'Sweep' }
    ]),
    enemy('stone-sentinel', 'Stone Sentinel', 70, 80, 'sentinel', [
      { kind: 'defend', block: 14, label: 'Raise Shield' },
      { kind: 'attack', dmg: 11, label: 'Halberd' },
      { kind: 'attack', dmg: 7, hits: 2, label: 'Twin Strike' }
    ]),
    enemy('ash-slime', 'Ash Slime', 30, 38, 'slime', [
      { kind: 'debuff', vuln: 1, label: 'Corrode' },
      { kind: 'attack', dmg: 6, label: 'Splat' },
      { kind: 'attack', dmg: 8, label: 'Splat' }
    ])
  ];

  var ELITE = enemy('knight-of-cinders', 'Knight of Cinders', 108, 118, 'knight', [
    { kind: 'attack', dmg: 16, label: 'Cinderbrand' },
    { kind: 'defend', block: 14, str: 1, label: 'Oath of Ash' },
    { kind: 'attack', dmg: 6, hits: 2, label: 'Twin Brand' },
    { kind: 'attack', dmg: 18, label: 'Execution' }
  ], { elite: true });

  var BOSS = enemy('ashen-king', 'The Ashen King', 185, 185, 'king', [
    { kind: 'attack', dmg: 14, label: 'Scepter of Ruin' },
    { kind: 'buff', str: 2, label: 'Summon the Court' },
    { kind: 'attack', dmg: 22, label: 'Throne Slam' },
    { kind: 'debuff', burn: 4, label: 'Rain of Ash' }
  ], {
    boss: true,
    enragedMoves: [
      { kind: 'attack', dmg: 7, hits: 3, label: 'Fury of the Fallen' },
      { kind: 'attack', dmg: 24, label: 'Throne Slam' },
      { kind: 'debuff', weak: 2, vuln: 1, label: 'Curse of the Crown' },
      { kind: 'attack', dmg: 9, hits: 2, label: 'Twin Scepters' }
    ]
  });

  var byId = {};
  ENEMIES.forEach(function (e) { byId[e.id] = e; });
  byId[ELITE.id] = ELITE;
  byId[BOSS.id] = BOSS;

  /* Which enemies guard a room: gentle singles early, pairs and heavies
     as the climb steepens, the elite and the king at their posts. */
  function encounterFor(nodeType, floor, rng) {
    if (nodeType === 'boss') return [BOSS.id];
    if (nodeType === 'elite') {
      return floor >= 8 ? [ELITE.id, 'ash-imp'] : [ELITE.id];
    }
    var early = ['ash-imp', 'plague-rat', 'bone-hound', 'ash-slime'];
    var mid = ['hollow-cultist', 'grave-archer', 'ember-witch', 'bone-hound', 'ash-slime'];
    var late = ['cinder-golem', 'stone-sentinel', 'ember-witch', 'hollow-cultist', 'grave-archer'];
    function pick(list) { return list[Math.floor(rng() * list.length)]; }
    if (floor <= 2) return [pick(early)];
    if (floor <= 5) return rng() < 0.45 ? [pick(early), pick(early)] : [pick(mid)];
    if (floor <= 8) return rng() < 0.6 ? [pick(mid), pick(early)] : [pick(late)];
    return rng() < 0.65 ? [pick(late), pick(mid)] : [pick(late), pick(early)];
  }

  /* Human-readable intent, shown in the bubble above the enemy. */
  function describeIntent(move, strength, weak) {
    if (!move) return { icon: '?', num: '', label: 'Unknown' };
    if (move.kind === 'attack') {
      var per = move.dmg + (strength || 0);
      if (weak > 0) per = Math.floor(per * 0.75);
      return {
        icon: '⚔',
        num: move.hits > 1 ? per + '×' + move.hits : String(per),
        label: move.label, cls: ''
      };
    }
    if (move.kind === 'defend') {
      return { icon: '🛡', num: String(move.block), label: move.label, cls: 'defend' };
    }
    if (move.kind === 'buff') {
      return { icon: '⬆', num: '+' + move.str + ' Str', label: move.label, cls: 'buff' };
    }
    var parts = [];
    if (move.burn) parts.push(move.burn + ' Burn');
    if (move.weak) parts.push(move.weak + ' Weak');
    if (move.vuln) parts.push(move.vuln + ' Vuln');
    return { icon: '☠', num: parts.join(' '), label: move.label, cls: 'buff' };
  }

  AD.ENEMIES = ENEMIES;
  AD.ELITE = ELITE;
  AD.BOSS = BOSS;
  AD.enemyById = function (id) { return byId[id]; };
  AD.encounterFor = encounterFor;
  AD.describeIntent = describeIntent;
})();
