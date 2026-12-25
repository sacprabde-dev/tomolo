/* Korean courses, level test and TOPIK pages. Reads the phrase-practice progress the Korean app keeps on this device. */
(function () {
  'use strict';
  function get(k) { try { return JSON.parse(localStorage.getItem(k) || 'null') } catch (e) { return null } }
  var D = (get('gaja-app-v1') || {}).done || {}, $ = function (s, r) { return (r || document).querySelector(s) }, $$ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)) };
  $$('a.kc-c[data-course]').forEach(function (a) { var n = Object.keys(D[a.dataset.course] || {}).length; if (n) { $('[data-got]', a).textContent = n >= +a.dataset.n ? 'Finished' : n + ' of ' + a.dataset.n + ' done'; a.classList.add('on') } });
  /* full lessons finished, from the lesson player */
  var LD = get('tomolo.lessons') || {}, fin = function (l) { return (LD[l] && LD[l].done) || [] };
  $$('[data-les]').forEach(function (a) { var f = +a.dataset.a, t = +a.dataset.b, n = fin(a.dataset.les).filter(function (x) { return x >= f && x <= t }).length; if (n) { $('[data-got]', a).textContent = n > t - f ? 'Finished' : n + ' of ' + (t - f + 1) + ' done'; a.classList.add('on') } });
  var cat = $('#cat');
  if (cat) {
    var plan = (get('tomolo.plan') || {}).lang, show = function (go) { var l = location.hash.slice(1); if (!$('[data-cs="' + l + '"]')) l = plan && $('[data-cs="' + plan + '"]') ? plan : 'ko'; $$('[data-cs]').forEach(function (s) { s.hidden = s.dataset.cs !== l }); $$('[data-cl]').forEach(function (a) { a.dataset.cl === l ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current') }) };
    cat.addEventListener('click', function (e) { var a = e.target.closest('[data-cl]'); if (a) { e.preventDefault(); history.replaceState(null, '', '#' + a.dataset.cl); show() } }); addEventListener('hashchange', show); show(); scrollTo(0, 0);
  }
  var G = $('.kc[data-prog]');
  if (G) {
    var F = fin(G.dataset.prog), A0 = $$('[data-u]', G), c0 = 0, n0 = null;
    A0.forEach(function (a) { if (F.indexOf(+a.dataset.u) > -1) { c0++; a.classList.add('ok'); $('i', a).textContent = '✓' } else if (!n0) n0 = a });
    if (c0) { var q0 = $('.kc-p', G), b0 = $('[data-next]', G); q0.hidden = false; q0.textContent = c0 + ' of ' + A0.length + ' lessons done'; if (n0) { b0.href = n0.getAttribute('href'); $('span', b0).textContent = 'Go on to lesson ' + n0.dataset.u; $$('.kc-u', G).forEach(function (u) { u.open = u.contains(n0) }) } else { b0.href = 'courses.html#' + G.dataset.prog; $('span', b0).textContent = 'Choose your next program' } }
  }
  var W = $('.kc[data-course]');
  if (W) {
    var id = W.dataset.course, d = D[id] || {}, L = $$('[data-p]', W), done = 0, next = null;
    L.forEach(function (a) { if (d[a.dataset.p]) { done++; a.classList.add('ok'); $('i', a).textContent = '✓'; $('i', a).removeAttribute('aria-hidden'); $('i', a).setAttribute('aria-label', 'Done'); $('i', a).setAttribute('role', 'img') } else if (!next) next = a });
    if (done) {
      var p = $('.kc-p', W), b = $('[data-next]', W); p.hidden = false; p.textContent = done + ' of ' + L.length + ' practices done';
      if (next) { b.href = next.getAttribute('href'); $('span', b).textContent = 'Go on to practice ' + (L.indexOf(next) + 1); $$('.kc-u', W).forEach(function (u) { u.open = u.contains(next) }) }
      else { b.href = 'courses.html'; $('span', b).textContent = 'Choose your next course' }
    }
  }

  /* level test: a level counts as known when most of its questions are right; you start at the first one that isn't */
  var lt = $('#lt');
  if (lt) {
    var Q = JSON.parse($('#ltQ').textContent), A = [], N = ['First letters', 'Beginner 1', 'Beginner 2', 'Intermediate 1', 'Intermediate 2', 'Advanced'], S = ['hangul', 'beginner-1', 'beginner-2', 'intermediate-1', 'intermediate-2', 'advanced'];
    var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c] }) };
    var start = function () { A = []; ask() };
    var ask = function () {
      var i = A.length, q = Q[i]; if (!q) return end();
      lt.innerHTML = '<div class="kc-bar" role="progressbar" aria-label="Test progress" aria-valuemin="0" aria-valuemax="' + Q.length + '" aria-valuenow="' + i + '"><i style="width:' + i / Q.length * 100 + '%"></i></div><p class="kc-s">Question ' + (i + 1) + ' of ' + Q.length + '</p><h1 class="kc-q" tabindex="-1">' + esc(q.q) + '</h1><div class="kc-os">' + q.o.map(function (o, k) { return '<button type="button" data-k="' + k + '">' + esc(o) + '</button>' }).join('') + '</div><p class="kc-b">' + (i ? '<button type="button" class="btn b-ghost" id="ltB">Back</button>' : '') + '<button type="button" class="btn b-soft" id="ltN">I don’t know</button></p>';
      $$('[data-k]', lt).forEach(function (b) { b.onclick = function () { A.push(+b.dataset.k); ask() } });
      $('#ltN').onclick = function () { A.push(-1); ask() }; if (i) $('#ltB').onclick = function () { A.pop(); ask() };
      $('h1', lt).focus({ preventScroll: true }); if (lt.getBoundingClientRect().top < 0) scrollTo(0, 0);
    };
    var end = function () {
      var r = [0, 0, 0, 0, 0, 0], t = [0, 0, 0, 0, 0, 0], ok = 0, at = 5;
      Q.forEach(function (q, i) { t[q.lv]++; if (A[i] === q.a) { r[q.lv]++; ok++ } });
      for (var k = 0; k < 6; k++) if (r[k] < Math.ceil(t[k] * .6)) { at = k; break }
      try { localStorage.setItem('gaja-level', JSON.stringify({ level: at, score: ok, at: Date.now() })) } catch (e) {}
      var full = at < 2 ? '<a class="btn b-main" href="lesson-ko.html#' + (at ? 5 : 1) + '">Start lesson ' + (at ? 5 : 1) + ' <span class="arr" aria-hidden="true">→</span></a><a class="btn b-soft" href="course-' + S[at] + '.html">See the course</a>' : '<a class="btn b-main" href="course-' + S[at] + '.html">Open ' + N[at] + ' <span class="arr" aria-hidden="true">→</span></a><a class="btn b-soft" href="ko.html#path">See the full lessons</a>';
      var miss = Q.map(function (q, i) { return A[i] === q.a ? '' : '<li><span lang="ko">' + esc(q.q) + '</span><b lang="ko">' + esc(q.o[q.a]) + '</b></li>' }).join('');
      lt.innerHTML = '<h1 tabindex="-1">Start at ' + N[at] + '</h1><p class="lead">You got ' + ok + ' of ' + Q.length + ' right. ' + (at ? 'You know the level below this one well enough to move on.' : 'The letters come first, and most people read them within a week.') + '</p><p class="kc-b">' + full + '</p>' + (miss ? '<details class="kc-u"><summary><span><b>Answers you missed</b></span></summary><ul class="kc-ms">' + miss + '</ul></details>' : '') + '<p class="kc-s">Twelve questions give a rough guide. If it feels too easy or too hard, move one course up or down. <button type="button" class="kc-a2" id="ltR">Take it again</button></p>';
      $('#ltR').onclick = start; $('h1', lt).focus({ preventScroll: true }); scrollTo(0, 0);
    };
    $('#ltGo').onclick = start;
  }

  var tk = $('#tk');
  if (tk) {
    var T = 'I', s = $('#tkS'), rows = $$('tr[data-t]');
    var show = function () {
      var best = null, up = null; rows.forEach(function (r) { r.classList.remove('on'); if (r.dataset.t !== T) return; if (+s.value >= +r.dataset.s) best = r; else if (!up) up = r });
      $('#tkV').textContent = s.value; $('#tkM').textContent = s.max;
      $('#tkO').innerHTML = '<b>' + (best ? 'Level ' + best.dataset.l : 'No level yet') + '</b>' + (up ? '<span>' + (up.dataset.s - s.value) + ' more points for level ' + up.dataset.l + '</span>' : '<span>The top level of this paper</span>');
      if (best) best.classList.add('on');
    };
    $$('[data-t]', tk).forEach(function (b) { b.onclick = function () { T = b.dataset.t; $$('[data-t]', tk).forEach(function (x) { x.setAttribute('aria-pressed', x === b) }); s.max = T === 'I' ? 200 : 300; show() } });
    s.oninput = show; show();
  }

  /* word rush: a missed word shows its meaning, then comes back later in the same round */
  var R = $('#rush');
  if (R) {
    var WL = JSON.parse($('#rW').textContent), mix = function (a) { a = a.slice(); for (var i = a.length; i--;) { var k = Math.random() * (i + 1) | 0, t = a[i]; a[i] = a[k]; a[k] = t } return a };
    var play = function () {
      var deck = mix(WL), score = 0, miss = [], left = 30, cur, busy = false, tm;
      R.innerHTML = '<h1 class="sr" tabindex="-1">Word rush</h1><div class="kc-rt"><b id="rT">30</b><span>seconds</span><b id="rS">0</b><span>right</span></div><div class="kc-bar" aria-hidden="true"><i id="rB" style="width:100%"></i></div><p class="kc-rw" lang="ko" id="rK"></p><div class="kc-os" id="rO"></div><p class="kc-s" id="rM" role="status"></p>';
      $('h1', R).focus({ preventScroll: true });
      var ask = function () {
        if (left <= 0) return; if (!deck.length) deck = mix(WL); cur = deck.shift(); busy = false;
        $('#rK').textContent = cur[0]; $('#rM').textContent = '';
        $('#rO').innerHTML = mix([cur].concat(mix(WL.filter(function (w) { return w[1] !== cur[1] })).slice(0, 3))).map(function (w) { return '<button type="button">' + w[1] + '</button>' }).join('');
        $$('button', $('#rO')).forEach(function (b) { b.onclick = function () {
          if (busy || left <= 0) return; busy = true; var ok = b.textContent === cur[1];
          if (window.TomoloVoice) TomoloVoice.play('ko', cur[0]);
          if (ok) { score++; $('#rS').textContent = score; b.classList.add('ok') } else { b.classList.add('no'); if (miss.indexOf(cur) < 0) miss.push(cur); deck.splice(3, 0, cur); $$('button', $('#rO')).forEach(function (x) { if (x.textContent === cur[1]) x.classList.add('ok') }); $('#rM').textContent = cur[0] + ' means ' + cur[1] }
          setTimeout(ask, ok ? 320 : 1100) } });
      };
      var end = function () {
        clearInterval(tm); if (window.TomoloVoice) TomoloVoice.stop();
        R.innerHTML = '<h1 tabindex="-1">' + score + ' right</h1><p class="lead">' + (score >= 8 ? 'Good round.' : score ? 'Eight right earns a credit. ' + (8 - score) + ' to go.' : 'Take a look at the words below, then try again.') + '</p><p class="kc-b"><button type="button" class="btn b-main" id="rA">Play again</button><a class="btn b-soft" href="arcade.html">All games</a></p>' + (miss.length ? '<section class="kc-g"><h2>Words to look at again</h2><ul class="kc-ms">' + miss.map(function (w) { return '<li><b lang="ko">' + w[0] + '</b><span>' + w[1] + '</span></li>' }).join('') + '</ul></section>' : '');
        $('#rA').onclick = play; $('h1', R).focus({ preventScroll: true }); if (score >= 8 && window.tomoloGameDone) tomoloGameDone('word-rush', true);
      };
      ask(); tm = setInterval(function () { if (document.hidden) return; left--; if (left <= 0) return end(); $('#rT').textContent = left; $('#rB').style.width = left / 30 * 100 + '%' }, 1000);
    };
    $('#rGo').onclick = play;
  }
})();
