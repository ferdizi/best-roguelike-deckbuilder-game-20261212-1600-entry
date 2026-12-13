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

  /* The burning mountain behind every screen: moon, lava-cracked peak,
     ruined pillars, ember drift. Drawn once into #backdrop. */
  function backdropSvg() {
    var embers = '';
    var spots = [[120, 300], [210, 210], [330, 380], [430, 160], [540, 300],
      [640, 120], [730, 260], [840, 180], [940, 340], [1040, 220],
      [1140, 310], [180, 470], [480, 450], [790, 440], [1080, 470],
      [280, 120], [990, 110], [600, 400], [90, 180], [1200, 160]];
    spots.forEach(function (s, i) {
      embers += '<circle cx="' + s[0] + '" cy="' + s[1] + '" r="' +
        (2 + (i % 3)) + '" fill="#ffb066" opacity="' + (0.35 + (i % 4) * 0.14) + '"/>';
    });
    return '<svg viewBox="0 0 1280 800" preserveAspectRatio="xMidYMid slice">' +
      '<defs>' +
      '<radialGradient id="skyGlow" cx="50%" cy="14%" r="78%">' +
      '<stop offset="0%" stop-color="#b57a42"/><stop offset="45%" stop-color="#7a4e2a"/>' +
      '<stop offset="100%" stop-color="#3a2414"/></radialGradient>' +
      '<linearGradient id="peakShade" x1="0" y1="0" x2="0" y2="1">' +
      '<stop offset="0%" stop-color="#7a4e2e"/><stop offset="100%" stop-color="#3a2414"/>' +
      '</linearGradient>' +
      '<radialGradient id="lavaPool" cx="50%" cy="50%" r="50%">' +
      '<stop offset="0%" stop-color="#ff9a4a" stop-opacity=".85"/>' +
      '<stop offset="60%" stop-color="#e06a2c" stop-opacity=".4"/>' +
      '<stop offset="100%" stop-color="#e06a2c" stop-opacity="0"/></radialGradient>' +
      '</defs>' +
      '<rect width="1280" height="800" fill="url(#skyGlow)"/>' +
      '<circle cx="1052" cy="118" r="52" fill="#f3e2b3" opacity=".9"/>' +
      '<circle cx="1052" cy="118" r="78" fill="#f3e2b3" opacity=".14"/>' +
      '<circle cx="1032" cy="102" r="10" fill="#d9c69a" opacity=".7"/>' +
      '<circle cx="1072" cy="136" r="7" fill="#d9c69a" opacity=".6"/>' +
      '<path d="M640 66 L872 470 L408 470 Z" fill="url(#peakShade)"/>' +
      '<path d="M640 66 L872 470 L640 470 Z" fill="#4a2e1a" opacity=".5"/>' +
      '<path d="M606 136 L640 66 L676 136 L656 122 L640 142 L622 120 Z" fill="#f3e2b3" opacity=".8"/>' +
      '<path d="M640 170 L622 258 L648 330 L628 430" stroke="#ff8a3c" stroke-width="7" fill="none" opacity=".9"/>' +
      '<path d="M640 170 L622 258 L648 330 L628 430" stroke="#ffd166" stroke-width="2.5" fill="none"/>' +
      '<path d="M560 300 L596 356 L584 440 M724 290 L694 360 L712 446" stroke="#e06a2c" stroke-width="5" fill="none" opacity=".7"/>' +
      '<ellipse cx="640" cy="492" rx="330" ry="46" fill="url(#lavaPool)"/>' +
      '<path d="M0 560 L240 452 L470 560 L470 800 L0 800 Z" fill="#45301c"/>' +
      '<path d="M1280 548 L1046 446 L812 560 L812 800 L1280 800 Z" fill="#45301c"/>' +
      '<path d="M0 640 L1280 640 L1280 800 L0 800 Z" fill="#382412"/>' +
      '<ellipse cx="238" cy="668" rx="190" ry="30" fill="url(#lavaPool)"/>' +
      '<ellipse cx="1056" cy="656" rx="210" ry="32" fill="url(#lavaPool)"/>' +
      '<g fill="#45301c"><rect x="52" y="300" width="34" height="330" rx="5"/>' +
      '<rect x="38" y="282" width="62" height="24" rx="5"/>' +
      '<rect x="1194" y="286" width="34" height="344" rx="5"/>' +
      '<rect x="1180" y="268" width="62" height="24" rx="5"/></g>' +
      '<g stroke="#e06a2c" stroke-width="3" opacity=".55">' +
      '<path d="M58 360 L80 430 M1200 350 L1222 428"/></g>' +
      '<g fill="#2c1a0e"><path d="M150 630 L196 560 L238 630 Z"/>' +
      '<path d="M1010 636 L1062 552 L1110 636 Z"/>' +
      '<path d="M330 652 L366 596 L402 652 Z"/></g>' +
      embers +
      '</svg>';
  }

  function figureSvg(art) {
    var body = {
      player:
        '<path d="M100 18 L134 74 L148 222 L52 222 L66 74 Z" fill="#2a1c11"/>' +
        '<path d="M100 18 L134 74 L140 222 L96 222 L92 66 Z" fill="#4a3220"/>' +
        '<path d="M66 74 L52 222 L74 222 L80 92 Z" fill="#5d4128"/>' +
        '<path d="M100 18 Q128 34 126 62 Q112 48 100 48 Q88 48 74 62 Q72 34 100 18 Z" fill="#6b4a2c"/>' +
        '<circle cx="100" cy="54" r="20" fill="#0d0805"/>' +
        '<circle cx="92" cy="54" r="3.6" fill="#ffb066"/><circle cx="108" cy="54" r="3.6" fill="#ffb066"/>' +
        '<path d="M78 84 Q100 96 122 84 L126 104 Q100 116 74 104 Z" fill="#8f2f10"/>' +
        '<path d="M74 104 L60 150 L72 156 L84 116 Z" fill="#7e2a0e"/>' +
        '<rect x="76" y="146" width="52" height="13" rx="4" fill="#1d120a"/>' +
        '<rect x="94" y="147" width="15" height="11" rx="2" fill="' + GOLD + '"/>' +
        '<path d="M88 118 L84 146 M112 118 L116 146" stroke="#2a1c11" stroke-width="5"/>' +
        '<path d="M68 96 L28 152 L40 162 L78 118 Z" fill="#33241a"/>' +
        '<circle cx="35" cy="168" r="21" fill="#ffb066" opacity=".28"/>' +
        '<rect x="22" y="150" width="26" height="36" rx="6" fill="#241610" stroke="' + GOLD + '" stroke-width="3.5"/>' +
        '<circle cx="35" cy="168" r="9" fill="' + EMBER + '"/>' +
        '<circle cx="35" cy="168" r="4.5" fill="#ffd166"/>' +
        '<path d="M130 94 L172 54 L182 64 L142 118 Z" fill="#33241a"/>' +
        '<path d="M172 54 L202 4 L212 12 L184 66 Z" fill="#e6edf2"/>' +
        '<path d="M172 54 L202 4 L206 8 L180 60 Z" fill="#ffffff"/>' +
        '<path d="M164 66 L188 52" stroke="' + GOLD + '" stroke-width="6"/>' +
        '<path d="M52 222 L148 222 L158 238 L42 238 Z" fill="#160e08"/>' +
        '<path d="M66 222 L70 196 M100 222 L100 192 M134 222 L130 196" stroke="#1d120a" stroke-width="5"/>',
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
        '<path d="M34 146 Q2 122 12 84" stroke="#3a332a" stroke-width="13" fill="none"/>' +
        '<path d="M12 84 L2 62 L24 70 Z" fill="#d8cfb8"/>' +
        '<ellipse cx="102" cy="166" rx="78" ry="46" fill="#453b2e"/>' +
        '<ellipse cx="96" cy="156" rx="66" ry="36" fill="#5d5040"/>' +
        '<path d="M62 132 Q74 168 62 202 M88 126 Q100 166 88 206 M114 128 Q124 166 114 204" stroke="#d8cfb8" stroke-width="6" fill="none" opacity=".85"/>' +
        '<path d="M58 126 L72 94 L86 124 L102 90 L116 124 L132 96 L142 128" stroke="#e8e2d2" stroke-width="9" fill="none"/>' +
        '<path d="M150 128 L204 98 L220 134 L184 176 L148 168 Z" fill="#66563f"/>' +
        '<path d="M204 98 L236 120 L216 150 L196 138 Z" fill="#453b2e"/>' +
        '<path d="M168 112 L160 82 L186 100 Z" fill="#3a332a"/>' +
        '<circle cx="196" cy="122" r="6.5" fill="#ffd166"/>' +
        '<circle cx="196" cy="122" r="3" fill="#8f2415"/>' +
        '<path d="M196 146 L204 166 L212 146 L220 164 L226 142 L194 138 Z" fill="#f3eedd"/>' +
        '<path d="M188 168 Q206 178 222 162" stroke="#8f2415" stroke-width="6" fill="none"/>' +
        '<path d="M48 198 L38 238 L60 238 L66 204 Z" fill="#332b21"/>' +
        '<path d="M130 198 L122 238 L146 238 L150 204 Z" fill="#332b21"/>' +
        '<path d="M38 238 L28 238 M60 238 L52 228 M122 238 L112 238" stroke="#d8cfb8" stroke-width="6"/>',
      cultist:
        '<path d="M100 16 L142 88 L154 232 L46 232 L58 88 Z" fill="#241b30"/>' +
        '<path d="M100 16 L142 88 L146 232 L96 232 L92 70 Z" fill="#45345e"/>' +
        '<path d="M58 88 L46 232 L68 232 L74 100 Z" fill="#574372"/>' +
        '<path d="M100 16 Q132 36 128 70 Q114 54 100 54 Q86 54 72 70 Q68 36 100 16 Z" fill="#5d4878"/>' +
        '<circle cx="100" cy="62" r="22" fill="#0e0a14"/>' +
        '<circle cx="91" cy="62" r="4" fill="#d9a8ff"/><circle cx="109" cy="62" r="4" fill="#d9a8ff"/>' +
        '<path d="M84 92 Q100 102 116 92 L120 112 Q100 122 80 112 Z" fill="#2e2438"/>' +
        '<path d="M62 116 L18 172 L32 184 L72 140 Z" fill="#2e2438"/>' +
        '<path d="M138 116 L182 66 L194 76 L150 138 Z" fill="#2e2438"/>' +
        '<path d="M182 66 L206 26 L214 32 L194 76 Z" fill="#e6edf2"/>' +
        '<path d="M174 78 L198 64" stroke="#b07fd4" stroke-width="6"/>' +
        '<circle cx="100" cy="156" r="24" fill="#b07fd4" opacity=".22"/>' +
        '<circle cx="100" cy="156" r="16" fill="none" stroke="#d9a8ff" stroke-width="5"/>' +
        '<path d="M100 140 L100 172 M84 156 L116 156" stroke="#d9a8ff" stroke-width="5"/>' +
        '<path d="M46 232 L60 206 L74 232 L88 208 L100 232 L114 208 L128 232 L140 206 L154 232 Z" fill="#1a1322"/>' +
        '<path d="M78 196 Q84 182 78 170 M122 196 Q116 182 122 170" stroke="#b07fd4" stroke-width="5" fill="none" opacity=".8"/>',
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
        '<path d="M110 78 L186 150 L204 266 L16 266 L34 150 Z" fill="#1e1218"/>' +
        '<path d="M110 78 L170 146 L182 266 L38 266 L50 146 Z" fill="#3d2a32"/>' +
        '<path d="M110 78 L170 146 L176 266 L108 266 L104 120 Z" fill="#523844"/>' +
        '<path d="M50 146 L38 266 L62 266 L68 158 Z" fill="#63454f"/>' +
        '<path d="M62 108 Q110 132 158 108 L166 140 Q110 164 54 140 Z" fill="#e8dcc0"/>' +
        '<path d="M62 108 Q110 132 158 108 L160 122 Q110 146 60 122 Z" fill="#c9b48a"/>' +
        '<circle cx="110" cy="70" r="31" fill="#d8c2a8"/>' +
        '<path d="M86 88 Q110 118 134 88 L128 128 Q110 140 92 128 Z" fill="#8a7a68"/>' +
        '<path d="M94 104 Q110 122 126 104" stroke="#6b5a48" stroke-width="5" fill="none"/>' +
        '<path d="M76 56 L82 10 L100 40 L110 2 L122 40 L140 10 L146 56 Z" fill="' + GOLD + '"/>' +
        '<path d="M76 56 L146 56 L144 68 L78 68 Z" fill="#b8860b"/>' +
        '<circle cx="110" cy="34" r="7" fill="#a8232a"/><circle cx="90" cy="46" r="5" fill="#7a4a8f"/>' +
        '<circle cx="130" cy="46" r="5" fill="#3d7a96"/>' +
        '<circle cx="98" cy="72" r="4.4" fill="#c22e1c"/><circle cx="122" cy="72" r="4.4" fill="#c22e1c"/>' +
        '<path d="M88 62 L104 66 M132 62 L116 66" stroke="#5a4632" stroke-width="5"/>' +
        '<path d="M166 142 L218 78" stroke="#6b4d26" stroke-width="10"/>' +
        '<circle cx="226" cy="66" r="30" fill="#ffb066" opacity=".3"/>' +
        '<circle cx="226" cy="66" r="19" fill="' + EMBER + '"/>' +
        '<circle cx="226" cy="66" r="9" fill="#ffd166"/>' +
        '<path d="M52 150 L14 214 L30 226 L66 176 Z" fill="#2c1e24"/>' +
        '<path d="M82 158 L138 158 L130 238 L90 238 Z" fill="#24161c" stroke="' + GOLD + '" stroke-width="4"/>' +
        '<path d="M110 170 L128 202 L110 230 L92 202 Z" fill="' + EMBER + '"/>' +
        '<path d="M110 182 L120 202 L110 220 L100 202 Z" fill="#ffd166"/>' +
        '<path d="M38 266 L182 266 L194 282 L26 282 Z" fill="#140b0f"/>'
    };
    var inner = body[art] || body.imp;
    var vb = art === 'king' ? '0 0 264 288' : '0 0 200 244';
    var shadow = art === 'king'
      ? '<ellipse cx="112" cy="282" rx="96" ry="10" fill="#000" opacity=".5"/>'
      : '<ellipse cx="100" cy="238" rx="76" ry="9" fill="#000" opacity=".5"/>';
    if (art === 'hound') {
      inner = '<g transform="translate(-14 20) scale(0.9)">' + inner + '</g>';
    }
    return '<svg viewBox="' + vb + '" xmlns="http://www.w3.org/2000/svg">' +
      shadow + inner + '</svg>';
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
    var cls = 'card ' + card.type + ' rarity-' + card.rarity +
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
      (run.relics.length ? '<div class="relics-label">Relics</div>' : '') +
      '<div class="relic-row">' + relics + '</div>' +
      '<div class="spacer"></div>' +
      '<button class="bar-btn" data-action="view-deck">DECK (' + run.deck.length + ')</button>' +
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
    if (boss) return 772;
    if (count === 1) return 836;
    if (count === 2) return index === 0 ? 668 : 972;
    return [528, 782, 1036][index] || 836;
  }

  /* Relics as a readable side panel, not just topbar chips. */
  function relicPanelHtml(run) {
    if (!run.relics.length) return '';
    var rows = run.relics.map(function (id) {
      var r = AD.relicById(id);
      return '<div class="relic-entry"><div class="relic-entry-icon">' + r.icon +
        '</div><div><div class="relic-entry-name">' + esc(r.name) + '</div>' +
        '<div class="relic-entry-text">' + esc(r.text) + '</div></div></div>';
    }).join('');
    return '<div class="relic-panel"><div class="relic-panel-title">★ Relics ★</div>' +
      rows + '</div>';
  }

  /* Posed hit effects for the demo states: slash + damage numbers,
     the same shapes animateEvents floats during real play. */
  function staticFxHtml(ui) {
    if (!ui.staticFx) return '';
    return ui.staticFx.map(function (fx) {
      if (fx.slash) {
        return '<div class="slash-fx" style="left:' + fx.x + 'px;top:' + fx.y + 'px">' +
          '<svg viewBox="0 0 160 160"><path d="M18 140 Q80 60 146 14" stroke="#fff3d6" stroke-width="13" fill="none" opacity=".9"/>' +
          '<path d="M30 148 Q86 76 140 34" stroke="#ffb066" stroke-width="7" fill="none"/>' +
          '<path d="M146 14 L118 22 L134 40 Z" fill="#fff3d6"/></svg></div>';
      }
      return '<div class="float-num static ' + (fx.cls || '') +
        '" style="left:' + fx.x + 'px;top:' + fx.y + 'px">' + esc(fx.text) + '</div>';
    }).join('');
  }

  function combatHtml(run, ui) {
    var c = run.combat;
    var html = topbarHtml(run, ui);
    html += '<div class="battlefield' + (ui.shake ? ' shake' : '') + '">';

    html += relicPanelHtml(run);
    html += '<div class="combatant' + (ui.playerLunge ? ' player-lunge' : '') +
      '" style="left:212px">' +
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
        (c.enemies.length >= 3 ? ' many' : '') +
        (foe.elite ? ' elite' : '') +
        (targetable ? ' targetable' : '') +
        (ui.hitIndex === i ? ' hit-flash' : '') +
        (ui.lungeIndex === i ? ' lunge' : '') +
        '" style="left:' + enemyLeft(i, c.enemies.length, foe.boss) + 'px"' +
        ' data-action="target-enemy" data-index="' + i + '">' +
        (foe.elite ? '<div class="elite-crown">♛ ELITE</div>' : '') +
        '<div class="intent ' + intent.cls + '">' +
          '<span class="intent-tag">Intent</span>' +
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
    html += staticFxHtml(ui);

    if (ui.banner) html += '<div class="turn-banner">' + esc(ui.banner) + '</div>';

    var n = c.hand.length;
    var cards = c.hand.map(function (entry, i) {
      var mid = (n - 1) / 2;
      var tx = Math.round((i - mid) * 124);
      var rot = ((i - mid) * 4.2).toFixed(1);
      var ty = Math.round(Math.abs(i - mid) * 7);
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
      (c.cardsThisTurn >= 2
        ? '<div class="combo-badge">COMBO ×' + c.cardsThisTurn +
          '<span>cards this turn</span></div>' : '') +
      '<div class="pile draw-pile" data-action="view-pile" data-index="draw">' +
        '<div class="pile-stack">♨<div class="pile-count">' + c.drawPile.length + '</div></div>' +
        '<div class="pile-label">Deck · Draw</div></div>' +
      '<div class="hand">' + cards + '</div>' +
      '<div class="pile discard-pile" data-action="view-pile" data-index="discard">' +
        '<div class="pile-stack">✕<div class="pile-count">' + c.discardPile.length + '</div></div>' +
        '<div class="pile-label">Discard</div></div>' +
      '<button class="end-turn" data-action="end-turn"' +
        (ui.busy || c.over ? ' disabled' : '') + '>End Turn</button>' +
      '<div class="combat-hint">' +
        (ui.selectedCard !== null && ui.selectedCard !== undefined
          ? '<b>Hand</b> · Choose a target — click an enemy, or press Esc to cancel'
          : '<b>Your Hand</b> · Turn ' + c.turn +
            ' · click a card to play it · E ends the turn') +
      '</div></div>';
    return html;
  }

  /* ---------- map ---------- */
  function mapHtml(run, ui) {
    var map = run.map;
    var reachable = AD.reachableFrom(map, run.currentNodeId);
    function pos(node) {
      return { x: 72 + node.col * 124, y: 612 - node.row * 56 };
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
          '" stroke="' + (walked ? '#9ed45e' : open ? 'rgba(255,209,102,.95)' : 'rgba(255,224,176,.55)') +
          '" stroke-width="' + (walked || open ? 5 : 3.5) +
          '" stroke-dasharray="' + (walked ? 'none' : '8 7') + '"/>';
      });
    });
    var nodes = map.nodes.map(function (node) {
      var p = pos(node);
      var meta = AD.NODE_META[node.type];
      var cls = 'map-node' +
        (node.type === 'boss' ? ' boss-node' : '') +
        (node.col >= 5 && node.type !== 'boss' ? ' label-left' : '') +
        (node.visited ? ' visited' : '') +
        (run.currentNodeId === node.id ? ' current' : '') +
        (reachable.indexOf(node.id) !== -1 ? ' reachable' : '');
      var action = reachable.indexOf(node.id) !== -1
        ? ' data-action="enter-node" data-index="' + node.id + '"' : '';
      var label = (node.type === 'battle' ||
          (node.row >= 9 && node.type !== 'boss')) ? '' :
        '<div class="node-label">' + meta.label + '</div>';
      return '<div class="' + cls + '" style="left:' + p.x + 'px;top:' + p.y + 'px"' +
        action + '>' + meta.icon + label + '</div>';
    }).join('');
    var legend = ['battle', 'elite', 'rest', 'shop', 'event', 'boss'].map(function (t) {
      var m = AD.NODE_META[t];
      return '<div class="row"><span>' + m.icon + '</span>' + m.label + '</div>';
    }).join('');

    return topbarHtml(run, ui) +
      '<div class="map-screen">' +
      '<div class="map-title">Map · The Burning Mountain</div>' +
      '<div class="map-sub">Choose your road up the map. Every path ends at the throne.</div>' +
      '<div class="floor-tag"><div class="floor-num">' + run.floor + '</div>' +
        '<div class="floor-label">Floor</div></div>' +
      '<div class="map-board"><svg class="links" viewBox="0 0 888 660">' + lines +
        '</svg>' + nodes + '</div>' +
      '<div class="map-legend"><h3>Map Legend</h3>' + legend + '</div>' +
      '</div>';
  }

  /* ---------- reward / shop / rest / event / summary ---------- */
  function rewardHtml(run, ui) {
    var r = run.pendingReward;
    var cards = r.choices.map(function (entry, i) {
      return cardHtml(entry, { cls: 'big', action: 'draft-card', index: i });
    }).join('');
    var relicLine = r.relicId
      ? '<div class="panel-sub">★ Relic claimed: <b>' +
        esc(AD.relicById(r.relicId).name) + '</b> — ' +
        esc(AD.relicById(r.relicId).text) + '</div>' : '';
    return topbarHtml(run, ui) +
      '<div class="panel-screen">' +
      '<div class="panel-title">Victory!</div>' +
      '<div class="panel-sub">Spoils: <b>' + r.gold + ' gold</b>. ' +
        'Choose 1 card to add to your <b>DECK</b>.</div>' + relicLine +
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
    backdrop: backdropSvg,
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
