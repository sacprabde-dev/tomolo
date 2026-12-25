/* Tomolo letters: build a sound, write the letter, check yourself. Hangul, kana, Sinhala and Tamil.
   The writing check compares the shape you drew with the letter's own shape. It does not judge stroke order. */
(function () {
  'use strict';
  var root = document.getElementById('letters'); if (!root) return;
  var R = window.TomoloReview, K = 'tomolo.letters';
  var ls = { get: function (k, d) { try { var v = localStorage.getItem(k); return v ? JSON.parse(v) : d } catch (e) { return d } }, set: function (k, v) { try { localStorage.setItem(k, JSON.stringify(v)) } catch (e) {} } };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c] }) };
  function P(s) { return s.trim().split(/\s+/).map(function (x) { var i = x.indexOf(':'); return [x.slice(0, i), x.slice(i + 1)] }) }
  var KANA = 'あ:a い:i う:u え:e お:o か:ka き:ki く:ku け:ke こ:ko さ:sa し:shi す:su せ:se そ:so た:ta ち:chi つ:tsu て:te と:to な:na に:ni ぬ:nu ね:ne の:no は:ha ひ:hi ふ:fu へ:he ほ:ho ま:ma み:mi む:mu め:me も:mo や:ya ゆ:yu よ:yo ら:ra り:ri る:ru れ:re ろ:ro わ:wa を:o ん:n';
  function kata(s) { return s.replace(/[\u3041-\u3096]/g, function (c) { return String.fromCharCode(c.charCodeAt(0) + 96) }) }
  function rows(p) { return [['Vowels', p.slice(0, 5)], ['K and S', p.slice(5, 15)], ['T and N', p.slice(15, 25)], ['H and M', p.slice(25, 35)], ['Y, R, W and N', p.slice(35)]] }
  var L = {
    ko: { l: 'ko', n: 'Hangul', a: '한', c: '#C63D5B', f: 'Jua', first: 'lesson-ko.html#1', g: [['Consonants', P('ㄱ:g/k ㄴ:n ㄷ:d/t ㄹ:r/l ㅁ:m ㅂ:b/p ㅅ:s ㅇ:silent/ng ㅈ:j ㅊ:ch ㅋ:k ㅌ:t ㅍ:p ㅎ:h')], ['Vowels', P('ㅏ:a ㅑ:ya ㅓ:eo ㅕ:yeo ㅗ:o ㅛ:yo ㅜ:u ㅠ:yu ㅡ:eu ㅣ:i')], ['Double consonants', P('ㄲ:kk ㄸ:tt ㅃ:pp ㅆ:ss ㅉ:jj')], ['Joined vowels', P('ㅐ:ae ㅒ:yae ㅔ:e ㅖ:ye ㅘ:wa ㅙ:wae ㅚ:oe ㅝ:wo ㅞ:we ㅟ:wi ㅢ:ui')]] },
    ja: { l: 'ja', n: 'Hiragana', a: 'あ', c: '#3E7A43', f: 'M PLUS Rounded 1c', first: 'lesson-ja.html#1', g: rows(P(KANA)) },
    kk: { l: 'ja', n: 'Katakana', a: 'ア', c: '#3E7A43', f: 'M PLUS Rounded 1c', first: 'lesson-ja.html#2', g: rows(P(kata(KANA))) },
    si: { l: 'si', n: 'Sinhala', a: 'අ', c: '#A8541C', f: 'Noto Sans Sinhala', first: 'lesson-si.html#1', g: [['Vowels', P('අ:a ආ:ā ඇ:ä ඈ:ǟ ඉ:i ඊ:ī උ:u ඌ:ū එ:e ඒ:ē ඔ:o ඕ:ō')], ['Everyday consonants', P('ක:ka ග:ga ච:ca ජ:ja ට:ṭa ඩ:ḍa ත:ta ද:da න:na ප:pa බ:ba ම:ma ය:ya ර:ra ල:la ව:va ස:sa හ:ha')], ['More consonants', P('ණ:ṇa ළ:ḷa ශ:śa ෂ:ṣa ඛ:kha ඝ:gha ඨ:ṭha ථ:tha ධ:dha ඵ:pha භ:bha ඥ:gna ෆ:fa')], ['Nasal pairs', P('ඟ:nga ඬ:nḍa ඳ:nda ඹ:mba')]] },
    ta: { l: 'ta', n: 'Tamil', a: 'அ', c: '#8A3FA0', f: 'Noto Sans Tamil', first: 'lesson-ta.html#1', g: [['Vowels', P('அ:a ஆ:ā இ:i ஈ:ī உ:u ஊ:ū எ:e ஏ:ē ஐ:ai ஒ:o ஓ:ō ஔ:au')], ['Consonants', P('க:ka ங:ṅa ச:ca ஞ:ña ட:ṭa ண:ṇa த:ta ந:na ப:pa ம:ma ய:ya ர:ra ல:la வ:va ழ:ḻa ள:ḷa ற:ṟa ன:ṉa')], ['Borrowed sounds', P('ஜ:ja ஷ:ṣa ஸ:sa ஹ:ha')]] }
  };
  Object.keys(L).forEach(function (k) { var x = L[k]; x.all = [].concat.apply([], x.g.map(function (g) { return g[1] })); x.rom = {}; x.all.forEach(function (p) { x.rom[p[0]] = p[1] }) });
  /* how each script joins its parts */
  var CHO = 'ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ', JUNG = 'ㅏㅐㅑㅒㅓㅔㅕㅖㅗㅘㅙㅚㅛㅜㅝㅞㅟㅠㅡㅢㅣ', JONG = ['', 'ㄱ', 'ㄲ', 'ㄳ', 'ㄴ', 'ㄵ', 'ㄶ', 'ㄷ', 'ㄹ', 'ㄺ', 'ㄻ', 'ㄼ', 'ㄽ', 'ㄾ', 'ㄿ', 'ㅀ', 'ㅁ', 'ㅂ', 'ㅄ', 'ㅅ', 'ㅆ', 'ㅇ', 'ㅈ', 'ㅊ', 'ㅋ', 'ㅌ', 'ㅍ', 'ㅎ'];
  var CR = ['g', 'kk', 'n', 'd', 'tt', 'r', 'm', 'b', 'pp', 's', 'ss', '', 'j', 'jj', 'ch', 'k', 't', 'p', 'h'], FR = { '': '', 'ㄱ': 'k', 'ㄴ': 'n', 'ㄷ': 't', 'ㄹ': 'l', 'ㅁ': 'm', 'ㅂ': 'p', 'ㅇ': 'ng' };
  function syl(c, v, f) { return String.fromCharCode(0xAC00 + (CHO.indexOf(c) * 21 + JUNG.indexOf(v)) * 28 + JONG.indexOf(f || '')) }
  var SV = [['', 'a'], ['ා', 'ā'], ['ැ', 'ä'], ['ෑ', 'ǟ'], ['ි', 'i'], ['ී', 'ī'], ['ු', 'u'], ['ූ', 'ū'], ['ෙ', 'e'], ['ේ', 'ē'], ['ො', 'o'], ['ෝ', 'ō'], ['්', '']];
  var TV = [['', 'a'], ['ா', 'ā'], ['ி', 'i'], ['ீ', 'ī'], ['ு', 'u'], ['ூ', 'ū'], ['ெ', 'e'], ['ே', 'ē'], ['ை', 'ai'], ['ொ', 'o'], ['ோ', 'ō'], ['ௌ', 'au'], ['்', '']];
  var WHERE = {}; [['It goes after the letter.', 'ාැෑாிீ'], ['It sits on top.', 'ිී'], ['It joins at the bottom.', 'ුූுூ'], ['It is written before the letter, but said after it.', 'ෙெேை'], ['Its parts stand around the letter.', 'ේොෝொோௌ']].forEach(function (g) { g[1].split('').forEach(function (c) { WHERE[c] = g[0] }) });
  var HINT = { si: { 'ㄱ': 'ග', 'ㄴ': 'න', 'ㄷ': 'ද', 'ㄹ': 'ර', 'ㅁ': 'ම', 'ㅂ': 'බ', 'ㅅ': 'ස', 'ㅈ': 'ජ', 'ㅊ': 'ඡ', 'ㅋ': 'ඛ', 'ㅌ': 'ථ', 'ㅍ': 'ඵ', 'ㅎ': 'හ', 'ㅏ': 'අ', 'ㅑ': 'ය', 'ㅗ': 'ඔ', 'ㅛ': 'යො', 'ㅜ': 'උ', 'ㅠ': 'යු', 'ㅣ': 'ඉ', 'ㅐ': 'ඇ', 'ㅔ': 'එ' },
    ta: { 'ㄴ': 'ந', 'ㄹ': 'ர', 'ㅁ': 'ம', 'ㅅ': 'ஸ', 'ㅈ': 'ஜ', 'ㅎ': 'ஹ', 'ㅏ': 'அ', 'ㅑ': 'ய', 'ㅗ': 'ஒ', 'ㅛ': 'யொ', 'ㅜ': 'உ', 'ㅠ': 'யு', 'ㅣ': 'இ', 'ㅔ': 'எ' } };
  var KS = { si: { '': '', k: 'ක', s: 'ස', sh: 'ෂ', t: 'ත', ch: 'ච', n: 'න', h: 'හ', f: 'ෆ', m: 'ම', y: 'ය', r: 'ර', w: 'ව' }, ta: { '': '', k: 'க', s: 'ஸ', sh: 'ஷ', t: 'த', n: 'ந', h: 'ஹ', m: 'ம', y: 'ய', r: 'ர', w: 'வ' } };
  function hint(k, ch) { var s = ls.get('tomolo.support', 'en'); if (s !== 'si' && s !== 'ta') return ''; if (k === 'ko') return HINT[s][ch] || ''; if (L[k].l !== 'ja') return ''; var r = L[k].rom[ch], m = r && /^(sh|ch|[ksthfmnyrw]?)([aiueo])$/.exec(r); if (!m) return ''; var v = { si: { a: ['අ', ''], i: ['ඉ', 'ි'], u: ['උ', 'ු'], e: ['එ', 'ෙ'], o: ['ඔ', 'ො'] }, ta: { a: ['அ', ''], i: ['இ', 'ி'], u: ['உ', 'ு'], e: ['எ', 'ெ'], o: ['ஒ', 'ொ'] } }[s][m[2]]; if (!m[1]) return v[0]; var b = KS[s][m[1]]; return b ? b + v[1] : '' }

  var cur = 'ko', mode = 'build', ch = '', B = {}, mem = false, ink = [], Q = null, said = '';
  function X() { return L[cur] }
  function know(c) { return ((ls.get(K, {})[cur] || {})[c] || 0) }
  function mark(c, d) { if (!X().rom[c]) return; var a = ls.get(K, {}), m = a[cur] = a[cur] || {}; m[c] = Math.max(0, Math.min(3, (m[c] || 0) + d)); ls.set(K, a); document.dispatchEvent(new Event('tomolo:study')) }
  function nKnown() { return X().all.filter(function (p) { return know(p[0]) >= 2 }).length }
  function speakable(c) { if (cur !== 'ko' || c.length !== 1) return c; if (CHO.indexOf(c) > -1) return syl(c, 'ㅏ'); if (JUNG.indexOf(c) > -1) return syl('ㅇ', c); return c }
  function hear(c) { R && R.say(speakable(c), X().l) }
  function ear(id) { return R && R.can(speakable(id), X().l) ? '<button type="button" class="lt-ear" data-hear="' + esc(id) + '">Hear it</button>' : '' }
  function parts(w) { if (cur !== 'ko') return w; return w.split('').map(function (s) { var n = s.charCodeAt(0) - 0xAC00; return n < 0 || n > 11171 ? s : CHO[Math.floor(n / 588)] + JUNG[Math.floor(n % 588 / 28)] + JONG[n % 28] }).join('') }
  function seen(c) { var D = window.TOMOLO_LESSONS; if (!D) return ''; var col = { en: 2, si: 3, ta: 4 }[ls.get('tomolo.support', 'en')] || 2, sup = col === 2 ? 'en' : col === 3 ? 'si' : 'ta', hit; D[X().l].units.some(function (u, i) { return u.words.some(function (w) { if (parts(w[0]).indexOf(c) > -1) { hit = [w, i + 1]; return true } }) }); return hit ? '<p class="lt-in">You’ll meet it in <b lang="' + X().l + '">' + esc(hit[0][0]) + '</b>, <span' + (hit[0][col] ? ' lang="' + sup + '"' : '') + '>' + esc(hit[0][col] || hit[0][2]) + '</span>. <a href="lesson-' + X().l + '.html#' + hit[1] + '">Lesson ' + hit[1] + '</a></p>' : '' }

  /* ---------- build a sound ---------- */
  function setup() { var k = cur; B = k === 'ko' ? { c: 'ㅎ', v: 'ㅏ', f: 'ㄴ' } : L[k].l === 'ja' ? { c: 'k', v: 'a', f: '' } : { c: k === 'si' ? 'ක' : 'க', v: k === 'si' ? 'ි' : 'ி' }; ch = X().all.filter(function (p) { return know(p[0]) < 2 }).map(function (p) { return p[0] })[0] || X().all[0][0]; mem = false; ink = []; Q = null }
  var JC = ['', 'k', 's', 't', 'n', 'h', 'm', 'y', 'r', 'w'], JV = ['a', 'i', 'u', 'e', 'o'];
  function kana(c, v, f) { var t = { y: ['や', '', 'ゆ', '', 'よ'], w: ['わ', '', '', '', 'を'] }[c], i = JC.indexOf(c), j = JV.indexOf(v), s = t ? t[j] : P(KANA)[(i > 7 ? 38 : i * 5) + j][0]; if (!s) return ''; if (f) { if (f === '゛' ? 'ksth'.indexOf(c) < 0 || !c : c !== 'h') return ''; s = (s + (f === '゛' ? '\u3099' : '\u309A')).normalize('NFC') } return cur === 'kk' ? kata(s) : s }
  function krom(c, v, f) { if (!f) return L.ja.rom[kana0(c, v)]; if (f === '゜') return 'p' + v; if (c === 'k') return 'g' + v; if (c === 'h') return 'b' + v; if (c === 's') return v === 'i' ? 'ji' : 'z' + v; return v === 'i' ? 'ji' : v === 'u' ? 'zu' : 'd' + v }
  function kana0(c, v) { var s = kana(c, v, ''); return cur === 'kk' ? s.replace(/[\u30A1-\u30F6]/g, function (x) { return String.fromCharCode(x.charCodeAt(0) - 96) }) : s }
  function built() {
    if (cur === 'ko') return { t: syl(B.c, B.v, B.f), r: CR[CHO.indexOf(B.c)] + X().rom[B.v] + FR[B.f], how: '<span lang="ko">' + [B.c, B.v, B.f].filter(Boolean).join(' + ') + '</span>. ' + (B.f ? 'The last letter sits underneath.' : B.c === 'ㅇ' ? 'At the start, ㅇ makes no sound.' : 'ㅗㅛㅜㅠㅡ'.indexOf(B.v) > -1 ? 'This vowel sits under the consonant.' : 'Read left to right, then down.') };
    if (X().l === 'ja') { var s = kana(B.c, B.v, B.f); return { t: s, r: s ? krom(B.c, B.v, B.f) : '', how: B.f === '゛' ? 'Two small marks make the sound heavier: k becomes g, t becomes d.' : B.f === '゜' ? 'A small circle turns h into p.' : 'One sign is one whole sound.' } }
    var V = cur === 'si' ? SV : TV, v = V.filter(function (x) { return x[0] === B.v })[0], base = X().rom[B.c].slice(0, -1); return { t: B.c + B.v, r: base + v[1], how: !B.v ? 'With no sign, the letter already carries an “a”.' : !v[1] ? 'This mark takes the vowel away.' : '<span lang="' + cur + '">' + B.c + '</span> plus the sign for “' + v[1] + '”. ' + WHERE[B.v] };
  }
  function chips(key, name, arr) { return '<fieldset class="lt-chips"><legend>' + name + '</legend><div>' + arr.map(function (a) { return '<button type="button" data-b="' + key + '" data-v="' + esc(a[0]) + '" aria-pressed="' + (B[key] === a[0]) + '"' + (a[3] ? ' disabled' : '') + (a[2] ? ' lang="' + X().l + '"' : '') + (a[4] ? ' aria-label="' + esc(a[4]) + '"' : '') + '>' + esc(a[1]) + '</button>' }).join('') + '</div></fieldset>' }
  function build() {
    var o = built(), c;
    if (cur === 'ko') c = chips('c', 'First sound', CHO.split('').map(function (x) { return [x, x, 1] })) + chips('v', 'Vowel', JUNG.split('').map(function (x) { return [x, x, 1] })) + chips('f', 'Last sound', Object.keys(FR).map(function (x) { return [x, x || 'none', x ? 1 : 0] }));
    else if (X().l === 'ja') c = chips('c', 'First sound', JC.map(function (x) { return [x, x || 'none', 0] })) + chips('v', 'Vowel', JV.map(function (x) { return [x, x, 0, !kana(B.c, x, '')] })) + chips('f', 'Marks', [['', 'none', 0], ['゛', '゛', 0, 'ksth'.indexOf(B.c) < 0 || !B.c, 'Two marks'], ['゜', '゜', 0, B.c !== 'h', 'Small circle']]);
    else c = chips('c', 'Letter', X().g[1][1].map(function (p) { return [p[0], p[0], 1] })) + chips('v', 'Vowel sign', (cur === 'si' ? SV : TV).map(function (v) { return [v[0], B.c + v[0], 1, 0, v[1] || 'no vowel'] }));
    return '<div class="lt-two"><div class="lt-show"><p class="lt-big" lang="' + X().l + '" role="status">' + o.t + '<span class="sr"> ' + o.r + '</span></p><p class="lt-rom" aria-hidden="true">' + o.r + '</p><p class="lt-how">' + o.how + '</p><div class="lt-act">' + ear(o.t) + '<button type="button" class="btn b-main" data-write="' + o.t + '">Write it</button></div></div><div>' + c + '</div></div>';
  }

  /* ---------- write it ---------- */
  function write() {
    var i = X().all.map(function (p) { return p[0] }).indexOf(ch), h = hint(cur, ch), r = X().rom[ch] || (ch === built().t ? built().r : '');
    return '<div class="lt-two wr"><div class="lt-padw"><canvas id="pad" width="640" height="640" role="img" aria-label="Writing area for ' + ch + '"></canvas><p class="lt-say" role="status">' + (said || (mem ? 'Write it without the guide.' : 'Trace the grey letter with your finger or mouse.')) + '</p><div class="lt-act"><button type="button" class="btn b-soft" data-clear>Clear</button><button type="button" class="btn b-main" data-check>Check</button></div></div>' +
      '<div><div class="lt-now"><b lang="' + X().l + '">' + ch + '</b><div><p class="lt-rom">' + r + '</p>' + (h ? '<p class="lt-how">Close to <span lang="' + ls.get('tomolo.support', 'en') + '">' + h + '</span></p>' : '') + ear(ch) + '</div></div>' + (i > -1 ? seen(ch) : '') + '<label class="lt-mem"><input type="checkbox" id="mem"' + (mem ? ' checked' : '') + '> Hide the guide and write from memory</label>' +
      '<div class="lt-sheet">' + X().g.map(function (g, n) { var has = g[1].some(function (p) { return p[0] === ch }); return '<details' + (has || (i < 0 && !n) ? ' open' : '') + '><summary>' + g[0] + '<span>' + g[1].filter(function (p) { return know(p[0]) >= 2 }).length + ' of ' + g[1].length + '</span></summary><div>' + g[1].map(function (p) { return '<button type="button" lang="' + X().l + '" data-ch="' + p[0] + '" aria-pressed="' + (p[0] === ch) + '" class="' + (know(p[0]) >= 2 ? 'k' : '') + '" aria-label="' + p[0] + ', ' + p[1] + (know(p[0]) >= 2 ? ', known' : '') + '">' + p[0] + '<small>' + p[1] + '</small></button>' }).join('') + '</div></details>' }).join('') + '</div></div></div>';
  }
  function cur_() { return ch }
  function font(px) { return '700 ' + px + 'px "' + X().f + '","Noto Sans","Pretendard",sans-serif' }
  function glyph(g, n, fat, lt) { var ch = lt || cur_(); g.font = font(100); g.textBaseline = 'alphabetic'; g.textAlign = 'left'; var m = g.measureText(ch), w = m.actualBoundingBoxLeft + m.actualBoundingBoxRight, h = m.actualBoundingBoxAscent + m.actualBoundingBoxDescent, k = Math.min(.66 * n / Math.max(w, 1), .66 * n / Math.max(h, 1), n * .012); g.save(); g.translate(n / 2, n / 2); g.scale(k, k); var x = m.actualBoundingBoxLeft - w / 2, y = m.actualBoundingBoxAscent - h / 2; g.fillText(ch, x, y); if (fat) { g.lineJoin = 'round'; g.lineWidth = fat * n / k; g.strokeText(ch, x, y) } g.restore() }
  function strokes(g, n, w, I) { g.lineCap = g.lineJoin = 'round'; g.lineWidth = w * n; (I || ink).forEach(function (s) { g.beginPath(); s.forEach(function (p, i) { g[i ? 'lineTo' : 'moveTo'](p[0] * n, p[1] * n) }); if (s.length === 1) g.lineTo(s[0][0] * n + .1, s[0][1] * n); g.stroke() }) }
  function paint(reveal) { var c = document.getElementById('pad'); if (!c) return; var g = c.getContext('2d'), n = c.width; g.clearRect(0, 0, n, n); g.strokeStyle = '#E4E2EC'; g.lineWidth = 2; g.setLineDash([10, 12]); g.beginPath(); g.moveTo(n / 2, 30); g.lineTo(n / 2, n - 30); g.moveTo(30, n / 2); g.lineTo(n - 30, n / 2); g.stroke(); g.setLineDash([]); if (!mem || reveal) { g.fillStyle = '#D9D8E4'; glyph(g, n) } g.strokeStyle = X().c; strokes(g, n, .034) }
  function mask(f) { var c = document.createElement('canvas'), n = 96; c.width = c.height = n; var g = c.getContext('2d', { willReadFrequently: true }); g.fillStyle = g.strokeStyle = '#000'; f(g, n); var d = g.getImageData(0, 0, n, n).data, o = new Uint8Array(n * n); for (var i = 0; i < o.length; i++) o[i] = d[i * 4 + 3] > 110 ? 1 : 0; return o }
  function box(m) { var n = 96, a = n, b = n, c = 0, d = 0; for (var i = 0; i < m.length; i++) if (m[i]) { var x = i % n, y = (i / n) | 0; if (x < a) a = x; if (x > c) c = x; if (y < b) b = y; if (y > d) d = y } return [a / n, b / n, (c + 1) / n, (d + 1) / n] }
  /* coarse, soft picture of a shape, so a slightly wobbly line still counts */
  function soft(m) { var N = 96, k = 24, o = new Float32Array(k * k), q = new Float32Array(k * k), i, x, y; for (i = 0; i < m.length; i++) if (m[i]) o[((i / N | 0) >> 2) * k + (i % N >> 2)]++; for (var t = 0; t < 2; t++) { for (y = 0; y < k; y++) for (x = 0; x < k; x++) { var v = 0; for (var a = -1; a < 2; a++) for (var b = -1; b < 2; b++) { var Y = y + a, X_ = x + b; if (Y >= 0 && X_ >= 0 && Y < k && X_ < k) v += o[Y * k + X_] * (a && b ? 1 : a || b ? 2 : 4) } q[y * k + x] = v } var z = o; o = q; q = z } var l = 0; for (i = 0; i < o.length; i++) l += o[i] * o[i]; l = Math.sqrt(l) || 1; for (i = 0; i < o.length; i++) o[i] /= l; return o }
  function same(a, b) { var s = 0; for (var i = 0; i < a.length; i++) s += a[i] * b[i]; return s }
  /* move and size the drawing to sit where the letter sits, without stretching a flat shape into a tall one */
  function fit(I, core) { var a = box(core), b = box(mask(function (g, n) { strokes(g, n, .03, I) })), kx = (a[2] - a[0]) / Math.max(b[2] - b[0], .05), ky = (a[3] - a[1]) / Math.max(b[3] - b[1], .05); kx = Math.min(kx, ky * 1.5); ky = Math.min(ky, kx * 1.5); return I.map(function (s) { return s.map(function (p) { return [(p[0] - (b[0] + b[2]) / 2) * kx + (a[0] + a[2]) / 2, (p[1] - (b[1] + b[3]) / 2) * ky + (a[1] + a[3]) / 2] }) }) }
  function judge(lt, I0, mem) {
    var core = mask(function (g, n) { glyph(g, n, 0, lt) }), I = mem ? fit(I0, core) : I0;
    var wide = mask(function (g, n) { glyph(g, n, mem ? .16 : .1, lt) }), fat = mask(function (g, n) { strokes(g, n, mem ? .24 : .17, I) }), thin = mask(function (g, n) { strokes(g, n, .03, I) }), c = 0, C = 0, s = 0, S = 0, i;
    for (i = 0; i < core.length; i++) { if (core[i]) { C++; if (fat[i]) c++ } if (thin[i]) { S++; if (!wide[i]) s++ } }
    var r = { cover: C ? c / C : 0, stray: S ? s / S : 1 }; r.ok = r.cover > .82 && r.stray < .22;
    if (mem && r.ok) { /* from memory, the drawing must look more like this letter than like any other in the script */
      var like = function (l, co) { return same(soft(co), soft(mask(function (g, n) { strokes(g, n, .1, fit(I0, co)) }))) }, me = like(lt, core); r.twin = '';
      X().all.forEach(function (p) { if (p[0] === lt) return; var v = like(p[0], mask(function (g, n) { glyph(g, n, 0, p[0]) })); if (v > me + .004) { me = v; r.twin = p[0] } }); if (r.twin) r.ok = false }
    return r;
  }
  window.TomoloLetters = { judge: judge, mask: function (l) { return Array.from(mask(function (g, n) { glyph(g, n, 0, l) })) } };
  function check() {
    if (!ink.length) { tell('Draw the letter first.'); return }
    var r = judge(ch, ink, mem), ok = r.ok; paint(true);
    if (ok) { mark(ch, 1); tell((mem ? 'You wrote it from memory.' : 'Good shape.') + ' <button type="button" data-next>Next letter</button>'); document.querySelector('.lt-padw').classList.add('ok') }
    else if (r.twin) tell('That looks more like <span lang="' + X().l + '">' + r.twin + '</span>. Compare it with the grey letter, then try again.');
    else tell(r.cover <= .82 && r.stray < .22 ? 'Part of the letter is missing. Add it, then check again.' : r.cover > .82 ? 'All the parts are there, but some lines went outside. Clear and try once more.' : 'Not yet. Follow the grey shape, then check again.');
  }
  function tell(h) { said = ''; var p = root.querySelector('.lt-say'); if (p) p.innerHTML = h }
  function bind() { var c = document.getElementById('pad'); if (!c) return; var on = null; function at(e) { var b = c.getBoundingClientRect(); return [(e.clientX - b.left) / b.width, (e.clientY - b.top) / b.height] }
    c.onpointerdown = function (e) { if (on) return; e.preventDefault(); try { c.setPointerCapture(e.pointerId) } catch (x) {} on = [at(e)]; ink.push(on); paint() }; c.onpointermove = function (e) { if (!on) return; (e.getCoalescedEvents ? e.getCoalescedEvents() : [e]).forEach(function (v) { on.push(at(v)) }); paint() }; c.onpointerup = c.onpointercancel = function () { on = null };
    document.getElementById('mem').onchange = function () { mem = this.checked; ink = []; tell(mem ? 'Write it without the guide.' : 'Trace the grey letter with your finger or mouse.'); paint() };
    paint(); try { document.fonts.load(font(40), ch).then(function () { paint() }, function () {}) } catch (e) {} }

  /* ---------- check yourself ---------- */
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t } return a }
  function ask(p, rev) { var pool = X().all, near = X().g.filter(function (g) { return g[1].some(function (z) { return z[0] === p[0] }) })[0][1], o = [p]; shuffle(near).concat(shuffle(pool)).forEach(function (z) { if (o.length < 4 && !o.some(function (y) { return y[1] === z[1] })) o.push(z) }); return { p: p, rev: rev, o: shuffle(o), got: null } }
  function begin() { var a = X().all, weak = a.filter(function (p) { return know(p[0]) < 2 }), set = shuffle(weak.slice(0, 10)).slice(0, 8); if (set.length < 8) set = set.concat(shuffle(a.filter(function (p) { return set.indexOf(p) < 0 })).slice(0, 8 - set.length)); Q = { q: set.map(function (p, i) { return ask(p, i % 2) }), i: 0, ok: 0, n: 8, miss: [] } }
  function quiz() {
    if (!Q) return '<div class="lt-quiz"><h2>Eight quick questions</h2><p>New letters come first. A letter counts as known after you get it right twice.</p><p class="lt-count">You know <b>' + nKnown() + ' of ' + X().all.length + '</b></p><button type="button" class="btn b-main" data-start>Start</button></div>';
    if (Q.i >= Q.q.length) return '<div class="lt-quiz"><h2 tabindex="-1">' + Q.ok + ' of ' + Q.n + ' right first time</h2>' + (Q.miss.length ? '<p>Write these once each and they’ll stick better.</p><div class="lt-miss">' + Q.miss.map(function (p) { return '<button type="button" lang="' + X().l + '" data-write="' + p[0] + '" aria-label="Write ' + p[0] + ', ' + p[1] + '">' + p[0] + '<small>' + p[1] + '</small></button>' }).join('') + '</div>' : '<p>Nothing to fix. Try reading real words next.</p>') + '<p class="lt-count">You know <b>' + nKnown() + ' of ' + X().all.length + '</b></p><div class="lt-act"><button type="button" class="btn b-soft" data-start>Eight more</button><a class="btn b-main" href="' + X().first + '">Open a lesson</a></div></div>';
    var x = Q.q[Q.i], d = x.got != null, lg = ' lang="' + X().l + '"';
    return '<div class="lt-quiz"><p class="lt-n">' + Math.min(Q.i + 1, Q.q.length) + ' of ' + Q.q.length + '</p>' + (x.rev ? '<h2 tabindex="-1">Which letter says “' + x.p[1] + '”?</h2>' : '<h2 tabindex="-1">What sound is this?</h2><p class="lt-big"' + lg + '>' + x.p[0] + '</p>') + '<div class="lt-opts' + (x.rev ? ' g' : '') + '">' + x.o.map(function (p, i) { return '<button type="button"' + (x.rev ? lg : '') + ' data-o="' + i + '" class="' + (d ? (p === x.p ? 'ok' : x.got === i ? 'no' : '') : '') + '"' + (d ? ' disabled' : '') + '>' + (x.rev ? p[0] : p[1]) + '</button>' }).join('') + '</div><div class="lt-fb" role="status">' + (d ? (x.o[x.got] === x.p ? 'Right.' : '<span' + lg + '>' + x.p[0] + '</span> is “' + x.p[1] + '”. It comes back at the end.') : '') + '</div>' + (d ? '<div class="lt-act">' + ear(x.p[0]) + '<button type="button" class="btn b-main" data-on>Next</button></div>' : '') + '</div>';
  }

  function draw(f) {
    var sup = ls.get('tomolo.support', 'en');
    root.style.setProperty('--acc', X().c); root.style.setProperty('--lf', '"' + X().f + '"');
    root.innerHTML = '<div class="lt-top"><h1>Letters</h1><div class="lt-tabs" role="group" aria-label="Script">' + Object.keys(L).map(function (k) { return '<button type="button" data-k="' + k + '" aria-pressed="' + (k === cur) + '"><span lang="' + L[k].l + '" aria-hidden="true">' + L[k].a + '</span>' + L[k].n + '</button>' }).join('') + '</div></div>' +
      '<div class="lt-modes" role="group" aria-label="Practice">' + [['build', 'Build a sound'], ['write', 'Write'], ['quiz', 'Check yourself']].map(function (m) { return '<button type="button" data-m="' + m[0] + '" aria-pressed="' + (m[0] === mode) + '">' + m[1] + '</button>' }).join('') + '</div>' + (mode === 'build' ? build() : mode === 'write' ? write() : quiz()) +
      (cur === 'ko' || X().l === 'ja' ? '<div class="lp-sup lt-sup" role="group" aria-label="Compare sounds and show meanings in">' + [['en', 'English'], ['si', 'සිංහල'], ['ta', 'தமிழ்']].map(function (l) { return '<button type="button" lang="' + l[0] + '" data-sup="' + l[0] + '" aria-pressed="' + (l[0] === sup) + '">' + l[1] + '</button>' }).join('') + '</div>' : '');
    if (mode === 'write') bind(); if (f) { var e = root.querySelector(f); e && e.focus({ preventScroll: true }) }
  }
  function sel(b, a) { return '[data-' + a + '="' + (window.CSS && CSS.escape ? CSS.escape(b.getAttribute('data-' + a)) : b.getAttribute('data-' + a)) + '"]' }
  root.addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b) return; var d = b.dataset;
    if (d.k) { cur = d.k; setup(); try { history.replaceState(null, '', '#' + cur) } catch (x) {} draw(sel(b, 'k')) }
    else if (d.m) { mode = d.m; if (mode === 'quiz' && Q && Q.i >= Q.q.length) Q = null; ink = []; draw(sel(b, 'm')) }
    else if (d.b) { B[d.b] = d.v; if (X().l === 'ja') { if (!kana(B.c, B.v, '')) B.v = 'a'; if (!kana(B.c, B.v, B.f)) B.f = '' } var y = root.querySelector('.lt-two').getBoundingClientRect().top; draw('[data-b="' + d.b + '"]' + sel(b, 'v')); if (y) hear(built().t) }
    else if (d.hear) hear(d.hear);
    else if (d.write || d.ch) { ch = d.write || d.ch; mode = 'write'; ink = []; draw(d.ch ? sel(b, 'ch') : '[data-check]'); var pd = document.getElementById('pad'); if (pd && pd.getBoundingClientRect().top < 0) pd.scrollIntoView({ block: 'center' }) }
    else if ('clear' in d) { ink = []; root.querySelector('.lt-padw').classList.remove('ok'); tell(mem ? 'Write it without the guide.' : 'Trace the grey letter with your finger or mouse.'); paint() }
    else if ('check' in d) check();
    else if ('next' in d) { var a = X().all.map(function (p) { return p[0] }), i = a.indexOf(ch); ch = a[(i + 1) % a.length]; ink = []; draw('[data-check]') }
    else if ('start' in d) { begin(); draw('.lt-quiz h2') }
    else if (d.o) { var x = Q.q[Q.i]; x.got = +d.o; var ok = x.o[x.got] === x.p; mark(x.p[0], ok ? 1 : -1); if (ok) { if (Q.i < Q.n) Q.ok++ } else { if (Q.miss.indexOf(x.p) < 0) Q.miss.push(x.p); if (Q.q.filter(function (z) { return z.p === x.p }).length < 3) Q.q.push(ask(x.p, x.rev ? 0 : 1)) } draw('[data-on]'); hear(x.p[0]) }
    else if ('on' in d) { Q.i++; if (Q.i >= Q.q.length) window.tomoloTrack && tomoloTrack('letters_quiz', { lang: cur, right: Q.ok }); draw('.lt-quiz h2') }
    else if (d.sup) { ls.set('tomolo.support', d.sup); draw(sel(b, 'sup')) }
  });
  function fromHash() { var h = location.hash.slice(1); if (L[h] && h !== cur) { cur = h; setup(); draw() } }
  addEventListener('hashchange', fromHash); if (L[location.hash.slice(1)]) cur = location.hash.slice(1);
  try { speechSynthesis.addEventListener('voiceschanged', function () { if (mode === 'build') draw() }) } catch (e) {}
  setup(); draw();
})();
