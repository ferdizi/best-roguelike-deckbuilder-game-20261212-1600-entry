/* Ashen Deck — the climb: a seeded branching map of rooms that ends at the
   Ashen King's throne. Same seed, same road; every run still forks. */
(function () {
  'use strict';
  var AD = window.AD = window.AD || {};

  /* Small deterministic RNG so a seed always deals the same run. */
  function mulberry32(seed) {
    var a = seed >>> 0;
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  var ROWS = 10;          /* climbing rows, then the boss row on top */
  var COLS = 7;

  var NODE_META = {
    battle: { icon: '⚔', label: 'Battle' },
    elite: { icon: '♞', label: 'Elite' },
    rest: { icon: '🔥', label: 'Rest' },
    shop: { icon: '⚖', label: 'Shop' },
    event: { icon: '?', label: 'Event' },
    boss: { icon: '♛', label: 'The Ashen King' }
  };

  function pickType(row, rng) {
    if (row === 0) return 'battle';
    if (row === ROWS - 1) return 'rest';
    var roll = rng();
    if (row >= 4 && roll < 0.13) return 'elite';
    if (roll < 0.24) return 'event';
    if (row >= 2 && roll < 0.34) return 'shop';
    if (row >= 2 && roll < 0.44) return 'rest';
    return 'battle';
  }

  function generateMap(seed) {
    var rng = mulberry32(seed);
    var nodes = [];
    var rows = [];
    var id = 0;
    var row, i, j;

    for (row = 0; row < ROWS; row++) {
      var count = row === 0 ? 3 : 3 + Math.floor(rng() * 3); /* 3..5 */
      var cols = [];
      while (cols.length < count) {
        var col = Math.floor(rng() * COLS);
        if (cols.indexOf(col) === -1) cols.push(col);
      }
      cols.sort(function (a, b) { return a - b; });
      var rowNodes = cols.map(function (c) {
        var node = {
          id: id++, row: row, col: c,
          type: pickType(row, rng),
          links: [], visited: false
        };
        nodes.push(node);
        return node;
      });
      rows.push(rowNodes);
    }

    var boss = {
      id: id++, row: ROWS, col: 3, type: 'boss', links: [], visited: false
    };
    nodes.push(boss);
    rows.push([boss]);

    /* Link each node upward to its nearest neighbours in the next row. */
    for (row = 0; row < ROWS; row++) {
      var here = rows[row];
      var above = rows[row + 1];
      here.forEach(function (node) {
        var sorted = above.slice().sort(function (a, b) {
          return Math.abs(a.col - node.col) - Math.abs(b.col - node.col);
        });
        node.links.push(sorted[0].id);
        if (sorted[1] && rng() < 0.55 &&
            Math.abs(sorted[1].col - node.col) <= 2) {
          node.links.push(sorted[1].id);
        }
      });
      /* No orphan rooms: every node above needs a road in. */
      above.forEach(function (target) {
        var hasIn = here.some(function (n) { return n.links.indexOf(target.id) !== -1; });
        if (!hasIn) {
          var nearest = here.slice().sort(function (a, b) {
            return Math.abs(a.col - target.col) - Math.abs(b.col - target.col);
          })[0];
          nearest.links.push(target.id);
        }
      });
    }

    return { nodes: nodes, rows: rows, bossId: boss.id, totalRows: ROWS + 1 };
  }

  function nodeById(map, id) {
    for (var i = 0; i < map.nodes.length; i++) {
      if (map.nodes[i].id === id) return map.nodes[i];
    }
    return null;
  }

  /* Rooms the player may step into next from where they stand. */
  function reachableFrom(map, currentId) {
    if (currentId === null || currentId === undefined) {
      return map.rows[0].map(function (n) { return n.id; });
    }
    var current = nodeById(map, currentId);
    return current ? current.links.slice() : [];
  }

  AD.mulberry32 = mulberry32;
  AD.NODE_META = NODE_META;
  AD.generateMap = generateMap;
  AD.nodeById = nodeById;
  AD.reachableFrom = reachableFrom;
})();
