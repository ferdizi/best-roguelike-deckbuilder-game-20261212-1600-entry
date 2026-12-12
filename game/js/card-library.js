/* Ashen Deck — the card library: every card a run can draft, as data.
   Effects are plain numbers the combat engine interprets, so a card's text
   and its behaviour are written side by side and upgraded together. */
(function () {
  'use strict';
  var AD = window.AD = window.AD || {};

  function card(id, name, cost, type, rarity, art, target, text, fx, upText, upFx, flags) {
    var c = {
      id: id, name: name, cost: cost, type: type, rarity: rarity, art: art,
      target: target, text: text, fx: fx, upText: upText, upFx: upFx || {}
    };
    if (flags) { for (var k in flags) c[k] = flags[k]; }
    return c;
  }

  var CARDS = [
    /* ---- starter cards ---- */
    card('strike', 'Strike', 1, 'attack', 'starter', 'sword', 'enemy',
      'Deal <b>6</b> damage.', { dmg: 6 },
      'Deal <b>9</b> damage.', { dmg: 9 }),
    card('guard', 'Guard', 1, 'skill', 'starter', 'shield', 'self',
      'Gain <b>5</b> Block.', { block: 5 },
      'Gain <b>8</b> Block.', { block: 8 }),
    card('ember-bolt', 'Ember Bolt', 1, 'attack', 'starter', 'flame', 'enemy',
      'Deal <b>8</b> damage. Apply <b>2</b> Burn.', { dmg: 8, burn: 2 },
      'Deal <b>11</b> damage. Apply <b>3</b> Burn.', { dmg: 11, burn: 3 }),

    /* ---- common attacks ---- */
    card('heavy-blow', 'Heavy Blow', 2, 'attack', 'common', 'hammer', 'enemy',
      'Deal <b>14</b> damage.', { dmg: 14 },
      'Deal <b>19</b> damage.', { dmg: 19 }),
    card('twin-fangs', 'Twin Fangs', 1, 'attack', 'common', 'fangs', 'enemy',
      'Deal <b>4</b> damage twice.', { dmg: 4, hits: 2 },
      'Deal <b>6</b> damage twice.', { dmg: 6, hits: 2 }),
    card('ember-dart', 'Ember Dart', 0, 'attack', 'common', 'dart', 'enemy',
      'Deal <b>3</b> damage. Apply <b>2</b> Burn.', { dmg: 3, burn: 2 },
      'Deal <b>5</b> damage. Apply <b>3</b> Burn.', { dmg: 5, burn: 3 }),
    card('sweeping-arc', 'Sweeping Arc', 1, 'attack', 'common', 'arc', 'all',
      'Deal <b>5</b> damage to ALL enemies.', { dmg: 5 },
      'Deal <b>8</b> damage to ALL enemies.', { dmg: 8 }),
    card('sunder', 'Sunder', 1, 'attack', 'common', 'crack', 'enemy',
      'Deal <b>8</b> damage. Apply <b>2</b> Vulnerable.', { dmg: 8, vuln: 2 },
      'Deal <b>11</b> damage. Apply <b>3</b> Vulnerable.', { dmg: 11, vuln: 3 }),
    card('flurry', 'Flurry of Ash', 1, 'attack', 'common', 'wind', 'enemy',
      'Deal <b>2</b> damage <b>3</b> times.', { dmg: 2, hits: 3 },
      'Deal <b>3</b> damage <b>3</b> times.', { dmg: 3, hits: 3 }),
    card('shield-bash', 'Shield Bash', 1, 'attack', 'common', 'shield', 'enemy',
      'Deal damage equal to your Block.', { dmgEqualBlock: true },
      'Deal damage equal to your Block. Draw <b>1</b> card.', { dmgEqualBlock: true, draw: 1 }),

    /* ---- common skills ---- */
    card('ash-veil', 'Ash Veil', 1, 'skill', 'common', 'veil', 'self',
      'Gain <b>8</b> Block.', { block: 8 },
      'Gain <b>11</b> Block.', { block: 11 }),
    card('quick-step', 'Quick Step', 1, 'skill', 'common', 'boot', 'self',
      'Gain <b>4</b> Block. Draw <b>1</b> card.', { block: 4, draw: 1 },
      'Gain <b>6</b> Block. Draw <b>2</b> cards.', { block: 6, draw: 2 }),
    card('kindle', 'Kindle', 1, 'skill', 'common', 'flame', 'enemy',
      'Apply <b>5</b> Burn.', { burn: 5 },
      'Apply <b>8</b> Burn.', { burn: 8 }),
    card('expose', 'Expose', 0, 'skill', 'common', 'eye', 'enemy',
      'Apply <b>2</b> Vulnerable. Exhaust.', { vuln: 2 },
      'Apply <b>3</b> Vulnerable. Exhaust.', { vuln: 3 }, { exhaust: true }),
    card('last-stand', 'Last Stand', 0, 'skill', 'common', 'banner', 'self',
      'Gain <b>5</b> Block. Ethereal.', { block: 5 },
      'Gain <b>8</b> Block. Ethereal.', { block: 8 }, { ethereal: true }),

    /* ---- uncommon ---- */
    card('iron-stance', 'Iron Stance', 2, 'skill', 'uncommon', 'anvil', 'self',
      'Gain <b>13</b> Block.', { block: 13 },
      'Gain <b>18</b> Block.', { block: 18 }),
    card('executioner', 'Executioner', 2, 'attack', 'uncommon', 'axe', 'enemy',
      'Deal <b>12</b> damage. <b>+9</b> if the enemy is Vulnerable.',
      { dmg: 12, bonusVsVuln: 9 },
      'Deal <b>16</b> damage. <b>+12</b> if the enemy is Vulnerable.',
      { dmg: 16, bonusVsVuln: 12 }),
    card('blood-price', 'Blood Price', 0, 'skill', 'uncommon', 'drop', 'self',
      'Lose <b>3</b> HP. Draw <b>3</b> cards.', { loseHp: 3, draw: 3 },
      'Lose <b>3</b> HP. Draw <b>4</b> cards.', { loseHp: 3, draw: 4 }),
    card('rally', 'Rally the Embers', 1, 'skill', 'uncommon', 'horn', 'self',
      'Gain <b>2</b> Energy. Exhaust.', { energy: 2 },
      'Gain <b>2</b> Energy. Draw <b>1</b>. Exhaust.', { energy: 2, draw: 1 },
      { exhaust: true }),
    card('ashen-rage', 'Ashen Rage', 1, 'skill', 'uncommon', 'fist', 'self',
      'Gain <b>2</b> Strength.', { str: 2 },
      'Gain <b>3</b> Strength.', { str: 3 }),
    card('weaken-hex', 'Weaken Hex', 1, 'skill', 'uncommon', 'hex', 'all',
      'Apply <b>2</b> Weak to ALL enemies.', { weak: 2 },
      'Apply <b>3</b> Weak to ALL enemies.', { weak: 3 }),
    card('meditate', 'Meditate', 1, 'skill', 'uncommon', 'lotus', 'self',
      'Draw <b>3</b> cards. Exhaust.', { draw: 3 },
      'Draw <b>4</b> cards. Exhaust.', { draw: 4 }, { exhaust: true }),
    card('second-wind', 'Second Wind', 1, 'skill', 'uncommon', 'wind', 'self',
      'Heal <b>9</b> HP. Exhaust.', { heal: 9 },
      'Heal <b>14</b> HP. Exhaust.', { heal: 14 }, { exhaust: true }),
    card('cinder-rain', 'Cinder Rain', 1, 'attack', 'uncommon', 'rain', 'all',
      'Deal <b>3</b> damage to ALL enemies twice.', { dmg: 3, hits: 2 },
      'Deal <b>5</b> damage to ALL enemies twice.', { dmg: 5, hits: 2 }),
    card('soul-harvest', 'Soul Harvest', 2, 'attack', 'uncommon', 'scythe', 'enemy',
      'Deal <b>10</b> damage. Heal <b>5</b> HP.', { dmg: 10, heal: 5 },
      'Deal <b>14</b> damage. Heal <b>8</b> HP.', { dmg: 14, heal: 8 }),
    card('ward-of-embers', 'Ward of Embers', 1, 'power', 'uncommon', 'ward', 'self',
      'Whenever you are attacked, deal <b>3</b> damage back.',
      { power: { kind: 'thorns', n: 3 } },
      'Whenever you are attacked, deal <b>5</b> damage back.',
      { power: { kind: 'thorns', n: 5 } }),
    card('stone-skin', 'Stone Skin', 1, 'power', 'uncommon', 'stone', 'self',
      'At the start of your turn, gain <b>4</b> Block.',
      { power: { kind: 'blockPerTurn', n: 4 } },
      'At the start of your turn, gain <b>6</b> Block.',
      { power: { kind: 'blockPerTurn', n: 6 } }),

    /* ---- rare ---- */
    card('fireball', 'Fireball', 2, 'attack', 'rare', 'fireball', 'all',
      'Deal <b>14</b> damage to ALL enemies. Apply <b>2</b> Burn.',
      { dmg: 14, burn: 2 },
      'Deal <b>19</b> damage to ALL enemies. Apply <b>3</b> Burn.',
      { dmg: 19, burn: 3 }),
    card('demon-heart', 'Demon Heart', 2, 'power', 'rare', 'heart', 'self',
      'At the start of your turn, gain <b>1</b> Strength.',
      { power: { kind: 'strPerTurn', n: 1 } },
      'At the start of your turn, gain <b>2</b> Strength.',
      { power: { kind: 'strPerTurn', n: 2 } }),
    card('ember-storm', 'Ember Storm', 3, 'attack', 'rare', 'storm', 'all',
      'Deal <b>10</b> damage to ALL enemies. Apply <b>4</b> Burn.',
      { dmg: 10, burn: 4 },
      'Deal <b>14</b> damage to ALL enemies. Apply <b>6</b> Burn.',
      { dmg: 14, burn: 6 }),
    card('bulwark', 'Bulwark', 2, 'skill', 'rare', 'wall', 'self',
      'Gain <b>18</b> Block. Draw <b>1</b> card.', { block: 18, draw: 1 },
      'Gain <b>24</b> Block. Draw <b>2</b> cards.', { block: 24, draw: 2 }),
    card('phoenix-strike', 'Phoenix Strike', 2, 'attack', 'rare', 'phoenix', 'enemy',
      'Deal <b>18</b> damage. Heal <b>6</b> HP.', { dmg: 18, heal: 6 },
      'Deal <b>24</b> damage. Heal <b>9</b> HP.', { dmg: 24, heal: 9 }),
    card('foresight', 'Foresight', 1, 'power', 'rare', 'eye', 'self',
      'At the start of your turn, draw <b>1</b> extra card.',
      { power: { kind: 'drawPerTurn', n: 1 } },
      'Innate. At the start of your turn, draw <b>1</b> extra card.',
      { power: { kind: 'drawPerTurn', n: 1 } })
  ];

  var byId = {};
  CARDS.forEach(function (c) { byId[c.id] = c; });

  /* A deck entry is {id, upgraded}; resolve it to the printed card. */
  function resolveCard(entry) {
    var base = byId[entry.id];
    if (!base) return null;
    var fx = {};
    var k;
    for (k in base.fx) fx[k] = base.fx[k];
    if (entry.upgraded) { for (k in base.upFx) fx[k] = base.upFx[k]; }
    return {
      id: base.id,
      name: base.name + (entry.upgraded ? '+' : ''),
      cost: base.cost,
      type: base.type,
      rarity: base.rarity,
      art: base.art,
      target: base.target,
      text: entry.upgraded ? base.upText : base.text,
      fx: fx,
      exhaust: !!base.exhaust,
      ethereal: !!base.ethereal,
      upgraded: !!entry.upgraded
    };
  }

  function starterDeck() {
    var deck = [];
    var i;
    for (i = 0; i < 5; i++) deck.push({ id: 'strike', upgraded: false });
    for (i = 0; i < 4; i++) deck.push({ id: 'guard', upgraded: false });
    deck.push({ id: 'ember-bolt', upgraded: false });
    return deck;
  }

  function draftPool() {
    return CARDS.filter(function (c) { return c.rarity !== 'starter'; });
  }

  AD.CARDS = CARDS;
  AD.cardById = function (id) { return byId[id]; };
  AD.resolveCard = resolveCard;
  AD.starterDeck = starterDeck;
  AD.draftPool = draftPool;
})();
