/* Lesson practice tools, modelled on what learners rely on in TTMIK, LingoDeer and Duolingo:
   1. Shadowing: record yourself on each dialogue line and compare with the model voice.
      Recordings stay in this browser tab and are never uploaded.
   2. Self-test: hide the English (dialogue) or the meanings (vocabulary) and tap to reveal.
   3. Study streak: opening a lesson lights today's lantern on the same streak the games use. */
(function () {
  var T = function (s) { return window.gajaT ? gajaT(s) : s; };

  /* ---------- 1 · shadowing ---------- */
  var dlg = document.querySelector('[data-panel="d"]');
  var canRec = !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia && window.MediaRecorder);
  var active = null; // {rec, stream, btn, timer}

  function stopActive() {
    if (!active) return;
    clearTimeout(active.timer);
    try { if (active.rec.state !== 'inactive') active.rec.stop(); } catch (e) {}
  }
  function speakThen(text, cb) {
    try {
      var u = new SpeechSynthesisUtterance(text); u.lang = 'ko-KR'; u.rate = .85;
      u.onend = function () { setTimeout(cb, 250); }; u.onerror = function () { cb(); };
      speechSynthesis.cancel(); speechSynthesis.speak(u);
    } catch (e) { cb(); }
  }
  function record(row, btn) {
    if (active && active.btn === btn) { stopActive(); return; }
    stopActive();
    navigator.mediaDevices.getUserMedia({ audio: true }).then(function (stream) {
      var chunks = [], rec = new MediaRecorder(stream);
      active = { rec: rec, stream: stream, btn: btn };
      btn.classList.add('rec'); btn.setAttribute('aria-pressed', 'true');
      btn.setAttribute('aria-label', T('Stop recording'));
      rec.ondataavailable = function (e) { if (e.data.size) chunks.push(e.data); };
      rec.onstop = function () {
        stream.getTracks().forEach(function (t) { t.stop(); });
        btn.classList.remove('rec'); btn.setAttribute('aria-pressed', 'false');
        btn.setAttribute('aria-label', T('Record yourself saying this line'));
        active = null;
        if (!chunks.length) return;
        if (row._url) URL.revokeObjectURL(row._url);
        row._url = URL.createObjectURL(new Blob(chunks, { type: rec.mimeType || 'audio/webm' }));
        var tools = row.querySelector('.lp-mine');
        tools.hidden = false;
        tools.querySelector('[data-lp="cmp"]').focus();
      };
      rec.start();
      active.timer = setTimeout(stopActive, 8000);
    }).catch(function () {
      var n = document.getElementById('lpMicNote');
      if (n) { n.textContent = T('Microphone access was blocked. Allow it in your browser’s site settings to practise speaking.'); n.hidden = false; }
    });
  }
  if (dlg) {
    var rows = [].slice.call(dlg.querySelectorAll('.lrow'));
    var bar = document.createElement('div'); bar.className = 'lp-bar';
    bar.innerHTML = '<button type="button" class="pill" data-lp="hideEn" aria-pressed="false">' + T('Hide English') + '</button>' +
      (canRec ? '<span class="lp-tip">🎙 ' + T('Record yourself on each line, then compare with the model. Recordings stay on this device.') + '</span>' : '') +
      '<p class="note" id="lpMicNote" role="status" hidden></p>';
    var box = rows.length ? rows[0].parentElement : null;
    if (box) box.parentElement.insertBefore(bar, box);
    rows.forEach(function (row) {
      var play = row.querySelector('[data-say]'); if (!play) return;
      var line = play.dataset.say;
      var en = row.querySelector('.note'); if (en) en.classList.add('lp-en');
      if (!canRec) return;
      var wrap = document.createElement('span'); wrap.className = 'lp-tools';
      wrap.innerHTML = '<button type="button" class="iconbtn lp-rec" data-lp="rec" aria-pressed="false" aria-label="' + T('Record yourself saying this line') + '">🎙</button>' +
        '<span class="lp-mine" hidden><button type="button" class="iconbtn" data-lp="mine" aria-label="' + T('Play my recording') + '">' + T('Me') + '</button>' +
        '<button type="button" class="iconbtn lp-cmp" data-lp="cmp" aria-label="' + T('Hear the model, then my recording') + '">⇄</button></span>';
      play.after(wrap);
      row._line = line;
    });
    dlg.addEventListener('click', function (e) {
      var b = e.target.closest('[data-lp]'); var en = e.target.closest('.lp-en');
      if (en && dlg.classList.contains('lp-hide')) { en.classList.toggle('lp-show'); return; }
      if (!b) return;
      var row = b.closest('.lrow');
      if (b.dataset.lp === 'hideEn') {
        var on = dlg.classList.toggle('lp-hide'); b.setAttribute('aria-pressed', on);
        dlg.querySelectorAll('.lp-show').forEach(function (x) { x.classList.remove('lp-show'); });
        return;
      }
      if (b.dataset.lp === 'rec') { speechSynthesis && speechSynthesis.cancel(); record(row, b); return; }
      if (!row || !row._url) return;
      var audio = new Audio(row._url);
      if (b.dataset.lp === 'mine') audio.play();
      if (b.dataset.lp === 'cmp') speakThen(row._line, function () { audio.play(); });
    });
  }

  /* ---------- 2 · vocabulary self-test ---------- */
  var voc = document.querySelector('[data-panel="v"]');
  if (voc) {
    var vb = document.createElement('div'); vb.className = 'lp-bar';
    vb.innerHTML = '<button type="button" class="pill" data-lp="hideMean" aria-pressed="false">' + T('Hide meanings') + '</button>' +
      '<span class="lp-tip">' + T('Test yourself: say the meaning, then tap to check.') + '</span>';
    voc.insertBefore(vb, voc.firstChild);
    [].slice.call(voc.querySelectorAll('tbody tr')).forEach(function (tr) {
      var td = tr.children[2]; if (td) { td.classList.add('lp-mean'); td.tabIndex = -1; }
    });
    voc.addEventListener('click', function (e) {
      var b = e.target.closest('[data-lp="hideMean"]');
      if (b) {
        var on = voc.classList.toggle('lp-hide'); b.setAttribute('aria-pressed', on);
        voc.querySelectorAll('.lp-mean').forEach(function (td) {
          td.classList.remove('lp-show'); td.tabIndex = on ? 0 : -1;
          if (on) td.setAttribute('role', 'button'); else td.removeAttribute('role');
          if (on) td.setAttribute('aria-label', T('Show meaning')); else td.removeAttribute('aria-label');
        });
        return;
      }
      var td = e.target.closest('.lp-mean');
      if (td && voc.classList.contains('lp-hide')) { td.classList.add('lp-show'); td.removeAttribute('aria-label'); }
    });
    voc.addEventListener('keydown', function (e) {
      var td = e.target.closest && e.target.closest('.lp-mean');
      if (td && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); td.click(); }
    });
  }

  /* ---------- 3 · shared study streak (the games' lantern path) ---------- */
  function dkey(d) { d = d || new Date(); var p = function (n) { return (n < 10 ? '0' : '') + n; }; return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate()); }
  window.gajaStudyStreak = function () {
    var KEY = 'gaja-play-v2', S;
    try { S = JSON.parse(localStorage.getItem(KEY)); } catch (e) { S = null; }
    if (!S || S.v !== 2) S = { v: 2 };
    S.days = S.days || {}; S.streak = S.streak || 0; S.best = S.best || 0;
    var today = dkey();
    if (S.last !== today) {
      var y = new Date(); y.setDate(y.getDate() - 1);
      S.streak = (S.last === dkey(y) ? S.streak : 0) + 1; S.best = Math.max(S.best, S.streak); S.last = today;
      if (!S.days[today]) S.days[today] = 0;
      try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {}
    }
    return S.streak;
  };
})();
