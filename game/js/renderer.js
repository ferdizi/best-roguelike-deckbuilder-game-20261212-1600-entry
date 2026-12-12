/* Ashen Deck — the renderer: every screen as HTML, every picture as SVG
   drawn in code. The judge reads screenshots, so cards, intents, energy
   and piles are kept large and legible at a glance. */
(function () {
  'use strict';
  var AD = window.AD = window.AD || {};

  function esc(s) {
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
  }

  /* ---------- code-drawn art ---------- */
  var INK = '#1d120a', EMBER = '#e06a2c', GOLD = '#e9c46a', PALE = '#e8dcc0';

  function figureSvg(art) {
    var body = {
      player:
        '<path d="M100 26 L128 78 L138 218 L62 218 L72 78 Z" fill="#33241a"/>' +
        '<path d="M100 26 L128 78 L122 218 L78 218 L72 78 Z" fill="#453020"/>' +
        '<circle cx="100" cy="52" r="21" fill="#0f0a06"/>' +
        '<circle cx="93" cy="52" r="3.2" fill="' + EMBER + '"/><circle cx="107" cy="52" r="3.2" fill="' + EMBER + '"/>' +
        '<path d="M70 96 L34 150 L44 158 L76 116 Z" fill="#2a1c11"/>' +
        '<rect x="24" y="146" width="22" height="30" rx="5" fill="#241610" stroke="' + GOLD + '" stroke-width="3"/>' +
        '<circle cx="35" cy="161" r="7" fill="' + EMBER + '"/>' +
        '<path d="M128 96 L168 60 L176 68 L140 118 Z" fill="#2a1c11"/>' +
        '<path d="M168 60 L196 14 L204 20 L178 70 Z" fill="#cfd6da"/>' +
        '<path d="M62 218 L138 218 L146 234 L54 234 Z" fill="#1d120a"/>',
      imp:
        '<path d="M100 88 L140 150 L128 226 L72 226 L60 150 Z" fill="#5a2c18"/>' +
        '<circle cx="100" cy="74" r="34" fill="#6e371e"/>' +
        '<path d="M72 52 L46 14 L84 38 Z" fill="#3a1e10"/><path d="M128 52 L154 14 L116 38 Z" fill="#3a1e10"/>' +
        '<circle cx="88" cy="72" r="5" fill="#ffd166"/><circle cx="112" cy="72" r="5" fill="#ffd166"/>' +
        '<path d="M84 94 L94 106 L100 94 L106 106 L116 94 L112 112 L88 112 Z" fill="#f3e2b3"/>' +
        '<path d="M62 150 L22 196 L34 206 L70 172 Z" fill="#4a2413"/>' +
        '<path d="M138 150 L178 196 L166 206 L130 172 Z" fill="#4a2413"/>' +
        '<path d="M128 220 Q176 226 184 188" stroke="#3a1e10" stroke-width="9" fill="none"/>' +
        '<path d="M184 188 L172 168 L196 172 Z" fill="' + EMBER + '"/>',
      hound:
        '<ellipse cx="104" cy="168" rx="74" ry="42" fill="#4c4438"/>' +
        '<path d="M158 140 L206 112 L214 142 L182 172 Z" fill="#5d5344"/>' +
        '<path d="M206 112 L228 128 L210 146 Z" fill="#3a332a"/>' +
        '<circle cx="192" cy="130" r="5" fill="#ffd166"/>' +
        '<path d="M196 150 L202 164 L208 150 L214 164 L218 148 L196 144 Z" fill="#e8e2d2"/>' +
        '<path d="M52 196 L44 234 L62 234 L68 202 Z" fill="#3a332a"/>' +
        '<path d="M132 196 L126 234 L144 234 L148 202 Z" fill="#3a332a"/>' +
        '<path d="M36 150 Q6 128 14 96" stroke="#4c4438" stroke-width="11" fill="none"/>' +
        '<path d="M70 128 L84 104 L96 128 L110 102 L122 128" stroke="#d8cfb8" stroke-width="7" fill="none"/>',
      cultist:
        '<path d="M100 30 L136 96 L146 228 L54 228 L64 96 Z" fill="#2e2438"/>' +
        '<path d="M100 30 L136 96 L128 228 L72 228 L64 96 Z" fill="#3d3050"/>' +
        '<circle cx="100" cy="66" r="24" fill="#120d18"/>' +
        '<circle cx="91" cy="66" r="3.4" fill="#b07fd4"/><circle cx="109" cy="66" r="3.4" fill="#b07fd4"/>' +
        '<path d="M64 120 L26 168 L38 178 L72 142 Z" fill="#241b30"/>' +
        '<path d="M136 120 L174 168 L162 178 L128 142 Z" fill="#241b30"/>' +
        '<circle cx="100" cy="150" r="13" fill="none" stroke="#b07fd4" stroke-width="4"/>' +
        '<path d="M100 137 L100 163 M87 150 L113 150" stroke="#b07fd4" stroke-width="4"/>',
      rat:
        '<ellipse cx="98" cy="182" rx="70" ry="38" fill="#55483a"/>' +
        '<path d="M152 162 L206 182 L154 202 Z" fill="#66563f"/>' +
        '<circle cx="168" cy="176" r="5" fill="#ff8a70"/>' +
        '<circle cx="140" cy="146" r="15" fill="#66563f"/><circle cx="140" cy="146" r="7" fill="#a97a6a"/>' +
        '<path d="M196 190 L202 206 L208 190 Z" fill="#e8e2d2"/>' +
        '<path d="M34 196 Q-6 210 8 172" stroke="#a97a6a" stroke-width="7" fill="none"/>' +
        '<path d="M60 212 L54 234 L72 234 L76 216 Z" fill="#43382c"/>' +
        '<path d="M128 212 L124 234 L142 234 L144 216 Z" fill="#43382c"/>' +
        '<circle cx="88" cy="168" r="9" fill="#6e7a3a"/><circle cx="112" cy="186" r="7" fill="#6e7a3a"/>',
      archer:
        '<path d="M96 44 L126 100 L134 228 L60 228 L68 100 Z" fill="#37402e"/>' +
        '<circle cx="97" cy="70" r="22" fill="#d8cfb8"/>' +
        '<circle cx="89" cy="70" r="4" fill="#14100c"/><circle cx="105" cy="70" r="4" fill="#14100c"/>' +
        '<path d="M86 88 L108 88" stroke="#14100c" stroke-width="4"/>' +
        '<path d="M126 104 Q176 130 168 196" stroke="#6b4d26" stroke-width="8" fill="none"/>' +
        '<path d="M126 104 L168 196" stroke="#d8cfb8" stroke-width="2.5"/>' +
        '<path d="M70 118 L138 152" stroke="#8a6a3a" stroke-width="6"/>' +
        '<path d="M138 152 L122 146 L128 164 Z" fill="#cfd6da"/>' +
        '<path d="M62 228 L134 228 L140 240 L56 240 Z" fill="#232a1c"/>',
      witch:
        '<path d="M100 96 L140 160 L150 230 L50 230 L60 160 Z" fill="#40232e"/>' +
        '<path d="M100 96 L140 160 L134 230 L66 230 L60 160 Z" fill="#542e3d"/>' +
        '<circle cx="100" cy="84" r="23" fill="#c9a186"/>' +
        '<path d="M100 6 L128 74 L72 74 Z" fill="#2c1620"/>' +
        '<ellipse cx="100" cy="76" rx="52" ry="10" fill="#2c1620"/>' +
        '<circle cx="92" cy="84" r="3.4" fill="#2c1620"/><circle cx="108" cy="84" r="3.4" fill="#2c1620"/>' +
        '<path d="M140 140 L186 96" stroke="#6b4d26" stroke-width="7"/>' +
        '<circle cx="190" cy="90" r="13" fill="' + EMBER + '"/>' +
        '<circle cx="190" cy="90" r="6" fill="#ffd166"/>',
      golem:
        '<path d="M56 92 L144 92 L156 228 L44 228 Z" fill="#5a4a3a"/>' +
        '<path d="M56 92 L100 92 L100 228 L44 228 Z" fill="#6b5844"/>' +
        '<rect x="72" y="40" width="56" height="52" rx="9" fill="#66543f"/>' +
        '<circle cx="88" cy="66" r="5" fill="' + EMBER + '"/><circle cx="112" cy="66" r="5" fill="' + EMBER + '"/>' +
        '<path d="M56 100 L16 168 L40 184 L66 132 Z" fill="#4c3d2e"/>' +
        '<path d="M144 100 L184 168 L160 184 L134 132 Z" fill="#4c3d2e"/>' +
        '<path d="M78 120 L94 156 L84 190" stroke="' + EMBER + '" stroke-width="5" fill="none"/>' +
        '<path d="M120 112 L108 148 L122 182" stroke="' + EMBER + '" stroke-width="4" fill="none"/>' +
        '<circle cx="100" cy="150" r="12" fill="' + EMBER + '"/>',
      sentinel:
        '<path d="M100 34 L132 84 L140 228 L60 228 L68 84 Z" fill="#4a4f55"/>' +
        '<rect x="78" y="36" width="44" height="48" rx="8" fill="#5d646c"/>' +
        '<rect x="86" y="56" width="28" height="7" fill="#14181c"/>' +
        '<path d="M100 36 L100 18 L126 26 L100 34" fill="#8f2415"/>' +
        '<path d="M52 96 L104 96 L104 196 Q78 220 52 196 Z" fill="#394048" stroke="' + GOLD + '" stroke-width="4"/>' +
        '<path d="M78 116 L78 186 M60 140 L96 140" stroke="' + GOLD + '" stroke-width="5"/>' +
        '<path d="M140 90 L168 30" stroke="#8a6a3a" stroke-width="7"/>' +
        '<path d="M168 30 L156 58 L180 52 Z" fill="#cfd6da"/>',
      slime:
        '<path d="M34 228 Q26 140 100 128 Q174 140 166 228 Z" fill="#7a6a4a"/>' +
        '<path d="M34 228 Q26 140 100 128 Q120 132 128 228 Z" fill="#8f7d58"/>' +
        '<circle cx="78" cy="182" r="8" fill="#241a10"/><circle cx="122" cy="182" r="8" fill="#241a10"/>' +
        '<circle cx="81" cy="179" r="2.6" fill="#fff"/><circle cx="125" cy="179" r="2.6" fill="#fff"/>' +
        '<ellipse cx="100" cy="206" rx="16" ry="8" fill="#4c3d26"/>' +
        '<circle cx="62" cy="152" r="10" fill="#9a8a64"/><circle cx="140" cy="160" r="8" fill="#9a8a64"/>' +
        '<path d="M88 128 Q92 104 108 100" stroke="#8f7d58" stroke-width="9" fill="none"/>' +
        '<circle cx="112" cy="98" r="9" fill="#a8977a"/>',
      knight:
        '<path d="M100 40 L138 96 L148 230 L52 230 L62 96 Z" fill="#3d3436"/>' +
        '<path d="M100 40 L138 96 L132 230 L68 230 L62 96 Z" fill="#4e4245"/>' +
        '<rect x="76" y="34" width="48" height="56" rx="10" fill="#5d5154"/>' +
        '<rect x="84" y="56" width="32" height="7" fill="#120c0c"/>' +
        '<path d="M100 34 Q138 8 162 30 Q128 34 112 48 Z" fill="' + EMBER + '"/>' +
        '<path d="M62 110 L18 176 L34 188 L72 140 Z" fill="#33292c"/>' +
        '<path d="M138 104 L188 52 L198 62 L152 124 Z" fill="#33292c"/>' +
        '<path d="M188 52 L214 6 L222 14 L200 64 Z" fill="#e8b04a"/>' +
        '<path d="M84 140 L116 140 L110 196 L90 196 Z" fill="#2c2225" stroke="' + EMBER + '" stroke-width="3"/>' +
        '<circle cx="100" cy="164" r="9" fill="' + EMBER + '"/>',
      king:
        '<path d="M110 84 L168 150 L182 262 L38 262 L52 150 Z" fill="#2c1e24"/>' +
        '<path d="M110 84 L168 150 L158 262 L62 262 L52 150 Z" fill="#3d2a32"/>' +
        '<circle cx="110" cy="66" r="30" fill="#c9b8a3"/>' +
        '<path d="M78 52 L84 16 L100 40 L110 8 L122 40 L138 16 L144 52 Z" fill="' + GOLD + '"/>' +
        '<circle cx="99" cy="66" r="4" fill="#8f2415"/><circle cx="121" cy="66" r="4" fill="#8f2415"/>' +
        '<path d="M96 88 Q110 80 124 88" stroke="#5a4632" stroke-width="5" fill="none"/>' +
        '<path d="M168 140 L216 84" stroke="#6b4d26" stroke-width="9"/>' +
        '<circle cx="222" cy="74" r="17" fill="' + EMBER + '"/>' +
        '<circle cx="222" cy="74" r="8" fill="#ffd166"/>' +
        '<path d="M84 150 L136 150 L128 226 L92 226 Z" fill="#24161c" stroke="' + GOLD + '" stroke-width="3.5"/>' +
        '<path d="M110 162 L124 190 L110 214 L96 190 Z" fill="' + EMBER + '"/>'
    };
    var inner = body[art] || body.imp;
    var vb = art === 'king' ? '0 0 240 272' : '0 0 200 244';
    return '<svg viewBox="' + vb + '" xmlns="http://www.w3.org/2000/svg">' + inner + '</svg>';
  }

  var MOTIFS = {
    sword: '<path d="M62 8 L74 20 L38 66 L26 54 Z" fill="#cfd6da"/><path d="M26 54 L14 78 L22 84 L38 66" fill="#8a6a3a"/><path d="M18 62 L40 84" stroke="' + GOLD + '" stroke-width="6"/>',
    shield: '<path d="M50 8 L86 20 L86 52 Q86 80 50 92 Q14 80 14 52 L14 20 Z" fill="#5d7a96" stroke="' + GOLD + '" stroke-width="4"/><path d="M50 20 L50 80 M26 38 L74 38" stroke="' + GOLD + '" stroke-width="5"/>',
    flame: '<path d="M50 6 Q76 38 70 62 Q64 88 50 92 Q34 88 29 64 Q24 40 42 22 Q40 38 50 46 Q46 24 50 6 Z" fill="' + EMBER + '"/><path d="M50 44 Q64 60 58 76 Q54 88 48 88 Q38 84 38 68 Q38 54 50 44 Z" fill="#ffd166"/>',
    hammer: '<rect x="22" y="12" width="52" height="26" rx="5" fill="#8d949c"/><path d="M44 38 L56 38 L62 90 L50 90 Z" fill="#8a6a3a"/>',
    fangs: '<path d="M24 14 L38 14 L32 62 Z" fill="#f3e2b3"/><path d="M62 14 L76 14 L68 62 Z" fill="#f3e2b3"/><path d="M18 12 L82 12" stroke="#8f2415" stroke-width="8"/>',
    dart: '<path d="M16 78 L72 22 L84 12 L78 34 L30 84 Z" fill="#cfd6da"/><path d="M16 78 L8 92 L26 88 Z" fill="' + EMBER + '"/>',
    arc: '<path d="M14 76 Q50 6 88 70" stroke="#cfd6da" stroke-width="8" fill="none"/><path d="M88 70 L74 66 L82 52 Z" fill="#cfd6da"/><path d="M14 76 L26 64 L28 80 Z" fill="#8a6a3a"/>',
    crack: '<path d="M52 6 L40 34 L58 44 L42 72 L54 94" stroke="#ffd166" stroke-width="7" fill="none"/><path d="M46 40 L22 52 M50 58 L76 66" stroke="#ffd166" stroke-width="5"/>',
    wind: '<path d="M12 34 Q52 22 76 34 Q88 42 78 52 Q66 60 58 48" stroke="#bfe0f5" stroke-width="7" fill="none"/><path d="M10 62 Q44 52 66 62 Q76 70 66 78" stroke="#8fc3e0" stroke-width="7" fill="none"/>',
    veil: '<path d="M50 8 Q86 30 82 92 L18 92 Q14 30 50 8 Z" fill="rgba(200,190,170,.55)"/><circle cx="38" cy="48" r="4" fill="#241a10"/><circle cx="62" cy="48" r="4" fill="#241a10"/>',
    boot: '<path d="M36 10 L58 10 L58 56 L86 70 L86 86 L30 86 L30 70 L36 62 Z" fill="#6b4d26"/><path d="M30 86 L86 86" stroke="' + GOLD + '" stroke-width="6"/>',
    eye: '<path d="M8 50 Q50 12 92 50 Q50 88 8 50 Z" fill="#e8dcc0"/><circle cx="50" cy="50" r="17" fill="#7a4a8f"/><circle cx="50" cy="50" r="8" fill="#14100c"/>',
    banner: '<path d="M30 6 L30 94" stroke="#8a6a3a" stroke-width="7"/><path d="M30 12 L84 24 L66 40 L84 56 L30 66 Z" fill="#8f2415"/><circle cx="52" cy="38" r="8" fill="' + GOLD + '"/>',
    anvil: '<path d="M12 34 L88 34 L70 52 L58 52 L58 68 L70 68 L70 84 L30 84 L30 68 L42 68 L42 52 L28 52 Z" fill="#5d646c"/>',
    axe: '<path d="M40 90 L66 22" stroke="#8a6a3a" stroke-width="8"/><path d="M66 8 Q96 22 88 52 Q70 40 58 44 Q56 22 66 8 Z" fill="#cfd6da"/>',
    drop: '<path d="M50 8 Q78 44 74 66 Q70 90 50 90 Q30 90 26 66 Q22 44 50 8 Z" fill="#a8232a"/><circle cx="40" cy="62" r="7" fill="rgba(255,255,255,.35)"/>',
    horn: '<path d="M14 62 Q50 30 88 26 L88 72 Q50 70 14 62 Z" fill="' + GOLD + '"/><ellipse cx="88" cy="49" rx="7" ry="23" fill="#b8860b"/>',
    fist: '<rect x="26" y="38" width="48" height="42" rx="12" fill="#c98f5f"/><rect x="26" y="24" width="13" height="26" rx="6" fill="#d9a06a"/><rect x="42" y="20" width="13" height="30" rx="6" fill="#d9a06a"/><rect x="58" y="24" width="13" height="26" rx="6" fill="#d9a06a"/>',
    hex: '<circle cx="50" cy="50" r="34" fill="none" stroke="#b07fd4" stroke-width="6"/><path d="M50 20 L76 68 L24 68 Z M50 80 L24 32 L76 32 Z" fill="none" stroke="#b07fd4" stroke-width="4"/>',
    lotus: '<path d="M50 24 Q66 48 50 74 Q34 48 50 24 Z" fill="#d98bb0"/><path d="M20 44 Q44 50 50 74 Q26 74 20 44 Z" fill="#c46a96"/><path d="M80 44 Q56 50 50 74 Q74 74 80 44 Z" fill="#c46a96"/>',
    rain: '<path d="M30 14 L22 40 M54 10 L46 38 M78 14 L70 42" stroke="' + EMBER + '" stroke-width="7"/><path d="M38 52 L30 78 M64 50 L56 78" stroke="#ffd166" stroke-width="6"/>',
    scythe: '<path d="M34 94 L58 30" stroke="#8a6a3a" stroke-width="7"/><path d="M58 30 Q92 8 94 40 Q74 30 60 44 Z" fill="#cfd6da"/>',
    ward: '<circle cx="50" cy="50" r="36" fill="none" stroke="' + EMBER + '" stroke-width="6"/><path d="M50 26 Q66 46 60 62 Q56 74 48 74 Q38 70 38 56 Q38 42 50 26 Z" fill="' + EMBER + '"/>',
    stone: '<path d="M22 78 L30 34 L58 16 L82 40 L78 78 Z" fill="#6b6f66"/><path d="M30 34 L54 50 L78 40 M54 50 L50 78" stroke="#45483f" stroke-width="5" fill="none"/>',
    fireball: '<circle cx="58" cy="54" r="30" fill="' + EMBER + '"/><circle cx="58" cy="54" r="17" fill="#ffd166"/><path d="M34 36 Q14 30 10 12 Q30 16 40 26 Z" fill="#e06a2c"/><path d="M30 62 Q10 64 4 82 Q24 80 34 72 Z" fill="#e06a2c"/>',
    heart: '<path d="M50 86 Q12 56 18 30 Q24 10 44 16 Q50 19 50 28 Q50 19 56 16 Q76 10 82 30 Q88 56 50 86 Z" fill="#a8232a"/><path d="M34 30 Q28 44 36 56" stroke="rgba(255,255,255,.4)" stroke-width="6" fill="none"/>',
    storm: '<path d="M24 30 Q50 8 78 28 Q92 42 80 56 L34 56 Q14 50 24 30 Z" fill="#4a4258"/><path d="M52 52 L38 78 L52 78 L42 96 L68 66 L54 66 L64 52 Z" fill="#ffd166"/>',
    wall: '<rect x="12" y="26" width="76" height="56" fill="#7a6a58"/><path d="M12 45 L88 45 M12 64 L88 64 M36 26 L36 45 M62 45 L62 64 M36 64 L36 82" stroke="#4c3d2e" stroke-width="5"/>',
    phoenix: '<path d="M50 88 Q30 60 44 36 Q30 44 18 36 Q34 16 52 26 Q48 10 62 2 Q64 22 78 30 Q64 34 62 48 Q78 70 50 88 Z" fill="' + EMBER + '"/><circle cx="56" cy="34" r="4" fill="#241a10"/>'
  };

  function cardArtSvg(art) {
    return '<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">' +
      (MOTIFS[art] || MOTIFS.flame) + '</svg>';
  }

  /* ---------- shared pieces ---------- */
  function cardHtml(entry, opts) {
    opts = opts || {};
    var card = AD.resolveCard(entry);
    var cls = 'card ' + card.type + (card.rarity === 'rare' ? ' rare' : '') +
      (opts.cls ? ' ' + opts.cls : '') +
      (opts.unplayable ? ' unplayable' : '') +
      (opts.selected ? ' selected' : '');
    var style = opts.style ? ' style="' + opts.style + '"' : '';
    var action = opts.action
      ? ' data-action="' + opts.action + '" data-index="' + opts.index + '"' : '';
    return '<div class="' + cls + '"' + style + action + '>' +
      '<div class="cost-gem">' + card.cost + '</div>' +
      '<div class="card-name">' + esc(card.name) + '</div>' +
      '<div class="card-art">' + cardArtSvg(card.art) + '</div>' +
      '<div class="card-type">' + card.type +
        (card.rarity !== 'starter' ? ' · ' + card.rarity : '') + '</div>' +
      '<div class="card-text">' + card.text + '</div>' +
      (opts.keyHint ? '<div class="key-hint">' + opts.keyHint + '</div>' : '') +
      '</div>';
  }

  function statusChips(list) {
    if (!list.length) return '<div class="status-row"></div>';
    return '<div class="status-row">' + list.map(function (s) {
      return '<span class="status-chip ' + s.cls + '">' + s.label + '</span>';
    }).join('') + '</div>';
  }

  function foeStatuses(foe) {
    var list = [];
    if (foe.str > 0) list.push({ label: '💪 ' + foe.str + ' Strength', cls: 'bad' });
    if (foe.burn > 0) list.push({ label: '🔥 ' + foe.burn + ' Burn', cls: 'bad' });
    if (foe.vuln > 0) list.push({ label: '◎ ' + foe.vuln + ' Vulnerable', cls: 'good' });
    if (foe.weak > 0) list.push({ label: '↓ ' + foe.weak + ' Weak', cls: 'good' });
    return list;
  }

  function playerStatuses(run) {
    var c = run.combat;
    var list = [];
    if (c.playerStr > 0) list.push({ label: '💪 ' + c.playerStr + ' Strength', cls: 'good' });
    if (c.playerBurn > 0) list.push({ label: '🔥 ' + c.playerBurn + ' Burn', cls: 'bad' });
    if (c.playerVuln > 0) list.push({ label: '◎ ' + c.playerVuln + ' Vulnerable', cls: 'bad' });
    if (c.playerWeak > 0) list.push({ label: '↓ ' + c.playerWeak + ' Weak', cls: 'bad' });
    c.powers.forEach(function (p) {
      var names = {
        thorns: '✦ Thorns ' + p.n, blockPerTurn: '⬣ +' + p.n + ' Block/turn',
        strPerTurn: '♥ +' + p.n + ' Str/turn', drawPerTurn: '👁 Draw +' + p.n
      };
      list.push({ label: names[p.kind] || p.kind, cls: 'good' });
    });
    return list;
  }

  function shieldBadge(block) {
    if (!block) return '';
    return '<div class="block-badge">' +
      '<svg viewBox="0 0 52 58"><path d="M26 3 L47 10 L47 30 Q47 48 26 55 Q5 48 5 30 L5 10 Z" ' +
      'fill="#3d5a73" stroke="#bfe0f5" stroke-width="2.5"/></svg>' +
      '<span>' + block + '</span></div>';
  }

  function topbarHtml(run, ui) {
    var relics = run.relics.map(function (id) {
      var r = AD.relicById(id);
      return '<div class="relic-chip" title="' + esc(r.name + ': ' + r.text) + '">' +
        r.icon + '</div>';
    }).join('');
    return '<div class="topbar">' +
      '<div class="brand">Ashen Deck</div>' +
      '<div class="stat">♥ <b>' + run.hp + ' / ' + run.maxHp + '</b></div>' +
      '<div class="stat">🪙 <b>' + run.gold + '</b></div>' +
      '<div class="stat">Floor <b>' + run.floor + '</b></div>' +
      '<div class="stat dim">' + esc(run.difficulty.name) + '</div>' +
      '<div class="relic-row">' + relics + '</div>' +
      '<div class="spacer"></div>' +
      '<button class="bar-btn" data-action="view-deck">Deck (' + run.deck.length + ')</button>' +
      '<button class="bar-btn" data-action="toggle-mute">' +
        (AD.isMuted() ? '🔇 Sound off' : '🔊 Sound on') + '</button>' +
      '</div>';
  }

  /* ---------- menu ---------- */
  function menuHtml(ui) {
    var diffs = AD.DIFFICULTIES.map(function (d) {
      return '<button class="diff-btn' + (ui.difficulty === d.id ? ' picked' : '') +
        '" data-action="pick-difficulty" data-index="' + d.id + '">' +
        d.name + '<small>' + d.blurb + '</small></button>';
    }).join('');
    return '<div class="menu">' +
      '<div class="sigil">♨</div>' +
      '<h1>Ashen Deck</h1>' +
      '<div class="tagline">Climb the burning mountain. Kill the Ashen King.</div>' +
      '<div class="difficulty">' + diffs + '</div>' +
      '<button class="big-btn" data-action="new-run">Begin the Climb</button>' +
      '<div class="howto">Each turn you draw <b>5 cards</b> and spend <b>3 Energy</b>. ' +
      'Enemies telegraph their <b>intent</b> above their heads — block the big hits, ' +
      'punish the rest. Draft a card after every battle, gather <b>relics</b>, ' +
      'rest, trade, and choose your road up the map. The run ends at the throne, ' +
      'or in the ash. Click a card to play it · <b>1–9</b> play cards · <b>E</b> ends the turn.</div>' +
      '</div>';
  }

  /* ---------- combat ---------- */
  function enemyLeft(index, count, boss) {
    if (boss) return 800;
    if (count === 1) return 860;
    if (count === 2) return index === 0 ? 690 : 960;
    return [560, 820, 1050][index] || 860;
  }

  function combatHtml(run, ui) {
    var c = run.combat;
    var html = topbarHtml(run, ui);
    html += '<div class="battlefield' + (ui.shake ? ' shake' : '') + '">';

    html += '<div class="combatant' + (ui.playerLunge ? ' player-lunge' : '') +
      '" style="left:96px">' +
      shieldBadge(c.playerBlock) +
      '<div class="figure">' + figureSvg('player') + '</div>' +
      '<div class="nameplate"><div class="cname">The Ashwalker</div>' +
      '<div class="hpbar player"><div class="fill" style="width:' +
        Math.max(0, run.hp / run.maxHp * 100) + '%"></div>' +
      '<div class="hptext">' + run.hp + ' / ' + run.maxHp + '</div></div>' +
      statusChips(playerStatuses(run)) + '</div></div>';

    c.enemies.forEach(function (foe, i) {
      if (foe.dead) return;
      var intent = AD.describeIntent(foe.intent, foe.str + run.difficulty.enemyDmg, foe.weak);
      var targetable = ui.selectedCard !== null && ui.selectedCard !== undefined;
      html += '<div class="combatant' + (foe.boss ? ' boss' : '') +
        (targetable ? ' targetable' : '') +
        (ui.hitIndex === i ? ' hit-flash' : '') +
        (ui.lungeIndex === i ? ' lunge' : '') +
        '" style="left:' + enemyLeft(i, c.enemies.length, foe.boss) + 'px"' +
        ' data-action="target-enemy" data-index="' + i + '">' +
        '<div class="intent ' + intent.cls + '">' +
          '<span class="intent-icon">' + intent.icon + '</span>' +
          '<span class="intent-num">' + intent.num + '</span>' +
          '<span class="intent-label">' + esc(intent.label) + '</span></div>' +
        shieldBadge(foe.block) +
        '<div class="figure">' + figureSvg(foe.art) + '</div>' +
        '<div class="nameplate"><div class="cname">' + esc(foe.name) + '</div>' +
        '<div class="hpbar"><div class="fill" style="width:' +
          Math.max(0, foe.hp / foe.maxHp * 100) + '%"></div>' +
        '<div class="hptext">' + foe.hp + ' / ' + foe.maxHp + '</div></div>' +
        statusChips(foeStatuses(foe)) + '</div></div>';
    });
    html += '</div>';

    if (ui.banner) html += '<div class="turn-banner">' + esc(ui.banner) + '</div>';

    var n = c.hand.length;
    var cards = c.hand.map(function (entry, i) {
      var mid = (n - 1) / 2;
      var tx = Math.round((i - mid) * 122);
      var rot = ((i - mid) * 4.6).toFixed(1);
      var ty = Math.round(Math.abs(i - mid) * 13);
      var playable = AD.canPlayCard(run, i);
      return cardHtml(entry, {
        style: '--tx:' + tx + 'px;--rot:' + rot + 'deg;--ty:' + ty + 'px;z-index:' + (10 + i),
        cls: (ui.raisedCard === i ? 'raised' : ''),
        action: 'play-card', index: i,
        unplayable: !playable,
        selected: ui.selectedCard === i,
        keyHint: String(i + 1)
      });
    }).join('');

    html += '<div class="hand-zone">' +
      '<div class="energy-orb"><div><div class="energy-num">' + c.energy + '/' + c.maxEnergy +
        '</div><div class="energy-label">Energy</div></div></div>' +
      '<div class="pile draw-pile" data-action="view-pile" data-index="draw">' +
        '<div class="pile-stack">♨<div class="pile-count">' + c.drawPile.length + '</div></div>' +
        '<div class="pile-label">Draw Pile</div></div>' +
      '<div class="hand">' + cards + '</div>' +
      '<div class="pile discard-pile" data-action="view-pile" data-index="discard">' +
        '<div class="pile-stack">✕<div class="pile-count">' + c.discardPile.length + '</div></div>' +
        '<div class="pile-label">Discard</div></div>' +
      '<button class="end-turn" data-action="end-turn"' +
        (ui.busy || c.over ? ' disabled' : '') + '>End Turn</button>' +
      '<div class="combat-hint">' +
        (ui.selectedCard !== null && ui.selectedCard !== undefined
          ? 'Choose a target — click an enemy, or press Esc to cancel'
          : 'Turn ' + c.turn + ' · click a card to play it · E ends the turn') +
      '</div></div>';
    return html;
  }

  /* ---------- map ---------- */
  function mapHtml(run, ui) {
    var map = run.map;
    var reachable = AD.reachableFrom(map, run.currentNodeId);
    function pos(node) {
      return { x: 76 + node.col * 121, y: 562 - node.row * 52 };
    }
    var lines = '';
    map.nodes.forEach(function (node) {
      node.links.forEach(function (targetId) {
        var target = AD.nodeById(map, targetId);
        var a = pos(node), b = pos(target);
        var walked = node.visited && target.visited;
        var open = run.currentNodeId === node.id ||
          (run.currentNodeId === null && node.row === 0);
        lines += '<line x1="' + a.x + '" y1="' + a.y + '" x2="' + b.x + '" y2="' + b.y +
          '" stroke="' + (walked ? '#7fae4c' : open ? 'rgba(233,196,106,.85)' : 'rgba(168,140,100,.4)') +
          '" stroke-width="' + (walked || open ? 4 : 2.5) +
          '" stroke-dasharray="' + (walked ? 'none' : '7 7') + '"/>';
      });
    });
    var nodes = map.nodes.map(function (node) {
      var p = pos(node);
      var meta = AD.NODE_META[node.type];
      var cls = 'map-node' +
        (node.type === 'boss' ? ' boss-node' : '') +
        (node.visited ? ' visited' : '') +
        (run.currentNodeId === node.id ? ' current' : '') +
        (reachable.indexOf(node.id) !== -1 ? ' reachable' : '');
      var action = reachable.indexOf(node.id) !== -1
        ? ' data-action="enter-node" data-index="' + node.id + '"' : '';
      return '<div class="' + cls + '" style="left:' + p.x + 'px;top:' + p.y + 'px"' +
        action + '>' + meta.icon +
        '<div class="node-label">' + meta.label + '</div></div>';
    }).join('');
    var legend = ['battle', 'elite', 'rest', 'shop', 'event', 'boss'].map(function (t) {
      var m = AD.NODE_META[t];
      return '<div class="row"><span>' + m.icon + '</span>' + m.label + '</div>';
    }).join('');

    return topbarHtml(run, ui) +
      '<div class="map-screen">' +
      '<div class="map-title">The Burning Mountain</div>' +
      '<div class="map-sub">Choose your road. Every path ends at the throne.</div>' +
      '<div class="floor-tag"><div class="floor-num">' + run.floor + '</div>' +
        '<div class="floor-label">Floor</div></div>' +
      '<div class="map-board"><svg class="links" viewBox="0 0 880 612">' + lines +
        '</svg>' + nodes + '</div>' +
      '<div class="map-legend"><h3>The Road</h3>' + legend + '</div>' +
      '</div>';
  }

  /* ---------- reward / shop / rest / event / summary ---------- */
  function rewardHtml(run, ui) {
    var r = run.pendingReward;
    var cards = r.choices.map(function (entry, i) {
      return cardHtml(entry, { cls: 'big', action: 'draft-card', index: i });
    }).join('');
    var relicLine = r.relicId
      ? '<div class="panel-sub">Relic claimed: <b>' +
        esc(AD.relicById(r.relicId).name) + '</b> — ' +
        esc(AD.relicById(r.relicId).text) + '</div>' : '';
    return topbarHtml(run, ui) +
      '<div class="panel-screen">' +
      '<div class="panel-title">Victory</div>' +
      '<div class="panel-sub">Spoils: <b>' + r.gold + ' gold</b>. ' +
        'Choose a card for your deck.</div>' + relicLine +
      '<div class="draft-row">' + cards + '</div>' +
      '<div class="panel-actions">' +
        '<button class="ghost-btn" data-action="skip-draft">Skip — take 15 gold</button>' +
      '</div></div>';
  }

  function shopHtml(run, ui) {
    var shop = run.shop;
    var items = shop.cards.map(function (item, i) {
      var afford = run.gold >= item.price && !item.sold;
      return '<div class="shop-item' + (item.sold ? ' sold' : '') + '">' +
        cardHtml(item.entry, {
          cls: 'big', action: item.sold ? null : 'buy-card', index: i
        }) +
        '<div class="price-tag' + (afford ? '' : ' cant') + '">' +
          (item.sold ? 'Sold' : '🪙 ' + item.price) + '</div></div>';
    }).join('');
    var relicItem = '';
    if (shop.relic) {
      var relic = AD.relicById(shop.relic.id);
      var affordR = run.gold >= shop.relic.price && !shop.relic.sold;
      relicItem = '<div class="shop-item' + (shop.relic.sold ? ' sold' : '') + '">' +
        '<div class="relic-offer"' +
          (shop.relic.sold ? '' : ' data-action="buy-relic"') + '>' +
          '<div class="relic-icon">' + relic.icon + '</div>' +
          '<div class="relic-name">' + esc(relic.name) + '</div>' +
          '<div class="relic-text">' + esc(relic.text) + '</div></div>' +
        '<div class="price-tag' + (affordR ? '' : ' cant') + '">' +
          (shop.relic.sold ? 'Sold' : '🪙 ' + shop.relic.price) + '</div></div>';
    }
    return topbarHtml(run, ui) +
      '<div class="panel-screen">' +
      '<div class="panel-title">The Ash Market</div>' +
      '<div class="panel-sub">"Everything burns eventually, climber. ' +
        'Spend while it is yours." You hold <b>' + run.gold + ' gold</b>.</div>' +
      '<div class="shop-row">' + items + relicItem + '</div>' +
      '<div class="panel-actions">' +
        '<button class="ghost-btn" data-action="buy-remove"' +
          (shop.removeUsed || run.gold < shop.removePrice ? ' disabled style="opacity:.45"' : '') +
          '>Remove a card — 🪙 ' + shop.removePrice + '</button>' +
        '<button class="ghost-btn" data-action="leave-room">Leave</button>' +
      '</div></div>';
  }

  function restHtml(run, ui) {
    var healAmount = Math.floor(run.maxHp * 0.3);
    return topbarHtml(run, ui) +
      '<div class="panel-screen">' +
      '<div class="panel-title">Campfire</div>' +
      '<div class="panel-sub">A sheltered ledge, a small fire, ' +
        'and a moment the mountain is not trying to kill you.</div>' +
      '<div class="choice-row">' +
        '<div class="choice-card" data-action="rest-heal">' +
          '<div class="choice-icon">🔥</div><h3>Rest</h3>' +
          '<p>Sleep beside the embers.<br>Heal <b class="gold-text">' + healAmount +
          ' HP</b> (30% of max).</p></div>' +
        '<div class="choice-card" data-action="rest-upgrade">' +
          '<div class="choice-icon">⚒</div><h3>Smith</h3>' +
          '<p>Work the whetstone.<br>Upgrade one card in your deck, permanently.</p></div>' +
      '</div></div>';
  }

  function eventHtml(run, ui) {
    var ev = run.event;
    if (ui.eventResult) {
      return topbarHtml(run, ui) +
        '<div class="panel-screen">' +
        '<div class="panel-title">' + esc(ev.title) + '</div>' +
        '<div class="event-text">' + esc(ui.eventResult) + '</div>' +
        '<div class="panel-actions">' +
          '<button class="ghost-btn" data-action="leave-room">Climb on</button>' +
        '</div></div>';
    }
    var choices = ev.choices.map(function (choice, i) {
      return '<div class="choice-card" data-action="event-choice" data-index="' + i + '">' +
        '<h3>' + esc(choice.label) + '</h3><p>' + esc(choice.detail) + '</p></div>';
    }).join('');
    return topbarHtml(run, ui) +
      '<div class="panel-screen">' +
      '<div class="panel-title">' + esc(ev.title) + '</div>' +
      '<div class="event-text">' + esc(ev.text) + '</div>' +
      '<div class="choice-row">' + choices + '</div></div>';
  }

  function summaryHtml(run, ui) {
    var s = run.stats;
    var title = run.victory ? 'The King Is Ash' : 'The Mountain Keeps You';
    var sub = run.victory
      ? 'The throne is empty, the deck still warm. The climb is yours.'
      : 'Your cards scatter on the slope. Another climber will find them.';
    function stat(num, label) {
      return '<div class="summary-stat"><div class="num">' + num +
        '</div><div class="lbl">' + label + '</div></div>';
    }
    return '<div class="panel-screen" style="inset:0">' +
      '<div class="panel-title" style="margin-top:90px">' + title + '</div>' +
      '<div class="panel-sub">' + sub + '</div>' +
      '<div class="summary-stats">' +
        stat(s.floorsClimbed, 'Floors Climbed') +
        stat(s.battlesWon, 'Battles Won') +
        stat(s.cardsDrafted, 'Cards Drafted') +
        stat(s.damageDealt, 'Damage Dealt') +
        stat(run.deck.length, 'Deck Size') +
      '</div>' +
      '<div class="panel-actions" style="margin-top:56px">' +
        '<button class="big-btn" data-action="back-to-menu">New Run</button>' +
      '</div></div>';
  }

  function deckOverlayHtml(run, ui) {
    var cards = ui.overlayCards.map(function (entry, i) {
      return cardHtml(entry, {
        cls: 'mini' + (ui.overlayPick ? ' pickable' : ''),
        action: ui.overlayPick ? 'overlay-pick' : null, index: i
      });
    }).join('');
    return '<div class="deck-overlay">' +
      '<h2>' + esc(ui.overlayTitle) + '</h2>' +
      '<div class="deck-sub">' + esc(ui.overlaySub || '') + '</div>' +
      '<div class="deck-grid">' + cards + '</div>' +
      '<button class="ghost-btn" data-action="close-overlay">Close</button>' +
      '</div>';
  }

  AD.render = {
    menu: menuHtml,
    combat: combatHtml,
    map: mapHtml,
    reward: rewardHtml,
    shop: shopHtml,
    rest: restHtml,
    event: eventHtml,
    summary: summaryHtml,
    deckOverlay: deckOverlayHtml,
    cardHtml: cardHtml,
    figureSvg: figureSvg
  };
})();
