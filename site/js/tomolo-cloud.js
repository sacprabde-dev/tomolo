/* Tomolo account, sync, reviews, install and privacy-friendly usage counts.
   Supabase project "gaja-korean". The publishable key is meant to be public; row-level security guards every table.
   Where supabase.co can't be reached (inside a Claude artifact, or offline), everything keeps working on the device. */
(function () {
  'use strict';
  var URL_ = 'https://pramssssgewngrjxwanr.supabase.co', KEY = 'sb_publishable_rF2ih1rjhA9DNtj6ANcJOw_EFXHUh0U', SDK = 'js/supabase.min.js';
  var sb = null, user = null, offline = false, loading = null;
  var ls = {
    get: function (k, d) { try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v } catch (e) { return d } },
    set: function (k, v) { try { localStorage.setItem(k, JSON.stringify(v)) } catch (e) {} }
  };
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c] }) }
  function toast(t) { var d = document.createElement('div'); d.className = 'tc-toast'; d.setAttribute('role', 'status'); d.textContent = t; document.body.appendChild(d); setTimeout(function () { d.classList.add('out') }, 2600); setTimeout(function () { d.remove() }, 3100) }

  function client() {
    if (sb) return Promise.resolve(sb); if (offline) return Promise.reject('offline'); if (loading) return loading;
    loading = new Promise(function (res, rej) {
      var go = function () { try { sb = window.supabase.createClient(URL_, KEY, { auth: { persistSession: true, storageKey: 'tomolo-auth', detectSessionInUrl: true, flowType: 'implicit' } }); res(sb) } catch (e) { offline = true; rej(e) } };
      if (window.supabase) return go();
      var s = document.createElement('script'); s.src = SDK; s.onload = go; s.onerror = function () { offline = true; rej('sdk') }; document.head.appendChild(s);
    });
    return loading;
  }

  /* small public reads and writes go straight to the REST address, so visitors don't download the sign-in library */
  function rest(path, opt) { opt = opt || {}; return fetch(URL_ + '/rest/v1/' + path, { method: opt.body ? 'POST' : 'GET', headers: Object.assign({ apikey: KEY }, opt.body ? { 'Content-Type': 'application/json', Prefer: 'return=minimal' } : {}), body: opt.body ? JSON.stringify(opt.body) : undefined, keepalive: !!opt.body })
    .then(function (r) { if (!r.ok) throw new Error('http ' + r.status); return opt.body ? null : r.json() }) }

  /* ---------- usage counts: only after the visitor says yes ---------- */
  function consent() { var c = ls.get('gaja-cookies', null); return !!(c && c.analytics) && navigator.doNotTrack !== '1' && !ls.get('tomolo.noCount', false) }
  function track(name, props) {
    if (!consent()) return; var anon = ls.get('tomolo.anon', null); if (!anon) { anon = Math.random().toString(36).slice(2, 12) + Date.now().toString(36); ls.set('tomolo.anon', anon) }
    rest('tomolo_events', { body: { name: name, anon_id: anon, path: location.pathname.split('/').pop().slice(0, 120) || 'index.html', props: props || {}, user_id: null } }).catch(function () {});
  }
  window.tomoloTrack = track;
  function askConsent() {
    if (window.gajaCookieSettings || ls.get('gaja-cookies', null) || document.getElementById('player') || document.getElementById('talk') || /checkout/.test(location.pathname)) return;
    var b = document.createElement('div'); b.className = 'tc-ck'; b.setAttribute('role', 'region'); b.setAttribute('aria-label', 'Your choice about usage counts');
    b.innerHTML = '<p>May we count visits to improve Tomolo? No names and no ads. <a href="cookies.html">More</a></p><div><button type="button" data-a="1">Yes</button><button type="button" data-a="">No</button></div>';
    document.body.appendChild(b); b.onclick = function (e) { var x = e.target.closest('[data-a]'); if (!x) return; ls.set('gaja-cookies', { necessary: true, analytics: !!x.dataset.a, at: new Date().toISOString(), version: '2026-12' }); b.remove(); if (x.dataset.a) track('page_view', {}) };
  }

  /* ---------- sync ---------- */
  function localState() { return { plan: ls.get('tomolo.plan', {}) || {}, lessons: ls.get('tomolo.lessons', {}) || {}, words: (ls.get('tomolo.visit', {}).words || []).slice(-500), xp: ls.get('tomolo.xp', 0) || 0, study: study() } }
  /* review words, exam results, exam date, known letters, the free week and opened lessons */
  var SK = { srs: 'tomolo.srs', mock: 'tomolo.mock', letters: 'tomolo.letters', exam: 'tomolo.exam', check: 'tomolo.check', trial: 'tomolo.trial', support: 'tomolo.support', calls: 'tomolo.calls', listen: 'tomolo.listen', read: 'tomolo.read' };
  function study() { var o = {}; Object.keys(SK).forEach(function (k) { var v = ls.get(SK[k], null); if (v) o[k] = v }); var c = ls.get('tomolo.credits', {}) || {}; o.open = c.open || []; return o }
  function when(x) { return x && x.c && x.c.last_review ? +new Date(x.c.last_review) : 0 }
  function mergeStudy(a, b) {
    var o = { open: uniq((a.open || []).concat(b.open || [])) }, k;
    /* a word: the copy reviewed last wins */
    var S = Object.assign({}, b.srs || {}); Object.keys(a.srs || {}).forEach(function (id) { if (!S[id] || when(a.srs[id]) >= when(S[id])) S[id] = a.srs[id] }); if (Object.keys(S).length) o.srs = S;
    var M = Object.assign({}, b.mock || {}); Object.keys(a.mock || {}).forEach(function (id) { var x = a.mock[id], y = M[id], w = !y || (x.at || 0) >= (y.at || 0) ? x : y; M[id] = Object.assign({}, w, { best: Math.max(x.best || 0, y ? y.best || 0 : 0) }) }); if (Object.keys(M).length) o.mock = M;
    var T = {}; [b.letters || {}, a.letters || {}].forEach(function (L) { for (var l in L) { T[l] = T[l] || {}; for (var c in L[l]) T[l][c] = Math.max(T[l][c] || 0, L[l][c]) } }); if (Object.keys(T).length) o.letters = T;
    /* one free week per account: the first start counts */
    if (a.trial || b.trial) o.trial = !a.trial ? b.trial : !b.trial ? a.trial : a.trial.start <= b.trial.start ? a.trial : b.trial;
    /* calls: every call once, the newest 80. What was said stays on the device. */
    var cl = {}; [b.calls, a.calls].forEach(function (L) { (Array.isArray(L) ? L : []).forEach(function (c) { if (c && c.at) cl[c.at] = c }) }); var ck = Object.keys(cl).sort(function (x, y) { return x - y }).slice(-80); if (ck.length) o.calls = ck.map(function (k) { return cl[k] });
    o.check = a.check && b.check ? ((a.check.at || 0) >= (b.check.at || 0) ? a.check : b.check) : a.check || b.check; ['exam', 'support'].forEach(function (q) { o[q] = a[q] || b[q] });
    /* listening sets: the best score counts. Stories: read once is read. */
    var H = {}; [b.listen || {}, a.listen || {}].forEach(function (L) { for (var l in L) { H[l] = H[l] || {}; for (var n in L[l]) if (!H[l][n] || L[l][n][0] > H[l][n][0]) H[l][n] = L[l][n] } }); if (Object.keys(H).length) o.listen = H;
    var G = {}; [b.read || {}, a.read || {}].forEach(function (L) { for (var l in L) G[l] = uniq((G[l] || []).concat(L[l])) }); if (Object.keys(G).length) o.read = G;
    for (k in o) if (!o[k]) delete o[k]; return o;
  }
  function uniq(a) { return a.filter(function (x, i) { return a.indexOf(x) === i }) }
  function merge(a, b) {
    var plan = Object.assign({}, b.plan || {}, a.plan || {}); plan.days = uniq([].concat((a.plan || {}).days || [], (b.plan || {}).days || [])).sort();
    var lessons = {}; [a.lessons || {}, b.lessons || {}].forEach(function (L) { Object.keys(L).forEach(function (k) {
      var t = lessons[k] = lessons[k] || { done: [], best: {} }; t.done = uniq(t.done.concat(L[k].done || [])).sort(function (x, y) { return x - y });
      Object.keys(L[k].best || {}).forEach(function (u) { t.best[u] = Math.max(t.best[u] || 0, L[k].best[u]) }) }) });
    return { plan: plan, lessons: lessons, words: uniq([].concat(a.words || [], b.words || [])).slice(-500), xp: Math.max(a.xp || 0, b.xp || 0), study: mergeStudy(a.study || {}, b.study || {}) };
  }
  function applyLocal(s) { ls.set('tomolo.plan', s.plan); ls.set('tomolo.lessons', s.lessons); var v = ls.get('tomolo.visit', { n: 0, words: [] }); v.words = s.words; ls.set('tomolo.visit', v); ls.set('tomolo.xp', s.xp);
    var t = s.study || {}; Object.keys(SK).forEach(function (k) { if (t[k]) ls.set(SK[k], t[k]) }); var c = ls.get('tomolo.credits', null); if (c && t.open) { c.open = t.open; ls.set('tomolo.credits', c) }
    document.dispatchEvent(new Event('tomolo:plan')); if (window.TomoloReview && TomoloReview.paint) TomoloReview.paint(); if (window.TomoloCredits) { TomoloCredits.refresh(); TomoloCredits.paint() } }
  /* a shared phone: when a different person signs in, start from their account, not from the last person's progress */
  function handOver() { var o = ls.get('tomolo.owner', null); if (o && o !== user.id) { ['tomolo.plan', 'tomolo.lessons', 'tomolo.visit', 'tomolo.xp', 'tomolo.credits', 'tomolo.synced', 'tomolo.plus', 'tomolo.srs.seed', 'tomolo.talk.mem', 'tomolo.calls.text', 'tomolo.ringat', 'tomolo.today', 'tomolo.practice'].concat(Object.keys(localStorage).filter(function (k) { return /^tomolo\.(mock\.run|desk)\./.test(k) }), Object.keys(SK).map(function (k) { return SK[k] })).forEach(function (k) { try { localStorage.removeItem(k) } catch (e) {} }) } ls.set('tomolo.owner', user.id) }
  window.TomoloSync = { merge: merge, state: localState, apply: applyLocal, handOver: function (id) { var u = user; user = { id: id }; handOver(); user = u } };
  var saveT = null;
  var ready = false; /* nothing is saved until the account's own copy has been read */
  function push() { if (!user || !sb || !ready) return; clearTimeout(saveT); saveT = setTimeout(function () {
    if (!user || !ready) return; var s = localState(); sb.from('tomolo_learners').upsert({ user_id: user.id, plan: s.plan, lessons: s.lessons, words: s.words, xp: s.xp, study: s.study, updated_at: new Date().toISOString() }).then(function (r) { if (!r.error) chip() }) }, 800) }
  function pull() {
    ready = false; handOver();
    return sb.from('tomolo_learners').select('plan,lessons,words,xp,study').eq('user_id', user.id).maybeSingle().then(function (r) {
      if (r && r.error) return; ready = true;
      var merged = merge(localState(), (r && r.data) || {}); applyLocal(merged); push();
      if (r && r.data && (r.data.plan || {}).lang && !(ls.get('tomolo.synced', false))) { ls.set('tomolo.synced', true); toast('Your progress is back. Welcome!') }
    });
  }
  ['tomolo:lesson', 'tomolo:dayDone', 'tomolo:study', 'tomolo:trial'].forEach(function (ev) { document.addEventListener(ev, function (e) { push(); if (ev === 'tomolo:lesson') track('lesson_done', e.detail || {}) }) });

  /* ---------- account chip and panel ---------- */
  function chip() {
    document.querySelectorAll('[data-login]').forEach(function (a) {
      a.textContent = user ? 'My account' : 'Log in'; a.classList.toggle('in', !!user) });
  }
  function panel(reason) {
    var d = document.createElement('dialog'); d.className = 'tc-panel';
    var signed = !!user, s = localState(), words = s.words.length, days = ((s.plan || {}).days || []).length;
    d.innerHTML = '<form method="dialog"><button class="x" value="x" aria-label="Close">✕</button><img src="img/tomolo/' + (signed ? 'lo_cheer' : 'tomo_wave') + '.webp" alt="">' +
      (signed ? '<h2>You’re signed in</h2><p class="who">' + esc(user.email || '') + '</p><div class="tc-stats"><div><b>' + days + '</b><span>days</span></div><div><b>' + words + '</b><span>words</span></div><div><b>' + (s.xp || 0) + '</b><span>XP</span></div></div><p class="ok">✓ Progress is saved to your account and follows you to any device.</p><a class="btn b-main" href="my.html">My classes and payments</a><a class="btn b-soft" href="app.html">School classroom</a><button type="button" class="btn b-soft" data-out>Sign out</button>'
        : '<h2>' + esc(reason || 'Keep your progress everywhere') + '</h2><p>Enter your email and we’ll send a sign-in link. No password to remember.</p><label class="sr" for="tcEmail">Email</label><input id="tcEmail" type="email" required autocomplete="email" inputmode="email" placeholder="you@example.com"><button class="btn b-main" data-send>Send my link</button><p class="msg" aria-live="polite"></p><p class="fine">By signing in you agree to the <a href="terms.html">terms</a> and <a href="privacy.html">privacy policy</a>.</p>') +
      '</form>';
    document.body.appendChild(d); d.showModal(); d.addEventListener('close', function () { d.remove() }); d.addEventListener('click', function (e) { if (e.target === d) d.close() });
    var out = d.querySelector('[data-out]'); if (out) out.onclick = function () { sb.auth.signOut().then(function () { user = null; ready = false; chip(); d.close(); toast('Signed out. Your progress stays on this device too.') }) };
    var send = d.querySelector('[data-send]');
    if (send) send.onclick = function (e) {
      var inp = d.querySelector('#tcEmail'), msg = d.querySelector('.msg'); if (!inp.checkValidity()) return; e.preventDefault();
      send.disabled = true; msg.textContent = 'Sending…';
      client().then(function (c) { return Promise.race([c.auth.signInWithOtp({ email: inp.value.trim(), options: { emailRedirectTo: location.href.split('#')[0] } }), new Promise(function (_, rej) { setTimeout(function () { offline = true; rej('timeout') }, 9000) })]) })
        .then(function (r) { if (r && r.error) throw r.error; msg.className = 'msg good'; msg.textContent = 'Check your inbox for a link from Tomolo. Open it on this device to finish.' })
          .catch(function (err) { send.disabled = false; msg.className = 'msg bad'; msg.textContent = (offline || /fetch|network|retryable/i.test(String(err && (err.name + err.message) || err))) ? 'Sign-in works on the Tomolo website. Here, your progress is saved on this device.' : 'That didn’t send. Check the email address and try again.' });
    };
  }
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('[data-login]'); if (!a) return; e.preventDefault();
    client().then(function () { panel() }, function () { panel() });
  });

  document.addEventListener('click', function (e) { var a = e.target.closest && e.target.closest('[data-checkout]'); if (a) track('checkout_start', { product: a.dataset.checkout }) });

  /* ---------- reviews: only real ones, shown after approval ---------- */
  function askReview(detail) {
    if (ls.get('tomolo.reviewed', false) || (detail && detail.unit < 2)) return;
    var end = document.querySelector('.lp-end'); if (!end || end.querySelector('.tc-rate')) return;
    var box = document.createElement('div'); box.className = 'tc-rate';
    box.innerHTML = '<p>How are you finding Tomolo?</p><div class="stars" role="radiogroup" aria-label="Rating">' + [1, 2, 3, 4, 5].map(function (n) { return '<button role="radio" aria-checked="false" data-n="' + n + '" aria-label="' + n + ' star' + (n > 1 ? 's' : '') + '">★</button>' }).join('') + '</div>' +
      '<div class="more" hidden><label class="sr" for="tcRev">Your review</label><textarea id="tcRev" maxlength="600" rows="3" placeholder="What do you like, and what should we improve?"></textarea><label class="sr" for="tcName">Name to show</label><input id="tcName" maxlength="40" placeholder="Name to show, e.g. Nimali from Kandy"><button class="btn b-main" data-rev>Send review</button><p class="msg" aria-live="polite"></p></div>';
    end.appendChild(box); var rating = 0;
    box.querySelectorAll('.stars button').forEach(function (b) { b.onclick = function () { rating = +b.dataset.n; box.querySelectorAll('.stars button').forEach(function (x) { var on = +x.dataset.n <= rating; x.classList.toggle('on', on); x.setAttribute('aria-checked', +x.dataset.n === rating) }); box.querySelector('.more').hidden = false } });
    box.querySelector('[data-rev]').onclick = function () {
      var body = box.querySelector('#tcRev').value.trim(), name = box.querySelector('#tcName').value.trim(), msg = box.querySelector('.msg');
      if (body.length < 10) { msg.className = 'msg bad'; msg.textContent = 'Write at least a sentence so others know what you mean.'; return }
      if (!name) { msg.className = 'msg bad'; msg.textContent = 'Add the name you’d like shown.'; return }
      if (!user) { ls.set('tomolo.pendingReview', { lang: document.body.dataset.lang || 'any', rating: rating, body: body, name: name }); panel('Sign in to post your review'); return }
      sendReview({ lang: document.body.dataset.lang || 'any', rating: rating, body: body, name: name }, msg);
    };
  }
  function sendReview(r, msg) {
    sb.from('tomolo_reviews').insert({ display_name: r.name.slice(0, 40), lang: r.lang, rating: r.rating, body: r.body.slice(0, 600) }).then(function (res) {
      if (res.error) { if (msg) { msg.className = 'msg bad'; msg.textContent = 'That didn’t send. Please try again.' } return }
      ls.set('tomolo.reviewed', true); ls.set('tomolo.pendingReview', null); track('review_sent', { rating: r.rating });
      if (msg) { msg.className = 'msg good'; msg.textContent = 'Thank you! Your review appears once we check it.' } else toast('Thank you! Your review was sent.');
    });
  }
  document.addEventListener('tomolo:lesson', function (e) { setTimeout(function () { askReview(e.detail) }, 900) });
  function showReviews() {
    var sec = document.getElementById('reviews'); if (!sec) return;
    rest('tomolo_reviews?select=display_name,lang,rating,body,created_at&approved=eq.true&order=created_at.desc&limit=6').then(function (d) { return { data: d } }).then(function (r) {
      if (!r.data || r.data.length < 3) return; /* stay hidden until there are enough real reviews */
      var names = { ko: 'Korean', ja: 'Japanese', es: 'Spanish', fr: 'French', si: 'Sinhala', ta: 'Tamil', any: 'Tomolo' };
      sec.querySelector('.revgrid').innerHTML = r.data.map(function (x) { return '<figure class="rev"><div class="st" aria-label="' + x.rating + ' out of 5">' + '★★★★★'.slice(0, x.rating) + '<span>' + '★★★★★'.slice(x.rating) + '</span></div><blockquote>' + esc(x.body) + '</blockquote><figcaption><b>' + esc(x.display_name) + '</b><span>Learning ' + names[x.lang] + '</span></figcaption></figure>' }).join('');
      sec.hidden = false;
    }, function () {});
  }

  /* ---------- install as an app ---------- */
  var deferred = null;
  window.addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); deferred = e; document.querySelectorAll('[data-install]').forEach(function (b) { b.hidden = false }) });
  window.addEventListener('appinstalled', function () { track('install', {}); toast('Tomolo is on your home screen.') });
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-install]'); if (!b) return; e.preventDefault();
    if (deferred) { deferred.prompt(); deferred.userChoice.then(function () { deferred = null }); return }
    var ios = /iphone|ipad|ipod/i.test(navigator.userAgent);
    toast(ios ? 'In Safari, tap Share, then “Add to Home Screen”.' : 'Open your browser menu and choose “Install app” or “Add to Home screen”.');
  });
  if ('serviceWorker' in navigator && location.protocol === 'https:' && !/claudeusercontent|claude\.ai/.test(location.hostname)) { navigator.serviceWorker.register('sw.js').then(null, function () {}) }

  /* ---------- shared with the class and payment pages ---------- */
  window.TomoloCloud = { client: client, user: function () { return user }, signIn: panel, track: track, toast: toast,
    ready: function () { return client().then(function (c) { return c.auth.getSession() }).then(function (r) { user = r && r.data && r.data.session ? r.data.session.user : null; chip(); return user }) } };
  function checkPlus() { sb.from('tomolo_entitlements').select('expires_at').eq('user_id', user.id).eq('product', 'korean_plus').maybeSingle().then(function (r) {
    if (r.error) return; ls.set('tomolo.plus', r.data ? (r.data.expires_at || '2999-01-01') : null); window.TomoloCredits && TomoloCredits.refresh() }) }
  /* prices and notices set in Studio replace the built-in ones */
  function siteData() {
    var one = function (p) { return rest(p).catch(function () { return [] }) };
    Promise.all([one('tomolo_settings?select=key,value&key=in.(site,payments,currencies)'), one('tomolo_notices?select=title,link&placement=eq.banner&published=eq.true&order=created_at.desc&limit=1'), one('tomolo_plans?select=*&active=eq.true&order=sort')]).then(function (r) {
      var S = {}; r[0].forEach(function (x) { S[x.key] = x.value || {} }); var site = S.site || {}, n = r[1][0], t = n ? n.title : site.announcement, l = n ? n.link : site.announcement_link;
      if (t) { var ok = l && /^(https:\/\/|[a-z0-9-]+\.html)/i.test(l), b = document.createElement(ok ? 'a' : 'div'); b.className = 'tc-bar'; b.textContent = t; if (ok) b.href = l; document.body.insertBefore(b, document.body.firstChild) }
      if (window.TomoloMoney) { TomoloMoney.setLive(!!(S.payments || {}).live); TomoloMoney.setRates(S.currencies); TomoloMoney.setPlans(r[2]) }
    }).then(null, function () {});
  }

  /* ---------- start ---------- */
  var hasSession = false; try { hasSession = !!localStorage.getItem('tomolo-auth') || /access_token=/.test(location.hash) } catch (e) {}
  function boot() {
    client().then(function (c) {
      c.auth.onAuthStateChange(function (ev, session) {
        var was = user; user = session ? session.user : null; chip();
        if (user && !was) { pull(); checkPlus(); var pr = ls.get('tomolo.pendingReview', null); if (pr) sendReview(pr); if (ev === 'SIGNED_IN') track('sign_in', {}) }
      });
      return c.auth.getSession();
    }).then(function (r) { if (r && r.data && r.data.session) { user = r.data.session.user; chip() } }, function () {});
  }
  if (hasSession) boot();
  /* light work after the page is idle: counts and reviews */
  var idle = window.requestIdleCallback || function (f) { setTimeout(f, 1200) };
  idle(function () { (function () { var asked = false, ask = function () { if (asked) return; asked = true; removeEventListener('scroll', sc); askConsent() }, sc = function () { if (scrollY > innerHeight * .8) ask() }; addEventListener('scroll', sc, { passive: true }); setTimeout(ask, 15000) })(); track('page_view', {}); showReviews(); siteData() });
  document.addEventListener('click', function (e) { var a = e.target.closest && e.target.closest('#onbGo'); if (a) track('plan_made', ls.get('tomolo.plan', {})) });
  if (document.getElementById('player')) track('lesson_start', { lang: document.body.dataset.lang, unit: parseInt(location.hash.slice(1), 10) || 1 });
})();
