/* Tomolo lesson player: learn, choose, match, listen, build, say. Wrong answers come back at the end. */
(function () {
  'use strict';
  function main() {
  var root = document.getElementById('player'); if (!root) return;
  var code = document.body.dataset.lang, DATA = (window.TOMOLO_LESSONS || {})[code]; if (!DATA) return;
  var units = DATA.units, store = {
    get: function (k, d) { try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v } catch (e) { return d } },
    set: function (k, v) { try { localStorage.setItem(k, JSON.stringify(v)) } catch (e) {} }
  };
  var prog = store.get('tomolo.lessons', {}); prog[code] = prog[code] || { done: [], best: {} };
  function firstOpen() { for (var i = 0; i < units.length; i++) if (prog[code].done.indexOf(i + 1) < 0) return i + 1; return 1 }
  var u = parseInt((location.hash || '').replace('#', ''), 10); if (!(u >= 1 && u <= units.length)) u = firstOpen();
  var unit = units[u - 1], still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (s, el) { return (el || root).querySelector(s) };
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c] }) }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t } return a }

  /* speech: only offered when this device has a voice for the language */
  var voice = null, TV = window.TomoloVoice, REC = !!(TV && TV.has(code)), rate = 1;
  function heard(t) { return !!voice || !!(TV && TV.has(code, t)) }
  function pickVoice() { if (!window.speechSynthesis) return; var vs = speechSynthesis.getVoices(), base = DATA.voice.split('-')[0];
    voice = vs.filter(function (v) { return v.lang === DATA.voice })[0] || vs.filter(function (v) { return (v.lang || '').indexOf(base) === 0 })[0] || null;
    root.classList.toggle('novoice', !voice && !REC) }
  if (window.speechSynthesis) { pickVoice(); speechSynthesis.onvoiceschanged = pickVoice } else root.classList.toggle('novoice', !REC);
  if (REC) unit.words[0] && TV.warm(code, unit.words[0][0]);
  function say(t, slow) { if (TV && TV.play(code, t, { rate: slow ? .65 : 1 })) return; if (!voice || (REC && !W.some(function (w) { return w[0] === t }))) return; try { speechSynthesis.cancel(); var m = new SpeechSynthesisUtterance(t); m.voice = voice; m.lang = voice.lang; m.rate = slow ? .55 : .85; speechSynthesis.speak(m) } catch (e) {} }

  /* meanings in the learner's own language, where the unit has them */
  var W = unit.words, steps = [], SUP = { en: 2, si: 3, ta: 4 }, SL = [['en', 'English'], ['si', 'සිංහල'], ['ta', 'தமிழ்']].filter(function (l) { return l[0] !== code && W.every(function (w) { return w[SUP[l[0]]] }) }), hasSup = SL.length > 1, sup = store.get('tomolo.support', 'en'); if (!SL.some(function (l) { return l[0] === sup })) sup = 'en';
  function mean(w) { return w[SUP[sup]] || w[2] }
  if (unit.tip || unit.can) steps.push({ k: 'tip' });
  for (var i = 0; i < W.length; i += 2) {
    steps.push({ k: 'learn', w: W[i] }); if (W[i + 1]) steps.push({ k: 'learn', w: W[i + 1] });
    steps.push({ k: 'pick', w: W[i] }); if (W[i + 1]) steps.push({ k: 'pickrev', w: W[i + 1] });
  }
  /* four pairs to match; two words with one meaning never share a board */
  var MW = shuffle(W).filter(function (w, i, a) { return a.findIndex(function (x) { return x[2] === w[2] || mean(x) === mean(w) }) === i }).slice(0, 4);
  if (MW.length === 4) steps.push({ k: 'match', m: MW });
  shuffle(W).slice(0, 2).forEach(function (w) { steps.push({ k: 'listen', w: w }) });
  unit.sentences.forEach(function (s) { steps.push({ k: 'build', s: s, x: extra(s) }) });
  /* saying it: only where the browser can listen, and it can always be skipped */
  var SR = window.SpeechRecognition || window.webkitSpeechRecognition, rec = null, LS = unit.sentences[unit.sentences.length - 1];
  if (SR && LS && !LS[0].every(function (t) { return t.length === 1 }) && store.get('tomolo.nomic', '') !== new Date().toDateString()) steps.push({ k: 'speak', s: LS });
  function bare(t) { return String(t).toLowerCase().normalize('NFC').replace(/[\s.,?!¿¡。、？！'’"“”·-]/g, '') }
  /* one or two words that don't belong, from this lesson or the ones beside it */
  function extra(s) { var full = bare(s[0].join('')), out = [], pool = []; if (s[0].every(function (t) { return t.length === 1 })) return out; [u - 1, u - 2, u].forEach(function (i) { if (units[i]) units[i].sentences.forEach(function (x) { if (x !== s) pool = pool.concat(shuffle(x[0])) }) }); pool.forEach(function (t) { if (out.length < (s[0].length > 3 ? 1 : 2) && full.indexOf(bare(t)) < 0 && out.indexOf(t) < 0) out.push(t) }); return out }
  function near(a, b) { a = bare(a); b = bare(b); if (!a || !b) return 0; var d = [], i, k; for (i = 0; i <= a.length; i++) d[i] = [i]; for (k = 0; k <= b.length; k++) d[0][k] = k; for (i = 1; i <= a.length; i++) for (k = 1; k <= b.length; k++) d[i][k] = Math.min(d[i - 1][k] + 1, d[i][k - 1] + 1, d[i - 1][k - 1] + (a[i - 1] === b[k - 1] ? 0 : 1)); return 1 - d[a.length][b.length] / Math.max(a.length, b.length) }
  var total = steps.length, pos = 0, right = 0, tries = 0, missed = [];

  root.innerHTML = '<div class="lp-top"><a class="lp-x" href="' + code + '.html#path" aria-label="Leave the lesson">✕</a><div class="lp-bar" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-label="Lesson progress"><i></i></div><span class="lp-u">' + u + ' of ' + units.length + '</span></div>' + (hasSup ? '<div class="lp-sup" role="group" aria-label="Show meanings in">' + SL.map(function (l) { return '<button data-sup="' + l[0] + '" lang="' + l[0] + '">' + l[1] + '</button>' }).join('') + '</div>' : '') +
    '<div class="lp-stage" aria-live="polite"></div><div class="lp-foot"><div class="lp-fb" role="status"></div><button class="btn b-main lp-go" disabled>Check</button></div>';
  var stage = $('.lp-stage'), go = $('.lp-go'), fb = $('.lp-fb'), foot = $('.lp-foot'), bar = $('.lp-bar i');
  var state = null;

  function setBar() { var p = Math.round(pos / total * 100); bar.style.width = p + '%'; $('.lp-bar').setAttribute('aria-valuenow', p) }
  function optionsFor(w, field) { var get = function (x) { return field === 2 ? mean(x) : x[field] }, others = shuffle(W.filter(function (x) { return x !== w })).slice(0, 3); return shuffle([w].concat(others)).map(get) }
  function choices(list, answer, cls) {
    return '<div class="lp-opts ' + (cls || '') + '">' + list.map(function (t, n) { return '<button class="lp-opt" data-v="' + esc(t) + '"><kbd>' + (n + 1) + '</kbd><span>' + esc(t) + '</span></button>' }).join('') + '</div>' }
  function speakBtn(t, big) { return !heard(t) ? '' : '<button class="lp-say' + (big ? ' big' : '') + '" data-say="' + esc(t) + '" aria-label="Play the sound">' + '<svg viewBox="0 0 24 24" width="' + (big ? 30 : 20) + '" height="' + (big ? 30 : 20) + '" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9z"/><path d="M16.5 8.5a5 5 0 0 1 0 7"/></svg></button>' }

  function slowBtn(t) { return !heard(t) ? '' : '<button class="lp-say lp-slow" data-say="' + esc(t) + '" data-slow aria-label="Play it slowly">Slow</button>' }
  function render() {
    if (rec) { rec.onend = null; try { rec.abort() } catch (x) {} rec = null }
    setBar(); go.classList.toggle('lp-later', !!steps[pos] && steps[pos].k === 'speak'); fb.className = 'lp-fb'; fb.textContent = ''; foot.classList.remove('good', 'bad');
    if (pos >= steps.length) return finish();
    var s = steps[pos]; state = { s: s, val: null, done: false };
    if (s.k === 'listen' && !heard(s.w[0])) s.k = 'pickrev';
    var h = '';
    if (s.k === 'tip') {
      h = '<div class="lp-tip"><img class="lp-world" src="img/worlds/' + code + '-s.webp" width="640" height="360" alt=""><p class="lp-k">' + esc(unit.can ? 'After this lesson' : 'Before you start') + '</p>' + (unit.can ? '<p class="lp-can">' + esc(unit.can) + '</p>' : '') + '<p>' + esc(unit.tip) + '</p></div>'; go.textContent = 'Got it'; go.disabled = false; state.val = true;
    } else if (s.k === 'learn') {
      h = '<p class="lp-k">New word</p><div class="lp-card"><img class="lp-peek" src="img/tomolo/' + (pos % 2 ? 'lo_cup' : 'tomo_wave') + '.webp" alt=""><div class="lp-n" lang="' + code + '">' + esc(s.w[0]) + '</div><div class="lp-r">' + esc(s.w[1]) + '</div><div class="lp-e">' + esc(mean(s.w)) + '</div>' + '<div class="lp-two">' + speakBtn(s.w[0], true) + slowBtn(s.w[0]) + '</div></div>';
      go.textContent = 'Got it'; go.disabled = false; state.val = true; say(s.w[0]);
    } else if (s.k === 'pick') {
      h = '<p class="lp-k">What does this mean?</p><div class="lp-q"><span lang="' + code + '">' + esc(s.w[0]) + '</span>' + speakBtn(s.w[0]) + '</div>' + choices(optionsFor(s.w, 2));
      state.ans = mean(s.w); go.textContent = 'Check'; go.disabled = true;
    } else if (s.k === 'pickrev') {
      h = '<p class="lp-k">Choose the word for</p><div class="lp-q en">“' + esc(mean(s.w)) + '”</div>' + choices(optionsFor(s.w, 0), null, 'native');
      state.ans = s.w[0]; go.textContent = 'Check'; go.disabled = true;
    } else if (s.k === 'listen') {
      h = '<p class="lp-k" lang="' + code + '">' + ({ ko: '잘 듣고 고르세요', ja: 'よく聞いてえらんでください', es: 'Escucha y elige', fr: 'Écoutez et choisissez', si: 'හොඳට අහලා තෝරන්න', ta: 'கேட்டுத் தேர்ந்தெடுங்கள்' }[code] || 'Listen and choose') + '</p><div class="lp-q lp-two">' + speakBtn(s.w[0], true) + slowBtn(s.w[0]) + '</div>' + choices(optionsFor(s.w, 0), null, 'native');
      state.ans = s.w[0]; go.textContent = 'Check'; go.disabled = true; setTimeout(function () { say(s.w[0]) }, 250);
    } else if (s.k === 'build') {
      var toks = s.s[0]; state.ans = toks.join(' ');
      h = '<p class="lp-k">' + (toks.every(function (t) { return t.length === 1 }) ? 'Build the word' : 'Build the sentence') + '</p><div class="lp-q en">“' + esc(s.s[1]) + '”</div><div class="lp-line" aria-label="Your sentence"></div><div class="lp-bank">' +
        shuffle(toks.concat(s.x || []).map(function (t, n) { return { t: t, n: n } })).map(function (o) { return '<button class="lp-tok" data-n="' + o.n + '" lang="' + code + '">' + esc(o.t) + '</button>' }).join('') + '</div>';
      go.textContent = 'Check'; go.disabled = true; state.picked = [];
    } else if (s.k === 'match') {
      state.left = s.m.length; state.errs = 0; state.on = null;
      var left = shuffle([0, 1, 2, 3]), turn = 1 + Math.floor(Math.random() * 3), rows = left.map(function (x, n) { return left[(n + turn) % 4] }); /* a pair never sits side by side */
      var col = function (side) { return '<div class="lp-mc">' + (side ? rows : left).map(function (n) { return '<button class="lp-m' + (side ? '' : ' native') + '" data-s="' + side + '" data-i="' + n + '" aria-pressed="false"' + (side ? '' : ' lang="' + code + '"') + '>' + esc(side ? mean(s.m[n]) : s.m[n][0]) + '</button>' }).join('') + '</div>' };
      h = '<p class="lp-k">Match the pairs</p><div class="lp-ms">' + col(0) + col(1) + '</div>'; go.textContent = 'Check'; go.disabled = true;
    } else if (s.k === 'speak') {
      var line = s.s[0].join(' ');
      h = '<p class="lp-k">Say it out loud</p><div class="lp-card lp-sp"><div class="lp-n" lang="' + code + '">' + esc(line) + '</div><div class="lp-e">' + esc(s.s[1]) + '</div><div class="lp-two">' + speakBtn(line, true) + slowBtn(line) + '</div></div><button type="button" class="lp-mic" data-mic><svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3a3 3 0 0 0-3 3v6a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3zM5 11a7 7 0 0 0 14 0M12 18v3"/></svg><span>Start speaking</span></button><p class="lp-hr" role="status"></p>';
      go.textContent = 'Skip'; go.disabled = false; state.val = true; setTimeout(function () { say(line) }, 250);
    }
    stage.innerHTML = '<div class="lp-step">' + h + '</div>';
    var f = stage.querySelector('.lp-opt, .lp-tok, .lp-m, .lp-mic'); if (f && !matchMedia('(hover:none)').matches) f.focus(); else go.focus({ preventScroll: true });
  }

  stage.addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b || !state || state.done) { if (b && b.dataset.say) say(b.dataset.say, 'slow' in b.dataset); return }
    if (b.dataset.say) { say(b.dataset.say, 'slow' in b.dataset); return }
    if ('mic' in b.dataset) return listen(b);
    if (b.classList.contains('lp-m')) return pair(b);
    if (b.classList.contains('lp-opt')) {
      stage.querySelectorAll('.lp-opt').forEach(function (x) { x.setAttribute('aria-pressed', x === b) }); state.val = b.dataset.v; go.disabled = false;
      if (state.s.k !== 'pick') say(b.dataset.v); try { navigator.vibrate && navigator.vibrate(6) } catch (x) {}
    } else if (b.classList.contains('lp-tok')) {
      var line = $('.lp-line'), bank = $('.lp-bank');
      if (b.parentNode === bank) { line.appendChild(b); say(b.textContent) } else bank.appendChild(b);
      var got = [].map.call(line.children, function (x) { return x.textContent }); state.val = got.join(' '); go.disabled = !got.length;
    }
  });

  function pair(b) {
    var s = state.s, side = b.dataset.s, a = state.on; if (side === '0') say(s.m[+b.dataset.i][0]);
    if (!a || a.dataset.s === side) { if (a) a.setAttribute('aria-pressed', 'false'); state.on = a === b ? null : b; b.setAttribute('aria-pressed', a === b ? 'false' : 'true'); return }
    a.setAttribute('aria-pressed', 'false'); state.on = null;
    if (a.dataset.i === b.dataset.i) { [a, b].forEach(function (x) { x.classList.add('ok'); x.disabled = true }); try { navigator.vibrate && navigator.vibrate(6) } catch (x) {}
      if (!--state.left) { tries++; right++; state.done = true; foot.classList.add('good'); fb.innerHTML = '<b>All matched!</b>'; go.classList.remove('lp-later'); go.textContent = 'Continue'; go.disabled = false; go.focus({ preventScroll: true }); window.tomoloReward && window.tomoloReward(go, 'word'); document.dispatchEvent(new Event('tomolo:correct')) } else { var f = stage.querySelector('.lp-m:not(:disabled)'); if (f && b === document.activeElement || document.activeElement === document.body) f.focus({ preventScroll: true }) } }
    else { state.errs++; var w = s.m[+(side === '0' ? b : a).dataset.i]; if (!missed.some(function (m) { return m.w && m.w[0] === w[0] })) missed.push({ k: 'match', w: w }); [a, b].forEach(function (x) { x.classList.add('no'); setTimeout(function () { x.classList.remove('no') }, 450) }) }
  }
  function listen(b) {
    var s = state.s, me = state, out = stage.querySelector('.lp-hr'), lab = b.querySelector('span'), got = ''; if (rec) { rec.stop(); return }
    window.TomoloVoice && TomoloVoice.stop && TomoloVoice.stop();
    try { rec = new SR() } catch (x) { return } rec.lang = DATA.voice; rec.maxAlternatives = 4; b.classList.add('on'); lab.textContent = 'Listening…'; out.textContent = '';
    rec.onresult = function (e) { var L = [].slice.call(e.results[0]).map(function (x) { return x.transcript }); L.sort(function (x, y) { return near(y, s.s[0].join('')) - near(x, s.s[0].join('')) }); got = L[0] || '' };
    rec.onerror = function (e) { if (/not-allowed|service|capture|language/.test(e.error)) { me.nomic = 1; store.set('tomolo.nomic', new Date().toDateString()) } };
    rec.onend = function () { rec = null; if (state !== me) return; b.classList.remove('on'); lab.textContent = 'Try again';
      if (me.nomic) { b.hidden = true; out.textContent = 'The microphone is off for this page. Say it anyway, then go on.'; go.classList.remove('lp-later'); go.textContent = 'Continue'; return }
      if (!got) { out.textContent = 'I didn’t hear anything. Try once more, or go on.'; return }
      var ok = near(got, s.s[0].join('')) >= (/\d/.test(got) ? .45 : .6); /* the browser writes numbers as digits */ out.innerHTML = '<span>I heard</span> <b lang="' + code + '">' + esc(got) + '</b>'; go.classList.remove('lp-later'); go.textContent = 'Continue';
      if (ok && !me.said) { me.said = 1; tries++; right++; foot.classList.add('good'); fb.innerHTML = '<b>That was clear.</b>'; window.tomoloReward && window.tomoloReward(go, 'sentence'); document.dispatchEvent(new Event('tomolo:correct')) } else if (!ok && !me.said) fb.innerHTML = '<b>Close. Listen again and try once more, or go on.</b>' };
    try { rec.start() } catch (x) { rec = null; b.classList.remove('on') }
  }

  /* say what the learner's own answer meant, so the mistake teaches something */
  function why(s) { var t = ''; if (s.k === 'build') t = unit.tip || ''; else { var by = W.filter(function (w) { return s.k === 'pick' ? mean(w) === state.val : w[0] === state.val })[0]; if (by) t = s.k === 'pick' ? '“' + state.val + '” is ' + by[0] + '.' : by[0] + ' means “' + mean(by) + '”.' } return t ? '<small class="lp-why">' + esc(t) + '</small>' : '' }
  function check() {
    var s = state.s; if (s.k === 'learn' || s.k === 'tip' || s.k === 'speak') { pos++; return render() }
    tries++; state.done = true; var ok = state.val === state.ans;
    stage.querySelectorAll('.lp-opt').forEach(function (x) { if (x.dataset.v === state.ans) x.classList.add('good'); else if (x.getAttribute('aria-pressed') === 'true') x.classList.add('bad'); x.disabled = true });
    stage.querySelectorAll('.lp-tok').forEach(function (x) { x.disabled = true });
    foot.classList.add(ok ? 'good' : 'bad');
    var line = s.k === 'build' ? s.s[0].join(' ') : (s.k === 'pick' ? mean(s.w) : s.w[0] + ' · ' + s.w[1]);
    fb.innerHTML = ok ? '<b>' + esc(shuffle(['Nice!', 'That’s it!', 'Lovely.', 'Spot on.'])[0]) + '</b><span>' + esc(line) + '</span>' : '<b>Almost. Correct answer:</b><span>' + esc(line) + '</span>' + why(s);
    if (ok) { right++; window.tomoloReward && window.tomoloReward(go, s.k === 'build' ? 'sentence' : 'word'); document.dispatchEvent(new Event('tomolo:correct')) }
    else { if (missed.indexOf(s) < 0) missed.push(s); s.again = (s.again || 0) + 1; if (s.again <= 2) { steps.push(s); total = steps.length } try { navigator.vibrate && navigator.vibrate([20, 30, 20]) } catch (x) {} }
    if (s.k !== 'pick') say(s.k === 'build' ? s.s[0].join(' ') : s.w[0]);
    go.classList.remove('lp-later'); go.textContent = 'Continue'; go.disabled = false;
  }
  go.addEventListener('click', function () { if (state && state.done) { pos++; render() } else check() });
  document.addEventListener('keydown', function (e) {
    if (e.target.tagName === 'INPUT') return;
    if (e.key === 'Enter' && !go.disabled && document.activeElement !== go) { e.preventDefault(); go.click() }
    var n = parseInt(e.key, 10); if (n >= 1 && n <= 4) { var o = stage.querySelectorAll('.lp-opt')[n - 1]; if (o) o.click() }
  });

  function paintSup() { root.querySelectorAll('[data-sup]').forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.sup === sup) }) } paintSup();
  root.addEventListener('click', function (e) { var b = e.target.closest('[data-sup]'); if (!b || b.dataset.sup === sup) return; sup = b.dataset.sup; store.set('tomolo.support', sup); paintSup(); if (state && !state.done) render() });
  function finish() {
    var acc = tries ? Math.round(right / tries * 100) : 100, d = prog[code];
    if (d.done.indexOf(u) < 0) d.done.push(u); d.best[u] = Math.max(d.best[u] || 0, acc); store.set('tomolo.lessons', prog);
    if (window.TomoloReview) W.forEach(function (w) { TomoloReview.meet(code, w, missed.some(function (m) { return m.w && m.w[0] === w[0] })) });
    var vis = store.get('tomolo.visit', { n: 0, words: [] }); vis.words = vis.words || [];
    W.forEach(function (w) { if (vis.words.indexOf(w[0]) < 0) vis.words.push(w[0]) }); store.set('tomolo.visit', vis);
    var xp = 10 + right; store.set('tomolo.xp', store.get('tomolo.xp', 0) + xp);
    window.TomoloDay && TomoloDay.did('lesson-' + code, u);
    document.dispatchEvent(new CustomEvent('tomolo:lesson', { detail: { lang: code, unit: u, acc: acc, xp: xp } }));
    var next = u < units.length ? u + 1 : null;
    foot.style.display = 'none'; bar.style.width = '100%';
    stage.innerHTML = '<div class="lp-end"><div class="lp-wend"><img class="lp-world" src="img/worlds/' + code + '.webp" width="1280" height="720" alt=""><span class="lp-stamp" aria-hidden="true">' + u + '</span></div><h1>Lesson ' + u + ' done!</h1><p lang="' + code + '" class="lp-t">' + esc(unit.t) + '</p>' + (unit.can ? '<p class="lp-can">' + esc(unit.can) + '</p>' : '') +
      '<div class="lp-stats"><div><b>' + acc + '%</b><span>correct</span></div><div><b>' + W.length + '</b><span>new words</span></div><div><b>+' + xp + '</b><span>XP</span></div></div>' +
      (missed.length ? '<p class="lp-miss">Coming back in your review: ' + missed.map(function (m) { return '<span lang="' + code + '">' + esc(m.w ? m.w[0] : m.s[0].join(' ')) + '</span>' }).join(' ') + '</p>' : '') +
      '<div class="lp-actions">' + (REC ? '<a class="btn b-main" href="practice.html#' + code + '-listen-' + u + '"><span>Now listen:</span> <span lang="' + code + '">' + ({ ko: '듣기', ja: '聞き取り', es: 'Escuchar', fr: 'Écouter', si: 'සවන් දීම', ta: 'கேட்டல்' }[code] || 'Listening') + ' ' + u + '</span></a>' : '') + (next ? '<a class="btn ' + (REC ? 'b-soft' : 'b-main') + '" href="lesson-' + code + '.html#' + next + '" data-next>Next: ' + esc(units[next - 1].en) + ' →</a>' : '<a class="btn ' + (REC ? 'b-soft' : 'b-main') + '" href="mock.html#lv-' + code + '">Take the level check</a>') + '<a class="lp-plans" href="my.html">See today’s steps</a></div></div>';
    var n = stage.querySelector('[data-next]'); if (n) n.addEventListener('click', function () { setTimeout(function () { location.reload() }, 30) });
    if (!still) for (var k = 0; k < 3; k++) setTimeout(function () { window.tomoloReward && window.tomoloReward(stage.querySelector('h1')) }, 200 + k * 260);
    try { navigator.vibrate && navigator.vibrate([20, 60, 20, 60, 40]) } catch (x) {}
  }
  window.addEventListener('hashchange', function () { location.reload() });
  var C = window.TomoloCredits, uid = code + '-' + u;
  if (C && !C.canOpen(uid, u)) {
    foot.style.display = 'none';
    stage.innerHTML = '<div class="lp-end"><img src="img/tomolo/lo_cup.webp" alt=""><h1>Today’s credits are used.</h1><p>A new lesson takes ' + C.COST + ' credits and you have ' + C.left() + '. Five more arrive tomorrow. Lessons you have opened stay open.</p><div class="lp-actions">' +
      (!C.trial() ? '<button type="button" class="btn b-main" data-trial="reload">Start a free week, no card</button>' : '') +
      (C.gamesLeft() ? '<a class="btn ' + (C.trial() ? 'b-main' : 'b-soft') + '" href="arcade.html">Play a game for a credit (' + C.gamesLeft() + ' left today)</a>' : '') +
      '<a class="btn b-soft" href="' + code + '.html#path">Review a finished lesson</a><a class="lp-plans" href="pricing.html">See plans</a></div></div>';
  } else { if (C) C.open(uid, u); render() }
}
  var el = document.getElementById('player'), code = document.body.dataset.lang; if (!el || !window.TOMOLO_LESSONS || !TOMOLO_LESSONS[code]) return;
  var started = false, go = function () { if (!started) { started = true; main() } }, t = setTimeout(go, 2500);
  fetch('https://pramssssgewngrjxwanr.supabase.co/rest/v1/tomolo_lessons?select=unit,title,en,tip,theme,can,words,sentences&published=eq.true&updated_by=not.is.null&order=unit&lang=eq.' + code, { headers: { apikey: 'sb_publishable_rF2ih1rjhA9DNtj6ANcJOw_EFXHUh0U' } })
    .then(function (r) { if (!r.ok) throw 0; return r.json() }).then(function (rows) {
      /* units your team saved in Studio replace the built-in ones */
      if (!started) rows.forEach(function (r) { var U = TOMOLO_LESSONS[code].units; if (r.words.length >= 4 && r.unit <= U.length + 1) U[r.unit - 1] = { t: r.title, en: r.en, tip: r.tip, theme: r.theme, can: r.can, words: r.words, sentences: r.sentences } });
      clearTimeout(t); go() })
    .catch(function () { clearTimeout(t); go() });
})();
