// Animals and colors. Every drawing here is made for this app.
// An animal stands on y = 0, is about 84 tall, centered on x = 0 and looks to the right.
(() => {
  const K = '#4a1530';
  const COLORS = { rosa: ['#f08fb4', '#c2386b', '#ffd9e6'], crema: ['#fff8ee', '#f3c9b6', '#ffffff'], naranja: ['#f6a04d', '#c96a22', '#ffe6c9'], cafe: ['#b07a52', '#7d4f30', '#edd3b8'], gris: ['#a9a6b4', '#76728a', '#ecebf1'], negro: ['#4f4858', '#2b2632', '#d9d4de'], azul: ['#7cc0ea', '#3f86c4', '#dff1fd'], verde: ['#8fce9b', '#4f9a66', '#e2f6e4'], amarillo: ['#ffd46b', '#e0a22e', '#fff3cd'], lila: ['#c3a5ec', '#8a64c4', '#efe6fc'] };
  // the face follows the mood while an animal is being drawn
  let face = '';
  const eye = (x, y, r = 3.6) => {
    if (face === 'sueno') return `<path d="M${x - r - 1.5} ${y}q${r + 1.5} ${r + 1.5} ${2 * r + 3} 0" fill="none" stroke="${K}" stroke-width="2.200" stroke-linecap="round"/>`;
    if (face === 'feliz' || face === 'fiesta') return `<path d="M${x - r - 1.5} ${y + 1.5}q${r + 1.5} ${-r - 4} ${2 * r + 3} 0" fill="none" stroke="${K}" stroke-width="2.600" stroke-linecap="round"/>`;
    if (face === 'amor') return `<path d="M${x} ${y + 5}c-9 -6 -5 -13 0 -8c5 -5 9 2 0 8z" fill="#ff3d78" stroke="#fff" stroke-width=".8"/>`;
    const side = x < 0 ? -1 : 1, brow = face === 'enojo' ? `<path d="M${x - side * 6} ${y - 5}L${x + side * 5} ${y - 9}" stroke="${K}" stroke-width="2.800" stroke-linecap="round"/>` : face === 'triste' ? `<path d="M${x - side * 5} ${y - 9}L${x + side * 5} ${y - 6}" stroke="${K}" stroke-width="2.200" stroke-linecap="round"/><path class="tear" d="M${x + side * 2} ${y + 6}q4 6 0 8q-4 -2 0 -8z" fill="#6ec3f0"/>` : '';
    return `<g class="ey">` + open(x, y, r) + `</g>` + brow;
  };
  const open = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r + 1.5}" fill="#fff" opacity=".9"/><circle cx="${x}" cy="${y}" r="${r}" fill="${K}"/><circle cx="${x + 1.2}" cy="${y - 1.3}" r="1.2" fill="#fff"/>`;
  const cheek = (x, y) => [-x, x].map(v => `<circle cx="${v}" cy="${y}" r="4.200" fill="#ff8fb0" opacity=".65"/>`).join('');
  const smile = (y, w = 6) => `<path d="M0 ${y}q${-w / 2} 4 ${-w} .5M0 ${y}q${w / 2} 4 ${w} .5" fill="none" stroke="${K}" stroke-width="1.800" stroke-linecap="round"/>`;
  const body = (a, l, w = 23) => `<path d="M${-w} 0C${-w - 5} -32 -14 -44 0 -44S${w + 5} -32 ${w} 0z" fill="${a}"/><ellipse cx="0" cy="-13" rx="12" ry="13" fill="${l}"/>`;
  const paws = (a, b) => [-10, 10].map(x => `<ellipse cx="${x}" cy="-3" rx="8" ry="4.500" fill="${a}" stroke="${b}" stroke-width="1.200"/>`).join('');
  const both = f => f(-1) + f(1);
  const ART = {
    pajarito: ([a, b]) => `<g transform="translate(-236 -98)"><path d="M222 82l-34 20 8-26z" fill="${b}"/><path d="M200 76c-4-34 22-52 46-48 22 4 30 24 24 40-6 18-30 26-50 22-12-2-19-6-20-14z" fill="${a}"/><path d="M206 74c10-22 30-22 40-8-6 16-26 20-40 8z" fill="${b}"/><path d="M270 46l17 6-16 8z" fill="#f2a33a"/><path d="M228 90v8m12-9v9" stroke="#f2a33a" stroke-width="4"/>${eye(256, 46, 3.8)}</g>`,
    gato: ([a, b, l]) => `<path d="M18 -7C48 -4 46 -34 35 -42" fill="none" stroke="${b}" stroke-width="8" stroke-linecap="round"/>${body(a, l)}${paws(a, b)}${both(s => `<path d="M${s * 24} -60L${s * 21} -86 ${s * 4} -75z" fill="${a}" stroke="${a}" stroke-width="3" stroke-linejoin="round"/><path d="M${s * 20} -66L${s * 18.5} -79 ${s * 9} -73z" fill="${b}"/>`)}<ellipse cx="0" cy="-56" rx="26" ry="21" fill="${a}"/><path d="M-5 -76v7M0 -77v9M5 -76v7" stroke="${b}" stroke-width="3" stroke-linecap="round"/>${eye(-10, -57)}${eye(10, -57)}${cheek(17, -49)}<path d="M-3 -52h6l-3 3.500z" fill="#e0557f"/>${smile(-48)}<path d="M-22 -50l-13 -3M-22 -46l-12 2M22 -50l13 -3M22 -46l12 2" stroke="${K}" stroke-width="1.300" stroke-linecap="round" opacity=".6"/>`,
    perro: ([a, b, l]) => `<path d="M20 -12C36 -12 40 -24 38 -32" fill="none" stroke="${a}" stroke-width="9" stroke-linecap="round"/>${body(a, l)}${paws(a, b)}<ellipse cx="0" cy="-56" rx="25" ry="22" fill="${a}"/><ellipse cx="11" cy="-59" rx="10" ry="11" fill="${b}" opacity=".55"/>${both(s => `<path d="M${s * 14} -76C${s * 34} -80 ${s * 38} -58 ${s * 32} -42C${s * 24} -40 ${s * 22} -56 ${s * 14} -76z" fill="${b}"/>`)}<ellipse cx="0" cy="-47" rx="12" ry="9.500" fill="${l}"/>${eye(-10, -60)}${eye(10, -60)}<path d="M-4 -43q4 11 8 0z" fill="#f2688f"/><ellipse cx="0" cy="-51" rx="5" ry="3.600" fill="${K}"/>${smile(-46, 7)}<path d="M-15 -35Q0 -27 15 -35" fill="none" stroke="#e0557f" stroke-width="5" stroke-linecap="round"/><circle cx="0" cy="-28" r="4" fill="#ffd46b"/>`,
    oso: ([a, b, l]) => `${body(a, l, 27)}${paws(a, b)}${both(s => `<circle cx="${s * 19}" cy="-75" r="9.500" fill="${a}"/><circle cx="${s * 19}" cy="-75" r="5" fill="${b}"/>`)}<ellipse cx="0" cy="-57" rx="28" ry="22.500" fill="${a}"/><ellipse cx="0" cy="-49" rx="12.500" ry="9.500" fill="${l}"/>${eye(-11, -60)}${eye(11, -60)}${cheek(20, -51)}<ellipse cx="0" cy="-53" rx="5" ry="3.600" fill="${K}"/>${smile(-48)}`,
    conejo: ([a, b, l]) => `<circle cx="24" cy="-9" r="8" fill="${l}" stroke="${b}" stroke-width="1"/>${body(a, l, 21)}${paws(a, b)}${both(s => `<path d="M${s * 5} -62C${s * 0} -92 ${s * 10} -104 ${s * 17} -98S${s * 22} -76 ${s * 17} -60z" fill="${a}"/><path d="M${s * 9} -70C${s * 7} -86 ${s * 11} -95 ${s * 14} -92S${s * 17} -78 ${s * 14} -68z" fill="${b}" opacity=".7"/>`)}<ellipse cx="0" cy="-54" rx="24" ry="20" fill="${a}"/>${eye(-10, -56)}${eye(10, -56)}${cheek(16, -48)}<path d="M-3 -51h6l-3 3.500z" fill="#e0557f"/>${smile(-47, 5)}<rect x="-3" y="-45" width="6" height="5" rx="1.200" fill="#fff" stroke="${K}" stroke-width=".8"/>`,
    ajolote: ([a, b, l]) => `<path d="M8 -9C30 -2 36 -16 43 -26C48 -4 28 7 4 -1z" fill="${b}"/><path d="M-15 -30C-19 -6 -9 0 0 0S19 -6 15 -30z" fill="${a}"/><ellipse cx="0" cy="-13" rx="9" ry="11" fill="${l}"/>${both(s => `<path d="M${s * 13} -20l${s * 11} 6" stroke="${a}" stroke-width="7" stroke-linecap="round"/><path d="M${s * 23} -58Q${s * 33} -62 ${s * 38} -74M${s * 27} -50Q${s * 38} -50 ${s * 46} -57M${s * 25} -41Q${s * 36} -36 ${s * 44} -38" fill="none" stroke="${b}" stroke-width="7" stroke-linecap="round"/>`)}<ellipse cx="0" cy="-49" rx="30" ry="21" fill="${a}"/>${eye(-16, -50)}${eye(16, -50)}${cheek(21, -41)}<path d="M-9 -43q9 8 18 0" fill="none" stroke="${K}" stroke-width="2" stroke-linecap="round"/><g fill="${b}" opacity=".5"><circle cx="-5" cy="-64" r="2"/><circle cx="4" cy="-66" r="1.500"/><circle cx="10" cy="-62" r="2"/></g>`,
    pez: ([a, b, l]) => `<path d="M-20 -38C-34 -62 -48 -58 -47 -56Q-38 -38 -47 -20C-48 -18 -34 -14 -20 -38z" fill="${b}"/><path d="M-10 -56Q4 -78 20 -56z" fill="${b}"/><path d="M-4 -20Q4 -6 14 -18z" fill="${b}"/><ellipse cx="4" cy="-38" rx="32" ry="22" fill="${a}"/><path d="M-9 -58C-15 -46 -15 -30 -9 -18L-1 -16.500C-7 -30 -7 -46 -1 -59.500z" fill="${l}"/><path d="M4 -34Q-6 -28 2 -22Q12 -24 12 -33z" fill="${b}"/>${eye(20, -43, 4)}<circle cx="24" cy="-32" r="4" fill="#ff8fb0" opacity=".65"/><path d="M28 -34q3 3 7 .5" fill="none" stroke="${K}" stroke-width="2" stroke-linecap="round"/>`,
  };
  const MOODS = { feliz: 'Feliz', amor: 'Con amor', sueno: 'Con sueño', hambre: 'Con hambre', chamba: 'Trabajando', fiesta: 'De fiesta', triste: 'Triste', enojo: 'De malas' };
  const heart = (x, y, k, c) => `<path transform="translate(${x} ${y}) scale(${k})" d="M0 9C-13 0 -7 -10 0 -4C7 -10 13 0 0 9z" fill="${c}"/>`;
  // what floats around each one; side is -1 on the left and 1 on the right
  const AURA = {
    feliz: s => [0, 1, 2].map(i => `<path class="au" style="animation-delay:${-i * .9}s" transform="translate(${s * (34 + i * 7)} ${-62 - i * 13})" d="M0 -6L1.700 -1.700 6 0 1.700 1.700 0 6 -1.700 1.700 -6 0 -1.700 -1.700z" fill="#ffc83d"/>`).join(''),
    amor: s => [0, 1, 2, 3].map(i => `<g class="up" style="animation-delay:${-i * .7}s">${heart(s * (20 + i % 3 * 13), -62, .7 + i % 2 * .3, i % 2 ? '#ff5c8d' : '#ff8fb5')}</g>`).join(''),
    sueno: s => [0, 1, 2].map(i => `<g class="up" style="animation-delay:${-i * 1}s"><path transform="translate(${s * 30 + i * 6} ${-62 - i * 5}) scale(${.7 + i * .25})" d="M-6 -6H6L-6 6H6" fill="none" style="stroke:var(--hi)" stroke-width="3.400" stroke-linecap="round" stroke-linejoin="round"/></g>`).join(''),
    hambre: s => `<g class="bob"><circle cx="${s * 31}" cy="-64" r="2.600" fill="#fff"/><circle cx="${s * 36}" cy="-72" r="4" fill="#fff"/><g transform="translate(${s * 46} -91)"><ellipse rx="22" ry="16" fill="#fff"/><path d="M-13 6A13 13 0 0 1 13 6z" fill="#f4b942" stroke="#c98a1d" stroke-width="1.400"/><path d="M-11 0q3 -5 5 -1q3 -6 6 -1q3 -5 5 0q3 -3 6 2" fill="none" stroke="#5fae4b" stroke-width="3.400" stroke-linecap="round"/><circle cx="-3" cy="-4" r="2" fill="#e0446f"/><circle cx="5" cy="-4" r="2" fill="#e0446f"/></g></g>`,
    chamba: s => `<g transform="translate(${-s * 4} 2)"><path d="M-22 -2L-19 -23H19L22 -2z" fill="#4b5268"/><path d="M-17 -5L-15 -20H15L17 -5z" fill="#2c3245"/>${heart(0, -12, .55, '#ff8fb5')}<rect x="-26" y="-3" width="52" height="5" rx="2.500" fill="#8d95ad"/></g>${[0, 1, 2].map(i => `<circle class="dot" style="animation-delay:${i * .25}s" cx="${s * 30 + i * 8 - 8}" cy="-88" r="3.400" fill="#fff"/>`).join('')}`,
    fiesta: s => Array.from({ length: 12 }, (_, i) => `<rect class="cf" style="animation-delay:${-(i * 37 % 20) / 10}s" x="${(i * 29 % 84) - 42}" y="-108" width="5" height="8" rx="1" fill="${['#ff5c8d', '#5bb8e8', '#ffc83d', '#8fce9b', '#c3a5ec'][i % 5]}"/>`).join(''),
    triste: s => `<g class="bob" transform="translate(0 0)"><path d="M-22 -92a10 10 0 0 1 2 -20 14 14 0 0 1 26 -4 11 11 0 0 1 16 11 7 7 0 0 1 0 13z" fill="#b9c2d6"/></g>${[0, 1, 2, 3].map(i => `<path class="dr" style="animation-delay:${-i * .28}s" d="M${-15 + i * 10} -88l-1.500 7" stroke="#6ec3f0" stroke-width="2.600" stroke-linecap="round"/>`).join('')}`,
    enojo: s => [-1, 1].map(q => `<g class="pf" style="animation-delay:${q * .3}s"><path d="M${q * 24} -78q${q * 12} -6 ${q * 8} -14M${q * 32} -70q${q * 12} -2 ${q * 13} -11" fill="none" stroke="#ff5a4a" stroke-width="4" stroke-linecap="round"/></g>`).join(''),
  };
  const WET = new Set(['ajolote', 'pez']);
  const NAMES = { pajarito: 'Pajarito', ajolote: 'Ajolote', pez: 'Pececito', gato: 'Gatito', perro: 'Perrito', oso: 'Osito', conejo: 'Conejito' };
  const ok = x => ({ h: GIFT[x?.h] ? x.h : '', k: ART[x?.k] ? x.k : 'pajarito', c: COLORS[x?.c] ? x.c : null });
  // gifts stand on the head, at the height of each animal
  const TOP = { pajarito: [12, -68], gato: [0, -74], perro: [0, -76], oso: [0, -77], conejo: [0, -72], ajolote: [0, -68], pez: [12, -59] };
  const GIFT = {
    flor: `<g transform="translate(13 2)">${[0, 72, 144, 216, 288].map(a => `<circle cx="0" cy="-6" r="5" fill="#ff8fb5" stroke="#d94f82" stroke-width=".8" transform="rotate(${a})"/>`).join('')}<circle r="4" fill="#ffd46b"/></g>`,
    gorro: `<path d="M-12 3L0 -25 12 3Q0 8 -12 3z" fill="#5bb8e8"/><path d="M-8.500 -5L6 -11M-11 2L9.500 -4" stroke="#fff" stroke-width="3"/><circle cy="-26" r="5" fill="#ffd46b"/>`,
    mono: `<g transform="translate(0 -1)"><path d="M0 0C-8 -13 -21 -11 -19 0S-8 13 0 0C8 -13 21 -11 19 0S8 13 0 0z" fill="#e0446f"/><circle r="5" fill="#b02c52"/></g>`,
    corona: `<path d="M-15 4L-17 -14 -8 -6 0 -19 8 -6 17 -14 15 4Q0 8 -15 4z" fill="#ffc83d" stroke="#d99a16" stroke-width="1.400" stroke-linejoin="round"/><circle cx="0" cy="-3" r="2.600" fill="#e0446f"/><circle cx="-9" cy="-1" r="2" fill="#5bb8e8"/><circle cx="9" cy="-1" r="2" fill="#5bb8e8"/>`,
  };
  const GIFTS = [['flor', 3, 'Florecita'], ['gorro', 7, 'Gorrito'], ['mono', 14, 'Moñito'], ['corona', 30, 'Corona'], ['casa', 60, 'Casita'], ['arco', 100, 'Arcoíris']];
  const draw = (x, d) => { const o = ok(x), [tx, ty] = TOP[o.k]; return ART[o.k](COLORS[o.c || d]) + (GIFT[x?.h] ? `<g transform="translate(${tx} ${ty})">${GIFT[x.h]}</g>` : '') };
  // fish and axolotls get a bowl when their partner lives on land
  const bowl = s => `<path d="M-26 -78C-54 -62 -50 0 -20 0H20C50 0 54 -62 26 -78z" fill="#cfeef7" opacity=".75"/><path d="M-41 -52C-48 -24 -38 0 -20 0H20C38 0 48 -24 41 -52Q30 -46 20 -52T0 -52T-20 -52T-41 -52z" fill="#8fd3e6" opacity=".7"/><g transform="translate(0 -7) scale(.66)">${s}</g><circle cx="-27" cy="-40" r="2.600" fill="#fff"/><circle cx="-31" cy="-30" r="1.800" fill="#fff"/><path d="M-28 -78H28" stroke="#fff" stroke-width="5" stroke-linecap="round"/><path d="M33 -60Q41 -44 38 -28" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".8"/>`;
  const many = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('');
  function around(env, sea) { // sun or moon, clouds, rain or snow, and the ground
    const w = env.sky, wet = w === 'Lluvia' || w === 'Tormenta' || w === 'Nieve', grey = wet || w === 'Nublado' || w === 'Neblina';
    const cloud = (x, y, k, o) => `<g transform="translate(${x} ${y}) scale(${k})" opacity="${o}"><path class="cl" d="M-30 12a13 13 0 0 1 2-26 19 19 0 0 1 36-5 14 14 0 0 1 20 14 9 9 0 0 1 0 17z" fill="${grey ? '#dfe3ee' : '#fff'}"/></g>`;
    return (env.night ? `<path d="M192 -14a17 17 0 1 0 17 23 14 14 0 0 1 -17 -23z" fill="#ffe08a"/>` + [[250, -46], [276, -28], [334, -50], [366, -34], [182, -10], [312, -14], [150, -40], [455, -44], [500, -20], [90, -24]].map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="${1.6 + i % 3 * .5}" style="fill:var(--hi)" opacity=".7"/>`).join('')
      : `<circle cx="196" cy="2" r="24" fill="#ffe7a3" opacity=".6"/><circle cx="196" cy="2" r="15" fill="#ffcf5c"/>`)
      + (w === 'Soleado' ? cloud(352, -14, .55, .75) : cloud(222, 6, .8, .95) + cloud(330, -14, .9, .95) + cloud(120, -30, .9, .8) + cloud(520, -24, 1, .8))
      + (env.days >= 100 ? ['#ff8f9f', '#ffc46b', '#fff0a0', '#a5e0b0', '#9ccff0', '#cdb4f2'].map((c, i) => `<path d="M${188 + i * 6} 84A${112 - i * 6} ${112 - i * 6} 0 0 1 ${412 - i * 6} 84" fill="none" stroke="${c}" stroke-width="6.400" opacity=".8"/>`).join('') : '')
      + (env.days >= 60 && !sea ? `<g transform="translate(412 82) scale(.56)"><path d="M-26 0V-30H26V0z" fill="#fff3e0"/><path d="M-33 -28L0 -56 33 -28z" fill="#d9648f"/><path d="M-7 0V-16a7 7 0 0 1 14 0V0z" fill="#a8653c"/><circle cx="-16" cy="-18" r="4.500" fill="#8fd3e6"/><circle cx="16" cy="-18" r="4.500" fill="#8fd3e6"/></g>` : '')
      + (sea ? '' : `<path d="M-900 104C-500 66 -200 92 60 74S420 60 640 82 1200 70 1500 96V160H-900z" style="fill:color-mix(in srgb,var(--but) 72%,var(--g3))"/><path d="M-900 120C-300 92 100 88 300 92S900 96 1500 118V180H-900z" style="fill:var(--but)"/>`)
      + (w === 'Lluvia' || w === 'Tormenta' ? `<g stroke="#6fb3dc" stroke-width="2.200" stroke-linecap="round" opacity=".8">${many(26, i => `<path class="rn" style="animation-delay:${-(i * 37 % 110) / 100}s" d="M${100 + i * 16} ${-90 + i * 29 % 40}l-2 9"/>`)}</g>` : '')
      + (w === 'Nieve' ? `<g fill="#fff">${many(26, i => `<circle class="sn" style="animation-delay:${-(i * 53 % 600) / 100}s" cx="${100 + i * 16}" cy="${-80 + i * 29 % 30}" r="${2 + i % 3 * .7}"/>`)}</g>` : '');
  }
  function scene(a, b, env, ma, mb) {
    const A = ok(a), B = ok(b), wa = WET.has(A.k), wb = WET.has(B.k), sea = wa && wb, wire = A.k === 'pajarito' && B.k === 'pajarito';
    const one = (x, d, wet, m) => { face = m || ''; const s = draw(x, d); face = ''; return `<g class="br">${wet && !sea ? bowl(s) : s}</g>` }, mood = (m, s, x) => AURA[m] ? `<g transform="translate(${x} ${up})" pointer-events="none">${AURA[m](s)}</g>` : '', up = sea ? 90 : 98, days = env?.days || 0, size = env ? .84 + .24 * Math.min(1, days / 30) : 1;
    return (env ? around(env, sea) : '') + (sea ? `<path d="M-900 34q20 -9 40 0${'t40 0'.repeat(58)}V130H-900z" fill="#8fd3e6" opacity=".55"/><path d="M-900 46q20 -9 40 0${'t40 0'.repeat(58)}V130H-900z" fill="#6fc0da" opacity=".4"/><path d="M168 112q-8 -16 2 -30t0 -26M432 112q8 -16 -2 -30t0 -26" fill="none" stroke="#4f9a66" stroke-width="6" stroke-linecap="round"/><g fill="#fff" opacity=".85"><circle cx="186" cy="58" r="4"/><circle cx="193" cy="46" r="2.500"/><circle cx="412" cy="62" r="3"/><circle cx="405" cy="50" r="4"/><circle cx="300" cy="86" r="2.500"/></g>` : '')
      + (wire ? `<path d="M-400 58Q300 116 1000 58" fill="none" style="stroke:var(--ink)" stroke-width="4"/>` : '')
      + `<g transform="translate(243 ${up})"><g class="ch" data-who="a"><g transform="scale(${size})">${one(A, 'rosa', wa, ma)}</g></g></g><g transform="translate(357 ${up}) scale(-1 1)"><g class="ch" data-who="b"><g transform="scale(${size})">${one(B, 'crema', wb, mb)}</g></g></g>${mood(ma, -1, 243)}${mood(mb, 1, 357)}<path class="ht" d="M300 16c-12-14-26 2 0 20 26-18 12-34 0-20z" style="fill:${sea ? '#fff' : 'var(--top)'}"/>`;
  }
  const THEMES = {
    rosa: { n: 'Rosa', top: '#c2386b', but: '#f7a8c4', ink: '#4a1530', soft: '#7f4259', g: ['#f79fbe', '#fbc4d5', '#f9b3ca', '#fff3e4'] },
    lila: { n: 'Lila', top: '#7a4bb8', but: '#d3bdf2', ink: '#2f1a4f', soft: '#65508a', g: ['#cdb4f2', '#e6d8fa', '#d9c4f5', '#fdf5ec'] },
    cielo: { n: 'Cielo', top: '#1f6fa8', but: '#a9d6f2', ink: '#10304a', soft: '#45667f', g: ['#9ccff0', '#cfe8f8', '#b5dcf4', '#fff6ea'] },
    menta: { n: 'Menta', top: '#1f7a5c', but: '#a8dfc6', ink: '#10382b', soft: '#456b5e', g: ['#9adcc0', '#cdeedd', '#b4e5cf', '#fff7ea'] },
    durazno: { n: 'Durazno', top: '#b8461c', but: '#fbc19d', ink: '#4a2010', soft: '#80513c', g: ['#fbb48c', '#fdd9bf', '#fbc5a3', '#fff6e6'] },
    cafe: { n: 'Café', top: '#85542f', but: '#e6c9a8', ink: '#3b2414', soft: '#6d523e', g: ['#e3c19b', '#f1dfc9', '#e9ccac', '#fffaf1'] },
    noche: { n: 'Noche', dark: 1, top: '#d3487b', but: '#f7a8c4', ink: '#ffeef3', soft: '#dbb0c0', g: ['#6b2650', '#472048', '#5b2147', '#241021'] },
  };
  function theme(k) {
    const T = THEMES[k] || THEMES.rosa, r = document.documentElement.style, set = (n, v) => r.setProperty('--' + n, v);
    set('top', T.top); set('but', T.but); set('ink', T.ink); set('soft', T.soft); T.g.forEach((c, i) => set('g' + i, c));
    set('dark', T.dark ? '#2b0f20' : T.ink); set('hi', T.dark ? '#ff9dbd' : T.top); set('bad', T.dark ? '#ffb0a8' : '#a3133f');
    set('bg', T.g[3]); set('panel', T.dark ? 'rgba(255,255,255,.11)' : 'rgba(255,255,255,.8)'); set('glass', T.dark ? 'rgba(58,24,50,.82)' : 'rgba(255,251,246,.86)');
    set('sheet', T.dark ? 'rgba(52,23,46,.96)' : 'rgba(255,249,243,.97)'); set('rim', T.dark ? 'rgba(255,255,255,.16)' : 'rgba(255,255,255,.85)');
    r.colorScheme = T.dark ? 'dark' : 'light'; document.querySelector('meta[name=theme-color]').content = T.g[0];
  }
  window.look = { MOODS, face: (m, x, d) => { face = m; const s = draw(x, d); face = ''; return s + (AURA[m] ? AURA[m](1) : '') }, GIFTS, GIFT, scene, draw, theme, THEMES, COLORS, NAMES, ok };
})();
