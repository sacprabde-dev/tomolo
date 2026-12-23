/* Lesson checklist: a sticky side panel that ticks off each part of the lesson as the
   student opens it, then lets them mark the lesson complete. Saved on this device. */
(function () {
  var body = document.querySelector('.wrap[style*="max-width:980px"]');
  var tabs = [].slice.call(document.querySelectorAll('[data-tabs] [data-tab]'));
  if (!body || !tabs.length) return;
  var KEY = 'gaja-lesson-progress', LID = 'b1-u1-l1';
  var st; try { st = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { st = {}; }
  var me = st[LID] || (st[LID] = { seen: {}, done: false });
  function save() { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) {} }

  // lay the lesson out on the same grid as the video and outline above
  var main = document.createElement('div'); main.className = 'lesson-main';
  while (body.firstChild) main.appendChild(body.firstChild);
  body.removeAttribute('style'); body.classList.add('lesson-grid'); body.appendChild(main);
  var side = document.createElement('aside'); side.className = 'lesson-side'; side.setAttribute('aria-label', 'Lesson checklist');
  body.appendChild(side);

  function label(b) { return b.textContent.replace(/^\s*\d+\s*·\s*/, '').trim(); }
  function render() {
    var n = tabs.filter(function (b) { return me.seen[b.dataset.tab]; }).length, all = n === tabs.length;
    side.innerHTML = '<div class="ls-card"><h2 class="ls-h">This lesson</h2>' +
      '<div class="ls-bar" role="progressbar" aria-valuemin="0" aria-valuemax="' + tabs.length + '" aria-valuenow="' + n + '" aria-label="Parts completed"><i style="width:' + Math.round(n / tabs.length * 100) + '%"></i></div>' +
      '<p class="ls-note">Parts opened: ' + n + '/' + tabs.length + '</p><ol class="ls-list">' +
      tabs.map(function (b) {
        var ok = !!me.seen[b.dataset.tab];
        return '<li><button type="button" data-goto="' + b.dataset.tab + '" class="' + (ok ? 'ok' : '') + '"><span class="ls-dot" aria-hidden="true">' + (ok ? '✓' : '') + '</span>' + label(b) + '<span class="sr">' + (ok ? ' — opened' : '') + '</span></button></li>';
      }).join('') + '</ol>' +
      (me.done
        ? '<p class="ls-done">✓ Lesson complete</p><a class="btn btn-primary ls-btn" href="course-beginner-1.html">Back to the course <span class="arr">→</span></a>'
        : '<button type="button" class="btn ' + (all ? 'btn-primary' : 'btn-secondary') + ' ls-btn" id="lsDone"' + (all ? '' : ' aria-disabled="true"') + '>Mark lesson complete</button>' +
          (all ? '' : '<p class="ls-note">Open every part to finish the lesson.</p>')) +
      (streakNow() ? '<p class="ls-streak">🏮 ' + (streakNow() === 1 ? 'Day 1 — come back tomorrow to grow your streak' : 'Study streak: {n} days'.replace('{n}', streakNow())) + '</p>' : '') +
      '<a class="ls-ask" href="app.html">Ask your teacher a question</a></div>';
  }
  function streakNow() {
    try { var S = JSON.parse(localStorage.getItem('gaja-play-v2')) || {}; var d = new Date(), y = new Date(); y.setDate(y.getDate() - 1);
      var k = function (x) { var p = function (n) { return (n < 10 ? '0' : '') + n; }; return x.getFullYear() + '-' + p(x.getMonth() + 1) + '-' + p(x.getDate()); };
      return (S.last === k(d) || S.last === k(y)) ? (S.streak || 0) : 0; } catch (e) { return 0; }
  }
  function seen(id) { if (!me.seen[id]) { me.seen[id] = 1; save(); if (window.gajaStudyStreak) gajaStudyStreak(); render(); } }
  tabs.forEach(function (b) { b.addEventListener('click', function () { seen(b.dataset.tab); }); });
  side.addEventListener('click', function (e) {
    var g = e.target.closest('[data-goto]');
    if (g) { var t = tabs.find(function (b) { return b.dataset.tab === g.dataset.goto; }); if (t) { t.click(); t.focus(); t.closest('[data-tabs]').scrollIntoView({ behavior: 'smooth', block: 'start' }); } return; }
    if (e.target.id === 'lsDone') {
      if (e.target.getAttribute('aria-disabled') === 'true') { var first = tabs.find(function (b) { return !me.seen[b.dataset.tab]; }); if (first) { first.click(); first.focus(); } return; }
      me.done = true; save(); render(); if (window.gajaToast) gajaToast('🎉 Lesson 1 complete — 수고했어요!');
    }
  });
  var cur = tabs.find(function (b) { return b.getAttribute('aria-selected') === 'true'; }); if (cur) me.seen[cur.dataset.tab] = 1;
  save(); render();
})();
