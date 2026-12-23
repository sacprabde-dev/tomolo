/* Tomolo lesson player: learn, choose, listen, build. Wrong answers come back at the end. */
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
  var voice = null;
  function pickVoice() { if (!window.speechSynthesis) return; var vs = speechSynthesis.getVoices(), base = DATA.voice.split('-')[0];
    voice = vs.filter(function (v) { return v.lang === DATA.voice })[0] || vs.filter(function (v) { return (v.lang || '').indexOf(base) === 0 })[0] || null;
    root.classList.toggle('novoice', !voice) }
  if (window.speechSynthesis) { pickVoice(); speechSynthesis.onvoiceschanged = pickVoice } else root.classList.add('novoice');
  function say(t) { if (!voice) return; try { speechSynthesis.cancel(); var m = new SpeechSynthesisUtterance(t); m.voice = voice; m.lang = voice.lang; m.rate = .85; speechSynthesis.speak(m) } catch (e) {} }

  /* meanings in the learner's own language, where the unit has them */
  var W = unit.words, steps = [], SUP = { en: 2, si: 3, ta: 4 }, SL = [['en', 'English'], ['si', 'සිංහල'], ['ta', 'தமிழ்']].filter(function (l) { return l[0] !== code && W.every(function (w) { return w[SUP[l[0]]] }) }), hasSup = SL.length > 1, sup = store.get('tomolo.support', 'en'); if (!SL.some(function (l) { return l[0] === sup })) sup = 'en';
  function mean(w) { return w[SUP[sup]] || w[2] }
  if (unit.tip || unit.can) steps.push({ k: 'tip' });
  for (var i = 0; i < W.length; i += 2) {
    steps.push({ k: 'learn', w: W[i] }); if (W[i + 1]) steps.push({ k: 'learn', w: W[i + 1] });
    steps.push({ k: 'pick', w: W[i] }); if (W[i + 1]) steps.push({ k: 'pickrev', w: W[i + 1] });
  }
  shuffle(W).slice(0, 3).forEach(function (w) { steps.push({ k: 'listen', w: w }) });
  unit.sentences.forEach(function (s) { steps.push({ k: 'build', s: s }) });
  var total = steps.length, pos = 0, right = 0, tries = 0, missed = [];

  root.innerHTML = '<div class="lp-top"><a class="lp-x" href="' + code + '.html#path" aria-label="Leave the lesson">✕</a><div class="lp-bar" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-label="Lesson progress"><i></i></div><span class="lp-u">' + u + ' of ' + units.length + '</span></div>' + (hasSup ? '<div class="lp-sup" role="group" aria-label="Show meanings in">' + SL.map(function (l) { return '<button data-sup="' + l[0] + '" lang="' + l[0] + '">' + l[1] + '</button>' }).join('') + '</div>' : '') +
    '<div class="lp-stage" aria-live="polite"></div><div class="lp-foot"><div class="lp-fb" role="status"></div><button class="btn b-main lp-go" disabled>Check</button></div>';
  var stage = $('.lp-stage'), go = $('.lp-go'), fb = $('.lp-fb'), foot = $('.lp-foot'), bar = $('.lp-bar i');
  var state = null;

  function setBar() { var p = Math.round(pos / total * 100); bar.style.width = p + '%'; $('.lp-bar').setAttribute('aria-valuenow', p) }
  function optionsFor(w, field) { var get = function (x) { return field === 2 ? mean(x) : x[field] }, others = shuffle(W.filter(function (x) { return x !== w })).slice(0, 3); return shuffle([w].concat(others)).map(get) }
  function choices(list, answer, cls) {
    return '<div class="lp-opts ' + (cls || '') + '">' + list.map(function (t, n) { return '<button class="lp-opt" data-v="' + esc(t) + '"><kbd>' + (n + 1) + '</kbd><span>' + esc(t) + '</span></button>' }).join('') + '</div>' }
  function speakBtn(t, big) { return '<button class="lp-say' + (big ? ' big' : '') + '" data-say="' + esc(t) + '" aria-label="Play the sound">' + '<svg viewBox="0 0 24 24" width="' + (big ? 30 : 20) + '" height="' + (big ? 30 : 20) + '" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9z"/><path d="M16.5 8.5a5 5 0 0 1 0 7"/></svg></button>' }

  function render() {
    setBar(); fb.className = 'lp-fb'; fb.textContent = ''; foot.classList.remove('good', 'bad');
    if (pos >= steps.length) return finish();
    var s = steps[pos]; state = { s: s, val: null, done: false };
    if (s.k === 'listen' && !voice) s.k = 'pickrev';
    var h = '';
    if (s.k === 'tip') {
      h = '<div class="lp-tip"><img src="img/tomolo/lo_teacher.webp" alt=""><p class="lp-k">' + esc(unit.can ? 'After this lesson' : 'Before you start') + '</p>' + (unit.can ? '<p class="lp-can">' + esc(unit.can) + '</p>' : '') + '<p>' + esc(unit.tip) + '</p></div>'; go.textContent = 'Got it'; go.disabled = false; state.val = true;
    } else if (s.k === 'learn') {
      h = '<p class="lp-k">New word</p><div class="lp-card"><img class="lp-peek" src="img/tomolo/' + (pos % 2 ? 'lo_cup' : 'tomo_wave') + '.webp" alt=""><div class="lp-n" lang="' + code + '">' + esc(s.w[0]) + '</div><div class="lp-r">' + esc(s.w[1]) + '</div><div class="lp-e">' + esc(mean(s.w)) + '</div>' + speakBtn(s.w[0], true) + '</div>';
      go.textContent = 'Got it'; go.disabled = false; state.val = true; say(s.w[0]);
    } else if (s.k === 'pick') {
      h = '<p class="lp-k">What does this mean?</p><div class="lp-q"><span lang="' + code + '">' + esc(s.w[0]) + '</span>' + speakBtn(s.w[0]) + '</div>' + choices(optionsFor(s.w, 2));
      state.ans = mean(s.w); go.textContent = 'Check'; go.disabled = true;
    } else if (s.k === 'pickrev') {
      h = '<p class="lp-k">Choose the word for</p><div class="lp-q en">“' + esc(mean(s.w)) + '”</div>' + choices(optionsFor(s.w, 0), null, 'native');
      state.ans = s.w[0]; go.textContent = 'Check'; go.disabled = true;
    } else if (s.k === 'listen') {
      h = '<p class="lp-k">Listen and choose</p><div class="lp-q">' + speakBtn(s.w[0], true) + '</div>' + choices(optionsFor(s.w, 0), null, 'native');
      state.ans = s.w[0]; go.textContent = 'Check'; go.disabled = true; setTimeout(function () { say(s.w[0]) }, 250);
    } else if (s.k === 'build') {
      var toks = s.s[0]; state.ans = toks.join(' ');
      h = '<p class="lp-k">Build the sentence</p><div class="lp-q en">“' + esc(s.s[1]) + '”</div><div class="lp-line" aria-label="Your sentence"></div><div class="lp-bank">' +
        shuffle(toks.map(function (t, n) { return { t: t, n: n } })).map(function (o) { return '<button class="lp-tok" data-n="' + o.n + '" lang="' + code + '">' + esc(o.t) + '</button>' }).join('') + '</div>';
      go.textContent = 'Check'; go.disabled = true; state.picked = [];
    }
    stage.innerHTML = '<div class="lp-step">' + h + '</div>';
    var f = stage.querySelector('.lp-opt, .lp-tok'); if (f && !matchMedia('(hover:none)').matches) f.focus(); else go.focus({ preventScroll: true });
  }

  stage.addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b || !state || state.done) { if (b && b.dataset.say) say(b.dataset.say); return }
    if (b.dataset.say) { say(b.dataset.say); return }
    if (b.classList.contains('lp-opt')) {
      stage.querySelectorAll('.lp-opt').forEach(function (x) { x.setAttribute('aria-pressed', x === b) }); state.val = b.dataset.v; go.disabled = false;
      if (state.s.k !== 'pick') say(b.dataset.v); try { navigator.vibrate && navigator.vibrate(6) } catch (x) {}
    } else if (b.classList.contains('lp-tok')) {
      var line = $('.lp-line'), bank = $('.lp-bank');
      if (b.parentNode === bank) { line.appendChild(b); say(b.textContent) } else bank.appendChild(b);
      var got = [].map.call(line.children, function (x) { return x.textContent }); state.val = got.join(' '); go.disabled = !got.length;
    }
  });

  /* say what the learner's own answer meant, so the mistake teaches something */
  function why(s) { var t = ''; if (s.k === 'build') t = unit.tip || ''; else { var by = W.filter(function (w) { return s.k === 'pick' ? mean(w) === state.val : w[0] === state.val })[0]; if (by) t = s.k === 'pick' ? '“' + state.val + '” is ' + by[0] + '.' : by[0] + ' means “' + mean(by) + '”.' } return t ? '<small class="lp-why">' + esc(t) + '</small>' : '' }
  function check() {
    var s = state.s; if (s.k === 'learn' || s.k === 'tip') { pos++; return render() }
    tries++; state.done = true; var ok = state.val === state.ans;
    stage.querySelectorAll('.lp-opt').forEach(function (x) { if (x.dataset.v === state.ans) x.classList.add('good'); else if (x.getAttribute('aria-pressed') === 'true') x.classList.add('bad'); x.disabled = true });
    stage.querySelectorAll('.lp-tok').forEach(function (x) { x.disabled = true });
    foot.classList.add(ok ? 'good' : 'bad');
    var line = s.k === 'build' ? s.s[0].join(' ') : (s.k === 'pick' ? mean(s.w) : s.w[0] + ' · ' + s.w[1]);
    fb.innerHTML = ok ? '<b>' + esc(shuffle(['Nice!', 'That’s it!', 'Lovely.', 'Spot on.'])[0]) + '</b><span>' + esc(line) + '</span>' : '<b>Almost. Correct answer:</b><span>' + esc(line) + '</span>' + why(s);
    if (ok) { right++; window.tomoloReward && window.tomoloReward(go, s.k === 'build' ? 'sentence' : 'word'); document.dispatchEvent(new Event('tomolo:correct')) }
    else { if (missed.indexOf(s) < 0) missed.push(s); s.again = (s.again || 0) + 1; if (s.again <= 2) { steps.push(s); total = steps.length } try { navigator.vibrate && navigator.vibrate([20, 30, 20]) } catch (x) {} }
    if (s.k !== 'pick') say(s.k === 'build' ? s.s[0].join(' ') : s.w[0]);
    go.textContent = 'Continue'; go.disabled = false;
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
    document.dispatchEvent(new CustomEvent('tomolo:lesson', { detail: { lang: code, unit: u, acc: acc, xp: xp } }));
    var next = u < units.length ? u + 1 : null;
    foot.style.display = 'none'; bar.style.width = '100%';
    stage.innerHTML = '<div class="lp-end"><img src="img/tomolo/lo_cheer.webp" alt=""><h1>Lesson ' + u + ' done!</h1><p lang="' + code + '" class="lp-t">' + esc(unit.t) + '</p>' + (unit.can ? '<p class="lp-can">' + esc(unit.can) + '</p>' : '') +
      '<div class="lp-stats"><div><b>' + acc + '%</b><span>correct</span></div><div><b>' + W.length + '</b><span>new words</span></div><div><b>+' + xp + '</b><span>XP</span></div></div>' +
      (missed.length ? '<p class="lp-miss">Coming back in your review: ' + missed.map(function (m) { return '<span lang="' + code + '">' + esc(m.w ? m.w[0] : m.s[0].join(' ')) + '</span>' }).join(' ') + '</p>' : '') +
      '<div class="lp-actions">' + (next ? '<a class="btn b-main" href="lesson-' + code + '.html#' + next + '" data-next>Next: ' + esc(units[next - 1].en) + ' →</a>' : '<a class="btn b-main" href="' + code + '.html">Back to the course →</a>') +
      (next ? '' : '<a class="btn b-soft" href="mock.html#lv-' + code + '">Take the level check</a>') + '<a class="btn b-soft" href="talk.html#' + code + '">Talk with Tomo</a><a class="btn b-soft" href="tonight.html">Review my words</a></div></div>';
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
