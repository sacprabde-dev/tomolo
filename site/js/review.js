/* Tomolo word review. Words you meet come back on the day the FSRS schedule says you are about to forget them.
   Everything is kept in tomolo.srs on this device: { "ko|병원": { w:[word, sound, en, si, ta], c:{schedule} } } */
(function () {
  'use strict';
  var F = window.TomoloFSRS, K = 'tomolo.srs', EK = 'tomolo.exam', MAX = 12, NEW = 6;
  var ls = { get: function (k, d) { try { var v = localStorage.getItem(k); return v ? JSON.parse(v) : d } catch (e) { return d } }, set: function (k, v) { try { localStorage.setItem(k, JSON.stringify(v)) } catch (e) {} } };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c] }) };
  function eod() { var d = new Date(); d.setHours(23, 59, 59, 999); return +d }
  function all() { var a = ls.get(K, {}); return a && typeof a === 'object' ? a : {} }
  /* a card from storage has text dates */
  function keep(a) { ls.set(K, a); ping() }
  function ping() { document.dispatchEvent(new Event('tomolo:study')) }
  function live(c) { c = Object.assign({}, c); c.due = new Date(c.due); if (c.last_review) c.last_review = new Date(c.last_review); return c }
  function meet(lang, w, missed) { var a = all(), id = lang + '|' + w[0]; if (!w[0]) return; if (a[id]) { if (missed) { a[id].c.due = new Date(); a[id].m = Math.min(5, (a[id].m || 0) + 1) } } else { a[id] = { w: [w[0], w[1] || '', w[2] || '', w[3] || '', w[4] || ''], c: F.empty(new Date()), n: 1 }; if (missed) a[id].m = 1 } keep(a) }
  function grade(id, g) { var a = all(); if (!a[id]) return; var r = F.f.next(live(a[id].c), new Date(), F.R[g]); a[id].c = r.card; delete a[id].n; if (g === 'Again') a[id].m = (a[id].m || 0) + 1; else if (a[id].m) a[id].m--; keep(a) }
  function days(id, g) { var a = all()[id]; return Math.max(0, Math.round((F.f.next(live(a.c), new Date(), F.R[g]).card.due - Date.now()) / 864e5)) }
  function queue() { var a = all(), e = eod(), old = [], fresh = []; Object.keys(a).forEach(function (id) { var x = a[id]; if (x.n) fresh.push(id); else if (+new Date(x.c.due) <= e) old.push(id) });
    old.sort(function (p, q) { return new Date(a[p].c.due) - new Date(a[q].c.due) }); fresh.sort(function (p, q) { return (a[q].m || 0) - (a[p].m || 0) }); old = old.slice(0, MAX); var room = MAX - old.length, hurt = fresh.filter(function (k) { return a[k].m }); return old.concat(fresh.slice(0, Math.min(room, Math.max(NEW, hurt.length)))) }
  function next() { var a = all(), t = Object.keys(a).filter(function (k) { return !a[k].n }).map(function (k) { return +new Date(a[k].c.due) }).filter(function (x) { return x > eod() }).sort()[0]; return t ? Math.ceil((t - eod()) / 864e5) : 0 }
  /* words from lessons finished before this existed */
  function seed() { var L = window.TOMOLO_LESSONS, P = ls.get('tomolo.lessons', {}); if (!L || ls.get('tomolo.srs.seed', 0)) return; Object.keys(P).forEach(function (k) { ((P[k] || {}).done || []).forEach(function (u) { var U = L[k] && L[k].units[u - 1]; U && U.words.forEach(function (w) { meet(k, w) }) }) }); ls.set('tomolo.srs.seed', 1) }
  var voices = []; function lv() { try { voices = speechSynthesis.getVoices() } catch (e) {} } lv(); try { speechSynthesis.addEventListener('voiceschanged', lv) } catch (e) {}
  function voice(l) { return voices.filter(function (v) { return v.lang.toLowerCase().replace('_', '-').indexOf(l) === 0 })[0] }
  function say(t, l, pitch, done) { if (window.TomoloVoice && TomoloVoice.play(l, t, { man: pitch && pitch < 1, done: done })) return true; var v = voice(l); if (!v) { done && done(); return false } var u = new SpeechSynthesisUtterance(t); u.voice = v; u.lang = v.lang; u.rate = .9; u.pitch = pitch || 1; u.onend = u.onerror = function () { done && done() }; speechSynthesis.speak(u); return true }
  window.TomoloReview = { meet: meet, grade: grade, queue: queue, all: all, next: next, say: say, voice: voice, sound: function (l) { return window.TomoloVoice && TomoloVoice.has(l) ? { lang: l, recorded: true } : voice(l) }, can: function (t, l) { return !!voice(l) || !!(window.TomoloVoice && TomoloVoice.has(l, t)) }, days: days };

  /* ---------- the card that says what to do tonight ---------- */
  var DAY = 864e5;
  function exam() { var e = ls.get(EK, null), t = e && new Date(e + 'T00:00:00'); if (!t || isNaN(t)) return null; var n = new Date(); n.setHours(0, 0, 0, 0); return { d: e, left: Math.round((t - n) / DAY) } }
  function lesson() { var U = window.TOMOLO_LESSONS && TOMOLO_LESSONS.ko.units, d = ((ls.get('tomolo.lessons', {}).ko || {}).done) || [], c = ls.get('tomolo.check', null), i; if (!U) return null; if (c && c.unit && d.indexOf(c.unit) < 0) return { u: c.unit, t: U[c.unit - 1].en }; for (i = 1; i <= U.length; i++) if (d.indexOf(i) < 0) return { u: i, t: U[i - 1].en, rest: U.length - d.length }; return null }
  function tonight(box) {
    seed(); var q = queue().length, x = exam(), l = lesson(), m = ls.get('tomolo.mock', {})['eps-1'], jobs = [], wrap = box.dataset.tonight, today = new Date().toDateString();
    if (q) jobs.push(['tonight.html', q + ' word' + (q === 1 ? '' : 's') + ' to review', 'About ' + Math.max(1, Math.round(q / 4)) + ' min']);
    if (l) jobs.push(['lesson-ko.html#' + l.u, 'Lesson ' + l.u + ': ' + l.t, 'About 5 min']);
    if (wrap === 'exam' || x) { if (!m) jobs.push(['mock.html#eps-1', 'Practice exam 1', '40 questions, 50 min, or without a clock']); else if (new Date(m.at).toDateString() !== today && Date.now() - m.at > 6 * DAY) jobs.push(['mock.html#eps-1', 'Take the practice exam again', 'Last time: ' + m.right + ' of ' + m.of]) }
    if (wrap !== 'exam' && !q && !x) { box.innerHTML = ''; return }
    var D = ((ls.get('tomolo.lessons', {}).ko || {}).done || []).length, line = x ? (x.left > 1 ? '<b class="tn-n">' + x.left + '</b> days to your exam' : x.left === 1 ? 'Your exam is tomorrow. Sleep well.' : x.left === 0 ? 'It’s exam day. You’ve got this.' : 'How did the exam go?') : 'Tonight';
    var pace = x && x.left > 1 && D < 20 ? '<p class="tn-p">' + (20 - D) + ' lessons left. ' + (Math.ceil((20 - D) / x.left) === 1 ? 'One every ' + (Math.floor(x.left / (20 - D)) > 1 ? Math.floor(x.left / (20 - D)) + ' days' : 'day') + ' gets you there.' : Math.ceil((20 - D) / x.left) + ' a day would finish them. Or skip to your weak spots.') + '</p>' : '';
    if (x && x.left === 1) jobs = jobs.slice(0, 1); if (x && x.left <= 0) jobs = [];
    box.innerHTML = '<section class="tn" aria-label="Your plan for tonight"><div class="tn-h"><h2>' + line + '</h2>' + pace + (x && x.left < 0 ? '<p class="tn-p">Passed? Well done. If not, your words and mistakes are still here for next time.</p>' : '') + '</div>' +
      (jobs.length ? '<ol class="tn-j">' + jobs.map(function (j) { return '<li><a href="' + j[0] + '"><span><b>' + esc(j[1]) + '</b><small>' + esc(j[2]) + '</small></span><i aria-hidden="true"></i></a></li>' }).join('') + '</ol>' : '') +
      '<form class="tn-f"><label>' + (x ? 'Exam date' : 'When is your exam? We’ll plan each night.') + '<input type="date" name="d" value="' + (x ? x.d : '') + '"></label>' + (x ? '<button type="button" data-clear>Remove</button>' : '') + '</form></section>';
    var f = box.querySelector('form'); f.onsubmit = function (e) { e.preventDefault() }; f.d.onchange = function () { if (f.d.value && /^20\d\d-/.test(f.d.value)) { ls.set(EK, f.d.value); ping(); tonight(box); box.querySelector('input').focus() } };
    var c = box.querySelector('[data-clear]'); if (c) c.onclick = function () { try { localStorage.removeItem(EK) } catch (e) {} ping(); tonight(box) };
  }
  function boxes() { [].forEach.call(document.querySelectorAll('[data-tonight]'), tonight) }
  window.TomoloReview.paint = boxes;

  /* ---------- tonight.html ---------- */
  function desk(root) {
    seed(); var COL = { en: 2, si: 3, ta: 4 }, sup = ls.get('tomolo.support', 'en'), q = queue(), total = q.length, i = 0, ok = 0, again = [], open = false, t0 = Date.now(); if (!COL[sup]) sup = 'en';
    function mean(w) { return w[COL[sup]] || w[2] }
    function ring(k) { return '<div class="dk-r" style="--k:' + k + '" aria-hidden="true"><svg viewBox="0 0 200 200"><circle cx="100" cy="100" r="84"/><circle class="on" cx="100" cy="100" r="84" pathLength="100" style="stroke-dasharray:' + (k * 100).toFixed(1) + ' 100"/></svg></div>' }
    function langs(w) { return w[3] || w[4] ? '<div class="lp-sup" role="group" aria-label="Show meanings in">' + [['en', 'English'], ['si', 'සිංහල'], ['ta', 'தமிழ்']].map(function (l) { return '<button type="button" lang="' + l[0] + '" data-l="' + l[0] + '" aria-pressed="' + (l[0] === sup) + '">' + l[1] + '</button>' }).join('') + '</div>' : '' }
    function gap(n) { return n < 1 ? 'today' : n === 1 ? 'tomorrow' : 'in ' + n + ' days' }
    function draw(f) {
      if (!total) { var n = next(), any = Object.keys(all()).length; root.innerHTML = '<div class="dk"><div class="dk-m0">' + ring(any ? 1 : 0) + '<div class="dk-c"><h1>' + (any ? 'Nothing to review tonight.' : 'No words yet.') + '</h1><p>' + (any ? (n ? 'The next ones come back ' + gap(n) + '. ' : '') + 'Rest, or meet some new words.' : 'Finish a lesson and its words will come back here just before you’d forget them.') + '</p></div></div><a class="btn b-main" href="lesson-ko.html">Open a Korean lesson</a></div>'; return }
      if (i >= q.length) { var paidc = false; if (window.TomoloCredits && total >= 5 && !ls.get('tomolo.desk.' + new Date().toDateString(), 0) && !TomoloCredits.plus()) { paidc = TomoloCredits.earn(); ls.set('tomolo.desk.' + new Date().toDateString(), 1) }
        root.innerHTML = '<div class="dk"><div class="dk-m0">' + ring(1) + '<div class="dk-c"><h1 tabindex="-1">Done for tonight.</h1><p>' + ok + ' of ' + total + ' remembered first time' + (again.length ? '. These come back sooner: <span lang="ko">' + again.map(esc).join(', ') + '</span>' : '') + '.</p>' + (paidc ? '<p>You earned 1 credit.</p>' : '') + '</div></div><a class="btn b-main" href="my.html">See my learning</a></div>'; window.tomoloTrack && tomoloTrack('review_done', { n: total }); root.querySelector('h1').focus(); return }
      var id = q[i], w = all()[id].w, l = id.split('|')[0];
      root.innerHTML = '<div class="dk">' + langs(w) + '<div class="dk-m0">' + ring(i / q.length) + '<div class="dk-c"><p class="dk-w" lang="' + l + '" tabindex="-1">' + esc(w[0]) + '</p>' + (voice(l) ? '<button type="button" class="dk-s" data-say>Hear it</button>' : '') + (open ? '<p class="dk-m" lang="' + sup + '">' + esc(mean(w)) + '</p>' + (w[1] ? '<p class="dk-p">' + esc(w[1]) + '</p>' : '') : '<p class="dk-p">Say what it means, then check.</p>') + '</div></div>' + (open ? '<div class="dk-g"><button type="button" data-g="Again">Forgot<small>again tonight</small></button><button type="button" data-g="Good">Knew it<small>' + gap(days(id, 'Good')) + '</small></button><button type="button" data-g="Easy">Easy<small>' + gap(days(id, 'Easy')) + '</small></button></div>' : '<div class="dk-g one"><button type="button" class="btn b-main" data-open>Show the meaning</button></div>') + '<p class="sr" role="status">Word ' + Math.min(i + 1, q.length) + ' of ' + q.length + '</p></div>'; if (f) { var e = root.querySelector(f); e && e.focus({ preventScroll: true }) } }
    root.addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b) return; var id = q[i];
      if (b.dataset.l) { sup = b.dataset.l; ls.set('tomolo.support', sup); draw('[data-l=' + sup + ']') } else if ('say' in b.dataset) say(all()[id].w[0], id.split('|')[0]);
      else if ('open' in b.dataset) { open = true; draw('[data-g=Good]') } else if (b.dataset.g) { var w = all()[id].w[0], rep = q.indexOf(id) < i; if (b.dataset.g === 'Again') { grade(id, 'Again'); if (again.indexOf(w) < 0) again.push(w); if (q.filter(function (z) { return z === id }).length < 3) q.push(id) } else { grade(id, b.dataset.g); if (!rep) ok++ } i++; open = false; draw('.dk-w') } });
    document.addEventListener('keydown', function (e) { if (e.target.closest && e.target.closest('input,button') && e.key === 'Enter') return; if (!open && (e.key === ' ' || e.key === 'Enter')) { var o = root.querySelector('[data-open]'); if (o && !(e.target.closest && e.target.closest('button,a'))) { e.preventDefault(); o.click() } } else if (open && /^[123]$/.test(e.key)) root.querySelectorAll('[data-g]')[+e.key - 1].click() });
    draw();
  }
  function start() { boxes(); var d = document.getElementById('desk'); if (d) desk(d) }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
