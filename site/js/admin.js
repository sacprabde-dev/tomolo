/* Tomolo Studio: back office for the Tomolo site.
   Every permission is enforced by row-level security in Supabase; this page only shows what the server allows.
   Where supabase.co can't be reached (inside a Claude artifact), a clearly marked preview with sample data is offered. */
(function () {
  'use strict';
  var URL_ = 'https://pramssssgewngrjxwanr.supabase.co', KEY = 'sb_publishable_rF2ih1rjhA9DNtj6ANcJOw_EFXHUh0U';
  var LANGS = { ko: 'Korean', ja: 'Japanese', es: 'Spanish', fr: 'French', si: 'Sinhala', ta: 'Tamil' };
  var PAGES = [
    ['dashboard', 'Overview', 'M3 13h8V3H3zM13 21h8V11h-8zM3 21h8v-6H3zM13 3v6h8V3z'],
    ['inquiries', 'Inquiries', 'M4 4h16v12H5.2L4 17.2zM8 9h8M8 12h5'],
    ['learners', 'Learners', 'M16 19v-1a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v1M9 10a4 4 0 1 0 0-8 4 4 0 0 0 0 8M22 19v-1a4 4 0 0 0-3-3.9M16 2.1a4 4 0 0 1 0 7.8'],
    ['teachers', 'Teachers', 'M2 9l10-5 10 5-10 5zM6 11v5c3.5 2.5 8.5 2.5 12 0v-5'],
    ['classes', 'Classes', 'M3 5h18v14H3zM3 10h18M8 3v4M16 3v4'],
    ['payments', 'Payments', 'M2 6h20v12H2zM2 10h20M6 15h4'],
    ['payouts', 'Pay teachers', 'M3 7h14l4 4v6H3zM7 12h4M17 7v4h4'],
    ['mylessons', 'My lessons', 'M4 5h16v11H9l-5 4zM8 9h8M8 12h5'],
    ['myhours', 'Hours and price', 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18M12 7v5l3 2'],
    ['mymoney', 'My earnings', 'M2 6h20v12H2zM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6'],
    ['myclasses', 'My classes', 'M3 5h18v14H3zM3 10h18M8 3v4M16 3v4'],
    ['myprofile', 'My profile', 'M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8M4 21v-1a6 6 0 0 1 6-6h4a6 6 0 0 1 6 6v1'],
    ['content', 'Lessons and notices', 'M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2zM4 19V5M8 7h7'],
    ['fees', 'Fees and plans', 'M12 2v20M17 6H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6'],
    ['writing', 'Writing to correct', 'M4 20h4L19 9l-4-4L4 16zM13 7l4 4'],
    ['reviews', 'Reviews', 'M12 2l3 6.5 7 .8-5.2 4.8 1.4 7L12 17.8 5.8 21l1.4-7L2 9.3l7-.8z'],
    ['staff', 'Team and access', 'M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8M4 21v-1a6 6 0 0 1 6-6h4a6 6 0 0 1 6 6v1'],
    ['settings', 'Site settings', 'M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-2.9 1.2V21a2 2 0 0 1-4 0v-.1A1.7 1.7 0 0 0 7 19.4a1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1A1.7 1.7 0 0 0 1.2 14H1a2 2 0 0 1 0-4h.1A1.7 1.7 0 0 0 4.6 9a1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1A1.7 1.7 0 0 0 9 4.6V4.5a2 2 0 0 1 4 0v.1a1.7 1.7 0 0 0 2.9 1.2l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0 1.2 2.9h.1a2 2 0 0 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z'],
    ['log', 'Activity log', 'M12 8v4l3 2M3 12a9 9 0 1 0 3-6.7L3 8M3 3v5h5']
  ];
  var PAGE_NAME = {}; PAGES.forEach(function (p) { PAGE_NAME[p[0]] = p[1] });
  var $ = function (s, el) { return (el || document).querySelector(s) }, $$ = function (s, el) { return [].slice.call((el || document).querySelectorAll(s)) };
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c] }) }
  function icon(d) { return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + d + '"/></svg>' }
  function when(t) { if (!t) return '—'; var d = new Date(t), s = (Date.now() - d) / 1000;
    if (s < 60) return 'just now'; if (s < 3600) return Math.floor(s / 60) + ' min ago'; if (s < 86400) return Math.floor(s / 3600) + ' h ago'; if (s < 86400 * 7) return Math.floor(s / 86400) + ' d ago';
    return d.toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: d.getFullYear() === new Date().getFullYear() ? undefined : 'numeric' }) }
  function toast(t) { var d = document.createElement('div'); d.className = 'toast'; d.setAttribute('role', 'status'); d.textContent = t; document.body.appendChild(d); setTimeout(function () { d.remove() }, 2600) }
  function pill(s, label) { return '<span class="pill p-' + esc(s) + '">' + esc(label || s.charAt(0).toUpperCase() + s.slice(1)) + '</span>' }
  function empty(img, title, text) { return '<div class="empty"><img src="img/tomolo/' + img + '.webp" alt=""><b>' + esc(title) + '</b><span>' + esc(text) + '</span></div>' }

  /* ======================= data layer ======================= */
  var sb = null, me = null, preview = false, MEM = null;
  function live() {
    return {
      list: function (t, o) { o = o || {}; var q = sb.from(t).select(o.cols || '*');
        (o.eq || []).forEach(function (e) { q = q.eq(e[0], e[1]) }); if (o.order) q = q.order(o.order[0], { ascending: !!o.order[1] }); q = q.limit(o.limit || 500);
        return q.then(function (r) { if (r.error) throw r.error; return r.data }) },
      insert: function (t, row) { return sb.from(t).insert(row).select().then(function (r) { if (r.error) throw r.error; return r.data && r.data[0] }) },
      update: function (t, match, patch) { var q = sb.from(t).update(patch); Object.keys(match).forEach(function (k) { q = q.eq(k, match[k]) }); return q.select().then(function (r) { if (r.error) throw r.error; if (!r.data || !r.data.length) throw new Error('Not allowed, or nothing changed'); return r.data[0] }) },
      upsert: function (t, row) { return sb.from(t).upsert(row).select().then(function (r) { if (r.error) throw r.error; return r.data && r.data[0] }) },
      remove: function (t, match) { var q = sb.from(t).delete(); Object.keys(match).forEach(function (k) { q = q.eq(k, match[k]) }); return q.then(function (r) { if (r.error) throw r.error }) },
      rpc: function (n, a) { return sb.rpc(n, a || {}).then(function (r) { if (r.error) throw r.error; return r.data }) }
    };
  }
  function mem() {
    function tbl(t) { return MEM[t] = MEM[t] || [] }
    function match(r, m) { return Object.keys(m).every(function (k) { return r[k] === m[k] }) }
    var next = 1000;
    return {
      list: function (t, o) { o = o || {}; var a = tbl(t).filter(function (r) { return (o.eq || []).every(function (e) { return r[e[0]] === e[1] }) });
        if (o.order) a = a.slice().sort(function (x, y) { var p = x[o.order[0]], q = y[o.order[0]]; return (p > q ? 1 : p < q ? -1 : 0) * (o.order[1] ? 1 : -1) }); return Promise.resolve(a.slice(0, o.limit || 500)) },
      insert: function (t, row) { row = Object.assign({ id: next++, created_at: new Date().toISOString() }, row); tbl(t).unshift(row); return Promise.resolve(row) },
      update: function (t, m, patch) { var r = tbl(t).filter(function (x) { return match(x, m) })[0]; if (r) Object.assign(r, patch); return Promise.resolve(r) },
      upsert: function (t, row) { var k = t === 'tomolo_settings' ? 'key' : t === 'tomolo_plans' ? 'id' : 'user_id'; var r = tbl(t).filter(function (x) { return x[k] === row[k] })[0]; if (r) Object.assign(r, row); else tbl(t).push(row); return Promise.resolve(row) },
      remove: function (t, m) { MEM[t] = tbl(t).filter(function (x) { return !match(x, m) }); return Promise.resolve() },
      rpc: function (n) { return Promise.resolve(n === 'tomolo_admin_stats' ? sampleStats() : n === 'tomolo_admin_calls' ? { today: 128, cap: 750, people: 21, homework: 3, reports: 34 } : n === 'tomolo_admin_learners' ? MEM.learners : n === 'tomolo_my_teacher_id' ? 1 : n === 'tomolo_my_students' ? [] : n === 'tomolo_my_money' ? MEM.money : n === 'tomolo_admin_teacher_money' ? MEM.teacher_money : n === 'tomolo_admin_payments' ? MEM.payments.filter(function (r) { return r.status === 'pending' }) : null) }
    };
  }
  var DB = null;
  function audit(action, target, detail) { if (preview) return; DB.insert('tomolo_audit', { user_id: me.user_id, action: action, target: String(target || '').slice(0, 120), detail: detail || {} }).then(null, function () {}) }
  function fail(e) { console.error(e); toast(preview ? 'Preview: ' + (e.message || e) : 'That didn’t save: ' + ((e && e.message) || 'please try again')) }
  function saved(t) { toast(preview ? 'Preview only: nothing was saved' : (t || 'Saved')) }

  /* ======================= sign in ======================= */
  var gate = $('#gate'), gbody = $('#gbody');
  function gateMsg(t, cls) { var m = $('.msg', gate); m.className = 'msg ' + (cls || ''); m.textContent = t }
  function showEmailStep() {
    gbody.innerHTML = '<div class="field"><label for="gEmail">Work email</label><input class="in" id="gEmail" type="email" autocomplete="email" inputmode="email" required placeholder="you@tomolo.app"></div>' +
      '<button class="btn acc wide" id="gSend">Email me a sign-in link</button><p class="msg" aria-live="polite"></p>';
    var send = $('#gSend'), em = $('#gEmail'); em.focus();
    em.addEventListener('keydown', function (e) { if (e.key === 'Enter') send.click() });
    send.onclick = function () {
      if (!em.checkValidity()) { gateMsg('Enter a valid email address.', 'bad'); return }
      send.disabled = true; gateMsg('Sending…');
      withTimeout(sb.auth.signInWithOtp({ email: em.value.trim(), options: { shouldCreateUser: true, emailRedirectTo: location.href.split('#')[0] } }), 9000)
        .then(function (r) { if (r.error) throw r.error; showCodeStep(em.value.trim()) }).catch(function (err) { send.disabled = false; offlineOr(err) });
    };
  }
  function showCodeStep(email) {
    gbody.innerHTML = '<p>We sent an email to <b>' + esc(email) + '</b>. Open the sign-in link in it, on this device and in this browser. Nothing there? Look in spam.</p>' +
      '<details style="margin:6px 0 14px;text-align:left"><summary style="cursor:pointer;min-height:44px;display:flex;align-items:center;justify-content:center">My email shows a code</summary><div class="field"><label for="gCode">Sign-in code</label><input class="in code" id="gCode" inputmode="numeric" autocomplete="one-time-code" maxlength="8" placeholder="••••••"></div>' +
      '<button class="btn acc wide" id="gVerify">Sign in</button></details><button class="link" id="gBack">Use a different email</button><p class="msg" aria-live="polite"></p>';
    var c = $('#gCode');
    $('#gBack').onclick = showEmailStep;
    $('#gVerify').onclick = function () {
      var v = c.value.replace(/\D/g, ''); if (v.length < 6) { gateMsg('Enter the code from the email.', 'bad'); return }
      gateMsg('Checking…'); sb.auth.verifyOtp({ email: email, token: v, type: 'email' }).then(function (r) { if (r.error) gateMsg('That code didn’t work. Check it, or ask for a new one.', 'bad') });
    };
    c.addEventListener('keydown', function (e) { if (e.key === 'Enter') $('#gVerify').click() });
  }
  function offlineOr(err) {
    var es = String(err) + ' ' + ((err && (err.name + ' ' + err.message + ' ' + err.status)) || '');
    if (/timeout|fetch|network|retryable|load failed/i.test(es) || (err && err.status === 0)) {
      gbody.innerHTML = '<p>The Tomolo database can’t be reached from this preview window. On your own domain, sign-in works normally.</p><button class="btn acc wide" id="gPrev">Explore with sample data</button><button class="link" id="gRetry">Try again</button>';
      $('#gPrev').onclick = startPreview; $('#gRetry').onclick = showEmailStep;
    } else gateMsg((err && err.message) || 'That didn’t work. Please try again.', 'bad');
  }
  function withTimeout(p, ms) { return Promise.race([p, new Promise(function (_, rej) { setTimeout(function () { rej('timeout') }, ms) })]) }
  function showClaim(user) {
    gbody.innerHTML = '<p>You’re signed in as <b>' + esc(user.email) + '</b>, but this account isn’t on the Tomolo team yet.</p>' +
      '<div class="field"><label for="gSetup">Setup code (first operator only)</label><input class="in code" id="gSetup" autocomplete="off" placeholder="XXXX-XXXX-XXXX" style="letter-spacing:.15em"></div>' +
      '<button class="btn acc wide" id="gClaim">Become the operator</button><p class="hint">Not the owner? Ask the operator to invite this email, then sign in again.</p><button class="link" id="gOut">Sign out</button><p class="msg" aria-live="polite"></p>';
    $('#gOut').onclick = function () { sb.auth.signOut().then(function () { location.reload() }) };
    $('#gClaim').onclick = function () {
      var v = $('#gSetup').value.trim().toUpperCase(); if (!v) return; gateMsg('Checking…');
      sb.rpc('tomolo_claim_operator', { p_code: v }).then(function (r) { if (r.error) { gateMsg(r.error.message, 'bad'); return } loadMe(user) });
    };
  }
  function loadMe(user) {
    sb.rpc('tomolo_accept_invite').then(function () {
      return sb.from('tomolo_staff').select('*').eq('user_id', user.id).maybeSingle();
    }).then(function (r) {
      if (!r || !r.data) return showClaim(user);
      if (!r.data.active) { gbody.innerHTML = '<p>This account has been paused. Ask the operator to turn it back on.</p>'; return }
      me = r.data; DB = live(); boot();
    }, function (e) { offlineOr(e) });
  }
  var TOUR = /[?&]tour=teacher/.test(location.search);
  function startPreview() {
    preview = true; MEM = sample(); DB = mem();
    me = TOUR ? { user_id: 'preview', email: 'teacher@preview', name: 'Sample teacher', role: 'teacher', pages: [] } : { user_id: 'preview', email: 'operator@preview', name: 'Preview operator', role: 'operator', pages: [] };
    boot();
  }

  /* ======================= shell ======================= */
  function can(p) { if (!me) return false; if (/^my/.test(p)) return preview || me.role === 'teacher'; if (p === 'payouts') p = 'payments'; if (me.role === 'operator') return true; if (me.role === 'supervisor') return p !== 'staff'; return p === 'dashboard' ? me.pages.length > 0 : me.pages.indexOf(p) > -1 }
  var counts = {};
  function boot() {
    gate.hidden = true; $('#app').hidden = false; $('#prevBar').hidden = !preview;
    var nav = '', groups = { dashboard: 'Today', learners: 'People', classes: 'Marketplace', mylessons: preview && me.role !== 'teacher' ? 'What teachers see' : 'Teaching', content: 'Product', staff: 'Admin' };
    PAGES.forEach(function (p) { if (!can(p[0])) return; if (groups[p[0]]) nav += '<div class="nav-g">' + groups[p[0]] + '</div>';
      nav += '<a class="nv" href="#' + p[0] + '" data-p="' + p[0] + '">' + icon(p[2]) + '<span>' + p[1] + '</span><span class="bd" hidden></span></a>' });
    $('#nav').innerHTML = nav;
    var nm = me.name || me.email.split('@')[0]; $('#meAv').textContent = nm.slice(0, 1).toUpperCase(); $('#meName').textContent = nm;
    $('#meRole').textContent = { operator: 'Operator · sees everything', supervisor: 'Supervisor', staff: 'Staff', teacher: 'Teacher' }[me.role];
    $('#signOut').onclick = function () { if (preview) return location.reload(); sb.auth.signOut().then(function () { location.reload() }) };
    $('#menuB').onclick = function () { $('.side').classList.toggle('on') };
    window.addEventListener('scroll', function () { $('.top').classList.toggle('scrolled', scrollY > 4) }, { passive: true });
    window.addEventListener('hashchange', route); refreshBadges(); route();
  }
  function refreshBadges() {
    if (can('payments')) DB.rpc('tomolo_admin_payments', { p_status: 'pending' }).then(function (r) { badge('payments', (r || []).length) }, function () {});
    if (can('mylessons')) DB.list('tomolo_bookings', { eq: [['status', 'requested']] }).then(function (r) { badge('mylessons', r.length) }, function () {});
    if (can('classes')) DB.list('tomolo_classes', { eq: [['status', 'pending']] }).then(function (r) { badge('classes', r.length) }, function () {});
    if (can('writing')) DB.list('tomolo_writing', { eq: [['status', 'waiting']], cols: 'id,status' }).then(function (r) { badge('writing', r.length) }, function () {});
    if (!can('dashboard')) return;
    DB.rpc('tomolo_admin_stats', { p_days: 30 }).then(function (s) { counts = s || {};
      badge('inquiries', counts.inquiries_new); badge('teachers', counts.teachers_applied); badge('reviews', counts.reviews_waiting) }, function () {});
  }
  function badge(p, n) { var b = $('.nv[data-p="' + p + '"] .bd'); if (b) { b.hidden = !n; b.textContent = n } }
  function route() {
    var p = (location.hash || '#dashboard').slice(1).split('/')[0]; if (!PAGE_NAME[p] || !can(p)) p = PAGES.filter(function (x) { return can(x[0]) })[0][0];
    $$('.nv').forEach(function (a) { a.toggleAttribute('aria-current', a.dataset.p === p); if (a.dataset.p === p) a.setAttribute('aria-current', 'page') });
    $('.side').classList.remove('on'); closeDrawer();
    $('#pTitle').textContent = PAGE_NAME[p]; $('#pSub').textContent = ''; $('#pAct').innerHTML = '';
    var v = $('#view'); v.innerHTML = '<div class="card"><div class="skel" style="width:40%"></div><br><div class="skel"></div><br><div class="skel" style="width:70%"></div></div>';
    document.title = PAGE_NAME[p] + ' · Tomolo Studio';
    (VIEWS[p] || function () {})(v);
  }

  /* drawer */
  var drawer = $('#drawer'), scrim = $('#scrim'), lastFocus = null;
  function openDrawer(title, meta, body, foot) {
    lastFocus = document.activeElement;
    drawer.innerHTML = '<div class="dhead"><div><h2>' + esc(title) + '</h2>' + (meta ? '<div class="m">' + meta + '</div>' : '') + '</div><button class="x" aria-label="Close">✕</button></div><div class="dbody">' + body + '</div>' + (foot ? '<div class="dfoot">' + foot + '</div>' : '');
    drawer.classList.add('on'); scrim.classList.add('on'); drawer.setAttribute('aria-hidden', 'false');
    $('.x', drawer).onclick = closeDrawer; setTimeout(function () { var f = $('input,select,textarea,button:not(.x)', drawer); (f || $('.x', drawer)).focus() }, 60);
  }
  function closeDrawer() { drawer.classList.remove('on'); scrim.classList.remove('on'); drawer.setAttribute('aria-hidden', 'true'); if (lastFocus) try { lastFocus.focus() } catch (e) {} }
  scrim.onclick = closeDrawer; document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && drawer.classList.contains('on')) closeDrawer() });

  /* ======================= views ======================= */
  var VIEWS = {};

  VIEWS.dashboard = function (v) {
    $('#pSub').textContent = 'Last 30 days';
    DB.rpc('tomolo_admin_stats', { p_days: 30 }).then(function (s) {
      var n = function (ok, p) { return ok ? p.then(function (r) { return (r || []).length }, function () { return 0 }) : Promise.resolve(0) };
      return Promise.all([n(can('payments'), DB.rpc('tomolo_admin_payments', { p_status: 'pending' })), n(can('classes'), DB.list('tomolo_classes', { eq: [['status', 'pending']] })), n(can('writing'), DB.list('tomolo_writing', { eq: [['status', 'waiting']], cols: 'id,status' }))]).then(function (x) { s.payments_pending = x[0]; s.classes_pending = x[1]; s.writing_waiting = x[2]; return s });
    }).then(function (s) {
      counts = s; var kp = function (label, n, note, tint) { return '<div class="card kpi" style="--tint:' + tint + '"><span>' + label + '</span><b>' + (n == null ? '—' : Number(n).toLocaleString()) + '</b><i>' + note + '</i></div>' };
      var conv = s.visitors ? Math.round(s.plans_made / s.visitors * 100) : 0;
      var todo = [['inquiries', 'New inquiries to answer', s.inquiries_new], ['payments', 'Payment slips to check', s.payments_pending], ['classes', 'Class offers to approve', s.classes_pending], ['teachers', 'Teacher applications to review', s.teachers_applied], ['reviews', 'Reviews waiting for approval', s.reviews_waiting], ['writing', 'Learners’ texts to correct', s.writing_waiting]]
        .filter(function (t) { return can(t[0]) }).map(function (t) { return '<a href="#' + t[0] + '" class="' + (t[2] ? '' : 'zero') + '">' + t[1] + '<b>' + (t[2] || 0) + '</b></a>' }).join('');
      var bl = s.by_lang || {}, mx = Math.max.apply(null, Object.keys(LANGS).map(function (k) { return bl[k] || 0 }).concat([1]));
      v.innerHTML = '<div class="grid k4">' + kp('Visitors', s.visitors, 'unique devices', '#EEF1FF') + kp('Plans made', s.plans_made, conv + '% of visitors', '#FFE8EF') + kp('Lessons finished', s.lessons_done, (s.active || 0) + ' active learners', '#E4F5EC') + kp('Tomolo Plus', s.plus_active, (s.checkout_starts || 0) + ' checkout starts', '#FFF3DC') + '</div>' +
        '<div class="grid k2" style="margin-top:16px"><div class="grid" style="align-content:start"><div class="card chart"><div class="hd"><h2>Visitors and lessons</h2><div class="legend"><span><i style="background:#2F49D1"></i>Visitors</span><span><i style="background:#B4355B"></i>Lessons</span></div></div>' + lineChart(s.daily || []) + '</div><div id="aiBox"></div></div>' +
        '<div class="grid" style="align-content:start"><div class="card"><h2>Needs you</h2><div class="todo">' + (todo || '<p class="hint">Nothing for your pages.</p>') + '</div></div>' +
        '<div class="card"><h2>Lessons by language</h2><div class="bars">' + Object.keys(LANGS).map(function (k) { var n = bl[k] || 0; return '<div><span>' + LANGS[k] + '</span><span class="t"><i style="width:' + (n / mx * 100) + '%"></i></span><b>' + n + '</b></div>' }).join('') + '</div></div></div></div>' +
        '<div class="grid k3" style="margin-top:16px">' + kp('Learners with an account', s.learners, (s.learners_new || 0) + ' new this month', '#F3EEFF') + kp('App installs', s.installs, 'from the browser', '#E8F7F0') + kp('Checkout starts', s.checkout_starts, 'people who opened a payment', '#FFF7DF') + '</div>';
      DB.rpc('tomolo_admin_calls').then(function (c) { if (!c || !v.isConnected) return; var d = document.createElement('div'), left = Math.max(0, c.cap - c.today); d.className = 'grid k3'; d.innerHTML = kp('Tomo replies today', c.today, left + ' of ' + c.cap + ' free ones left', c.today > c.cap * .73 ? '#FFE3E3' : '#E7EBFF') + kp('People talking', c.people, 'today, no names kept', '#F1ECFF') + kp('Homework calls', c.homework, 'this week, ' + (c.reports || 0) + ' report' + (c.reports === 1 ? '' : 's') + ' came back', '#E8F7F0'); var bx = document.getElementById('aiBox'); bx && bx.replaceChildren(d) }, function () {});
    }, function (e) { v.innerHTML = empty('lo_cup', 'Numbers aren’t available', 'Your role may not include the overview. ' + (e.message || '')) });
  };
  function lineChart(days) {
    if (!days.length) return '<p class="hint">No data yet.</p>';
    var W = 640, H = 220, P = 28, mx = Math.max.apply(null, days.map(function (d) { return Math.max(d.visitors, d.lessons) }).concat([4]));
    var x = function (i) { return P + i * (W - P * 2) / Math.max(days.length - 1, 1) }, y = function (n) { return H - P - n / mx * (H - P * 2) };
    var path = function (k) { return days.map(function (d, i) { return (i ? 'L' : 'M') + x(i).toFixed(1) + ' ' + y(d[k]).toFixed(1) }).join(' ') };
    var area = path('visitors') + ' L' + x(days.length - 1) + ' ' + (H - P) + ' L' + P + ' ' + (H - P) + 'Z';
    var grid = [0, .5, 1].map(function (f) { var yy = y(mx * f); return '<line x1="' + P + '" x2="' + (W - P) + '" y1="' + yy + '" y2="' + yy + '" stroke="#EEEAF2"/><text x="' + (P - 6) + '" y="' + (yy + 4) + '" font-size="11" text-anchor="end" fill="#666B86">' + Math.round(mx * f) + '</text>' }).join('');
    var lab = [0, Math.floor(days.length / 2), days.length - 1].map(function (i) { return '<text x="' + x(i) + '" y="' + (H - 6) + '" font-size="11" text-anchor="middle" fill="#666B86">' + days[i].day.slice(5).replace('-', '/') + '</text>' }).join('');
    return '<svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Daily visitors and lessons, last 30 days"><defs><linearGradient id="ga" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#2F49D1" stop-opacity=".18"/><stop offset="1" stop-color="#2F49D1" stop-opacity="0"/></linearGradient></defs>' + grid +
      '<path d="' + area + '" fill="url(#ga)"/><path d="' + path('visitors') + '" fill="none" stroke="#2F49D1" stroke-width="2.4" stroke-linejoin="round"/><path d="' + path('lessons') + '" fill="none" stroke="#B4355B" stroke-width="2.4" stroke-linejoin="round" stroke-dasharray="1 0"/>' + lab + '</svg>';
  }

  /* ---------- inquiries ---------- */
  var KINDS = { general: 'General', school: 'School', teacher: 'Teacher', partner: 'Partner', support: 'Support', plus: 'Tomolo Plus' };
  VIEWS.inquiries = function (v) {
    var st = 'new', q = '';
    DB.list('tomolo_inquiries', { order: ['created_at', false], limit: 500 }).then(function (rows) {
      function draw() {
        var c = { all: rows.length }; rows.forEach(function (r) { c[r.status] = (c[r.status] || 0) + 1 });
        var list = rows.filter(function (r) { return (st === 'all' || r.status === st) && (!q || (r.name + ' ' + r.email + ' ' + (r.org || '') + ' ' + r.message).toLowerCase().indexOf(q) > -1) });
        v.innerHTML = '<div class="toolbar"><div class="chips" role="group" aria-label="Status">' + ['new', 'open', 'won', 'closed', 'all'].map(function (s) { return '<button class="chip" data-s="' + s + '" aria-pressed="' + (s === st) + '">' + s.charAt(0).toUpperCase() + s.slice(1) + '<span class="n">' + (c[s] || 0) + '</span></button>' }).join('') + '</div><span class="grow"></span><input class="in search" type="search" placeholder="Search name, email or message" value="' + esc(q) + '" aria-label="Search inquiries"></div>' +
          (list.length ? '<div class="tblwrap"><table class="tbl"><thead><tr><th>From</th><th>Type</th><th class="hide-m">Message</th><th>Status</th><th class="hide-m">Received</th></tr></thead><tbody>' + list.map(function (r) {
            return '<tr data-id="' + r.id + '" tabindex="0"><td><div class="t1">' + esc(r.name) + '</div><div class="m">' + esc(r.org || r.email) + '</div></td><td>' + esc(KINDS[r.kind]) + (r.lang ? ' <span class="m">· ' + esc(LANGS[r.lang] || r.lang) + '</span>' : '') + '</td><td class="hide-m clip">' + esc(r.message) + '</td><td>' + pill(r.status) + '</td><td class="hide-m m">' + when(r.created_at) + '</td></tr>' }).join('') + '</tbody></table></div>'
            : empty('tomo_wave', st === 'new' ? 'Inbox zero' : 'Nothing here', st === 'new' ? 'New questions from the site land here.' : 'Try another status.'));
        $$('.chip', v).forEach(function (b) { b.onclick = function () { st = b.dataset.s; draw() } });
        var s = $('.search', v); s.oninput = function () { q = s.value.toLowerCase(); var pos = s.selectionStart; draw(); var n = $('.search', v); n.focus(); n.setSelectionRange(pos, pos) };
        rowsOpen(v, function (id) { openInquiry(rows.filter(function (r) { return r.id == id })[0], draw) });
      }
      draw();
    }, function (e) { v.innerHTML = empty('lo_cup', 'Couldn’t load inquiries', e.message || '') });
  };
  function rowsOpen(v, fn) { $$('tbody tr', v).forEach(function (tr) { tr.onclick = function () { fn(tr.dataset.id) }; tr.onkeydown = function (e) { if (e.key === 'Enter') fn(tr.dataset.id) } }) }
  function openInquiry(r, redraw) {
    openDrawer(r.name, esc(KINDS[r.kind]) + ' inquiry · ' + when(r.created_at),
      '<dl class="kv"><dt>Email</dt><dd><a href="mailto:' + esc(r.email) + '?subject=' + encodeURIComponent('Your Tomolo inquiry') + '">' + esc(r.email) + '</a></dd>' + (r.phone ? '<dt>Phone</dt><dd><a href="tel:' + esc(r.phone) + '">' + esc(r.phone) + '</a></dd>' : '') + (r.org ? '<dt>Organisation</dt><dd>' + esc(r.org) + '</dd>' : '') + (r.lang ? '<dt>Language</dt><dd>' + esc(LANGS[r.lang] || r.lang) + '</dd>' : '') + '</dl>' +
      '<div class="quote">' + esc(r.message) + '</div>' +
      '<div class="row2"><div class="field"><label for="iSt">Status</label><select class="in" id="iSt">' + ['new', 'open', 'won', 'closed'].map(function (s) { return '<option' + (s === r.status ? ' selected' : '') + '>' + s + '</option>' }).join('') + '</select></div>' +
      '<div class="field"><label>Owner</label><button class="btn soft" id="iMine" type="button">' + (r.assigned_to === me.user_id ? 'Assigned to you ✓' : 'Assign to me') + '</button></div></div>' +
      '<div class="field"><label for="iNotes">Team notes</label><textarea class="in" id="iNotes" placeholder="What happened, what’s next">' + esc(r.notes) + '</textarea></div>',
      (me.role === 'operator' ? '<button class="btn danger" id="iDel">Delete</button>' : '') + '<span class="grow"></span><a class="btn soft" href="mailto:' + esc(r.email) + '?subject=' + encodeURIComponent('Your Tomolo inquiry') + '">Reply by email</a><button class="btn acc" id="iSave">Save changes</button>');
    var mine = r.assigned_to;
    $('#iMine').onclick = function () { mine = me.user_id; this.textContent = 'Assigned to you ✓' };
    $('#iSave').onclick = function () {
      var patch = { status: $('#iSt').value, notes: $('#iNotes').value.slice(0, 4000), assigned_to: mine || null, updated_at: new Date().toISOString() };
      DB.update('tomolo_inquiries', { id: r.id }, patch).then(function () { Object.assign(r, patch); audit('inquiry.update', r.email, { status: patch.status }); saved(); closeDrawer(); redraw(); refreshBadges() }, fail);
    };
    var del = $('#iDel'); if (del) del.onclick = function () { if (!confirm('Delete this inquiry for good?')) return; DB.remove('tomolo_inquiries', { id: r.id }).then(function () { audit('inquiry.delete', r.email); saved('Deleted'); closeDrawer(); route() }, fail) };
  }

  /* ---------- learners ---------- */
  VIEWS.learners = function (v) {
    var q = '';
    function load() {
      DB.rpc('tomolo_admin_learners', { p_search: q, p_limit: 300 }).then(function (rows) {
        rows = (rows || []).filter(function (r) { return !q || (r.email || '').toLowerCase().indexOf(q.toLowerCase()) > -1 });
        $('#pSub').textContent = rows.length + ' shown';
        var body = rows.length ? '<div class="tblwrap"><table class="tbl"><thead><tr><th>Learner</th><th>Language</th><th class="hide-m">Goal</th><th>Days</th><th class="hide-m">Units</th><th class="hide-m">XP</th><th>Plus</th><th class="hide-m">Last active</th></tr></thead><tbody>' + rows.map(function (r) {
          var p = r.plan || {}, units = Object.keys(r.lessons || {}).reduce(function (n, k) { return n + ((r.lessons[k].done || []).length) }, 0), plus = r.plus_until && new Date(r.plus_until) > new Date();
          return '<tr data-id="' + esc(r.user_id) + '" tabindex="0"><td><div class="t1">' + esc(r.email) + '</div><div class="m">joined ' + when(r.joined) + '</div></td><td>' + esc(LANGS[p.lang] || '—') + '</td><td class="hide-m">' + esc(p.goal || '—') + (p.mins ? ' · ' + p.mins + ' min' : '') + '</td><td>' + ((p.days || []).length) + '</td><td class="hide-m">' + units + '</td><td class="hide-m">' + (r.xp || 0) + '</td><td>' + (plus ? pill('active', 'Plus') : '<span class="m">Free</span>') + '</td><td class="hide-m m">' + when(r.updated_at) + '</td></tr>' }).join('') + '</tbody></table></div>'
          : empty('tomo_book', 'No learners yet', 'Learners appear here once they sign in on the site to save their progress.');
        v.innerHTML = '<div class="toolbar"><input class="in search" type="search" placeholder="Search by email" value="' + esc(q) + '" aria-label="Search learners"><span class="grow"></span><span class="hint">Learners who never sign in stay anonymous and aren’t listed.</span></div>' + body;
        var s = $('.search', v), t; s.oninput = function () { clearTimeout(t); t = setTimeout(function () { q = s.value.trim(); load() }, 350) };
        rowsOpen(v, function (id) { openLearner(rows.filter(function (r) { return r.user_id === id })[0]) });
      }, function (e) { v.innerHTML = empty('lo_cup', 'Couldn’t load learners', e.message || '') });
    }
    load();
  };
  function openLearner(r) {
    var p = r.plan || {}, L = r.lessons || {};
    var prog = Object.keys(L).map(function (k) { return '<div><span>' + esc(LANGS[k] || k) + '</span><span class="t"><i style="width:' + ((L[k].done || []).length / (((window.TOMOLO_LESSONS || {})[k] || { units: [1, 1, 1, 1, 1, 1] }).units.length) * 100) + '%"></i></span><b>' + (L[k].done || []).length + '/' + (((window.TOMOLO_LESSONS || {})[k] || { units: [1, 1, 1, 1, 1, 1] }).units.length) + '</b></div>' }).join('');
    var plus = r.plus_until && new Date(r.plus_until) > new Date();
    openDrawer(r.email, 'Joined ' + when(r.joined) + ' · last active ' + when(r.updated_at),
      '<dl class="kv"><dt>Plan</dt><dd>' + esc(LANGS[p.lang] || 'Not set') + (p.goal ? ' for ' + esc(p.goal) : '') + (p.mins ? ', ' + p.mins + ' min a day' : '') + '</dd><dt>Days learned</dt><dd>' + ((p.days || []).length) + '</dd><dt>Words</dt><dd>' + (r.words_count || 0) + '</dd><dt>XP</dt><dd>' + (r.xp || 0) + '</dd><dt>Tomolo Plus</dt><dd>' + (plus ? 'Active until ' + new Date(r.plus_until).toLocaleDateString() : 'Not active') + '</dd></dl>' +
      (prog ? '<div class="card" style="box-shadow:none;background:#FAF9FC"><h2>Starter paths</h2><div class="bars">' + prog + '</div></div>' : '') +
      (can('fees') ? '<div class="field"><label>Give Tomolo Plus by hand</label><div class="chips"><button class="chip" data-d="30">30 days</button><button class="chip" data-d="365">1 year</button>' + (plus ? '<button class="chip" data-d="0">Remove</button>' : '') + '</div><p class="hint">For scholarships, partner students and refunds. It shows in the activity log.</p></div>' : ''),
      '<a class="btn soft" href="mailto:' + esc(r.email) + '">Email learner</a>');
    $$('[data-d]', drawer).forEach(function (b) { b.onclick = function () {
      var d = +b.dataset.d, done = function () { audit(d ? 'plus.grant' : 'plus.remove', r.email, { days: d }); saved(d ? 'Tomolo Plus given' : 'Tomolo Plus removed'); closeDrawer(); route() };
      if (!d) return DB.remove('tomolo_entitlements', { user_id: r.user_id, product: 'korean_plus' }).then(done, fail);
      DB.upsert('tomolo_entitlements', { user_id: r.user_id, product: 'korean_plus', source: 'manual:' + me.email, expires_at: new Date(Date.now() + d * 864e5).toISOString() }).then(function () { if (preview) r.plus_until = new Date(Date.now() + d * 864e5).toISOString(); done() }, fail);
    } });
  }

  /* ---------- teachers ---------- */
  VIEWS.teachers = function (v) {
    var st = 'applied';
    DB.list('tomolo_teachers', { order: ['created_at', false] }).then(function (rows) {
      function draw() {
        var c = {}; rows.forEach(function (r) { c[r.status] = (c[r.status] || 0) + 1 });
        var list = rows.filter(function (r) { return r.status === st });
        v.innerHTML = '<div class="toolbar"><div class="chips">' + ['applied', 'approved', 'paused', 'rejected'].map(function (s) { return '<button class="chip" data-s="' + s + '" aria-pressed="' + (s === st) + '">' + s.charAt(0).toUpperCase() + s.slice(1) + '<span class="n">' + (c[s] || 0) + '</span></button>' }).join('') + '</div><span class="grow"></span><button class="btn soft sm" id="tAdd">Add a teacher</button></div>' +
          (list.length ? '<div class="tblwrap"><table class="tbl"><thead><tr><th>Teacher</th><th>Languages</th><th class="hide-m">Rate</th><th>Status</th><th class="hide-m">Applied</th></tr></thead><tbody>' + list.map(function (r) {
            return '<tr data-id="' + r.id + '" tabindex="0"><td><div class="t1">' + esc(r.name) + '</div><div class="m">' + esc(r.email) + '</div></td><td>' + (r.languages || []).map(function (l) { return esc(LANGS[l] || l) }).join(', ') + '</td><td class="hide-m">' + (r.rate_usd ? '$' + r.rate_usd + '/h' : '—') + '</td><td>' + pill(r.status) + '</td><td class="hide-m m">' + when(r.created_at) + '</td></tr>' }).join('') + '</tbody></table></div>'
            : empty('lo_teacher', st === 'applied' ? 'No applications waiting' : 'No ' + st + ' teachers', 'Applications from “Teach on Tomolo” arrive here.'));
        $$('.chip', v).forEach(function (b) { b.onclick = function () { st = b.dataset.s; draw() } });
        $('#tAdd').onclick = function () { openTeacher(null, rows, draw) };
        rowsOpen(v, function (id) { openTeacher(rows.filter(function (r) { return r.id == id })[0], rows, draw) });
      }
      draw();
    }, function (e) { v.innerHTML = empty('lo_cup', 'Couldn’t load teachers', e.message || '') });
  };
  function langChecks(sel, name) { return '<div class="pages">' + Object.keys(LANGS).map(function (k) { return '<label class="check"><input type="checkbox" name="' + name + '" value="' + k + '"' + (sel.indexOf(k) > -1 ? ' checked' : '') + '>' + LANGS[k] + '</label>' }).join('') + '</div>' }
  function openTeacher(r, rows, redraw) {
    var isNew = !r; r = r || { name: '', email: '', phone: '', languages: [], bio: '', experience: '', rate_usd: '', status: 'applied', notes: '' };
    openDrawer(isNew ? 'Add a teacher' : r.name, isNew ? 'Fill in the evaluation before you approve' : 'Applied ' + when(r.created_at),
      '<div class="row2"><div class="field"><label for="tN">Name</label><input class="in" id="tN" value="' + esc(r.name) + '"></div><div class="field"><label for="tE">Email</label><input class="in" id="tE" type="email" value="' + esc(r.email) + '"></div></div>' +
      '<div class="row2"><div class="field"><label for="tP">Phone</label><input class="in" id="tP" value="' + esc(r.phone || '') + '"></div><div class="field"><label for="tR">Rate (USD per hour)</label><input class="in" id="tR" type="number" min="0" step="0.5" value="' + esc(r.rate_usd || '') + '"></div></div>' +
      '<div class="field"><label>Teaches</label>' + langChecks(r.languages || [], 'tl') + '</div>' +
      '<div class="field"><label for="tB">Short bio (shown to learners)</label><textarea class="in" id="tB" maxlength="1200">' + esc(r.bio) + '</textarea></div>' +
      (r.experience ? '<div class="field"><label>Experience they shared</label><div class="quote">' + esc(r.experience) + '</div></div>' : '') +
      '<div class="card" style="box-shadow:none;background:#FAF9FC"><h2>Evaluation</h2><div class="row2">' + [['language', 'Language level'], ['teaching', 'Teaching skill'], ['clarity', 'Clear and patient'], ['setup', 'Sound, camera, internet']].map(function (k) { return '<div class="field"><label for="ev' + k[0] + '">' + k[1] + '</label><select class="in" id="ev' + k[0] + '"><option value="">Not scored</option>' + [1, 2, 3, 4, 5].map(function (n) { return '<option value="' + n + '"' + ((r.eval || {})[k[0]] === n ? ' selected' : '') + '>' + n + ' of 5</option>' }).join('') + '</select></div>' }).join('') + '</div><label class="check"><input type="checkbox" id="evdemo"' + ((r.eval || {}).demo ? ' checked' : '') + '>Demo lesson seen</label><label class="check"><input type="checkbox" id="evid"' + ((r.eval || {}).id_checked ? ' checked' : '') + '>Identity and certificates checked</label></div>' +
      '<div class="row2"><div class="field"><label for="tS">Status</label><select class="in" id="tS">' + ['applied', 'approved', 'paused', 'rejected'].map(function (s) { return '<option' + (s === r.status ? ' selected' : '') + '>' + s + '</option>' }).join('') + '</select></div></div>' +
      '<div class="field"><label for="tNo">Team notes (private)</label><textarea class="in" id="tNo">' + esc(r.notes) + '</textarea></div>',
      (!isNew && r.id && !r.built && me.role === 'operator' ? '<button class="btn danger" id="tDel">Delete</button>' : '') + '<span class="grow"></span><button class="btn acc" id="tSave">' + (isNew ? 'Add teacher' : 'Save changes') + '</button>');
    $('#tSave').onclick = function () {
      var row = { name: $('#tN').value.trim(), email: $('#tE').value.trim(), phone: $('#tP').value.trim() || null, rate_usd: $('#tR').value ? +$('#tR').value : null,
        languages: $$('input[name=tl]:checked', drawer).map(function (x) { return x.value }), bio: $('#tB').value.trim(), status: $('#tS').value, notes: $('#tNo').value, eval: { demo: $('#evdemo').checked, id_checked: $('#evid').checked } };
      ['language', 'teaching', 'clarity', 'setup'].forEach(function (k) { if ($('#ev' + k).value) row.eval[k] = +$('#ev' + k).value });
      if (row.status === 'approved' && r.status !== 'approved' && !(row.eval.demo && row.eval.id_checked)) { toast('Tick the demo lesson and identity check before approving'); return }
      if (!row.name || row.email.indexOf('@') < 1) { toast('Add a name and a valid email'); return }
      var p = isNew ? DB.insert('tomolo_teachers', Object.assign({}, row, { status: 'applied', notes: '' })).then(function (n) { return DB.update('tomolo_teachers', { id: n.id }, { status: row.status, notes: row.notes, eval: row.eval }).then(function (u) { rows.unshift(u || Object.assign(n, row)) }) })
        : DB.update('tomolo_teachers', { id: r.id }, row).then(function () { Object.assign(r, row) });
      p.then(function () { audit(isNew ? 'teacher.add' : 'teacher.update', row.email, { status: row.status }); saved(); closeDrawer(); redraw(); refreshBadges() }, fail);
    };
    var d = $('#tDel'); if (d) d.onclick = function () { if (!confirm('Delete ' + r.name + '’s record?')) return; DB.remove('tomolo_teachers', { id: r.id }).then(function () { audit('teacher.delete', r.email); saved('Deleted'); closeDrawer(); route() }, fail) };
  }

  /* ---------- classes ---------- */
  var CST = { draft: 'Draft', pending: 'To approve', live: 'Open', full: 'Full', closed: 'Closed', rejected: 'Not accepted' }, CPL = { pending: 'new', live: 'live', full: 'open', closed: 'closed', rejected: 'rejected', draft: 'draft' };
  function money(c) { return [c.price_lkr != null ? 'Rs ' + Number(c.price_lkr).toLocaleString() : '', c.price_usd != null ? '$' + c.price_usd : ''].filter(Boolean).join(' · ') || 'No price' }
  VIEWS.classes = function (v) { var st = 'pending';
    Promise.all([DB.list('tomolo_classes', { order: ['created_at', false] }), can('teachers') ? DB.list('tomolo_teachers') : Promise.resolve([])]).then(function (x) { var rows = x[0], T = {}; x[1].forEach(function (t) { T[t.id] = t.name });
      (function draw() { var c = {}; rows.forEach(function (r) { c[r.status] = (c[r.status] || 0) + 1 }); var L = rows.filter(function (r) { return r.status === st });
        v.innerHTML = '<div class="toolbar"><div class="chips">' + ['pending', 'live', 'full', 'closed', 'rejected'].map(function (k) { return '<button class="chip" data-s="' + k + '" aria-pressed="' + (k === st) + '">' + CST[k] + '<span class="n">' + (c[k] || 0) + '</span></button>' }).join('') + '</div></div>' + (L.length ? '<div class="tblwrap"><table class="tbl"><thead><tr><th>Class</th><th>Teacher</th><th class="hide-m">Price</th><th class="hide-m">Seats</th><th>Status</th></tr></thead><tbody>' + L.map(function (r) { return '<tr data-id="' + r.id + '" tabindex="0"><td><div class="t1">' + esc(r.title) + '</div><div class="m">' + LANGS[r.lang] + ' · ' + esc(r.level) + '</div></td><td>' + esc(T[r.teacher_id] || 'Teacher ' + r.teacher_id) + '</td><td class="hide-m">' + money(r) + '</td><td class="hide-m">' + r.seats + '</td><td>' + pill(CPL[r.status], CST[r.status]) + '</td></tr>' }).join('') + '</tbody></table></div>' : empty('lo_teacher', 'Nothing here', 'Class offers from approved teachers arrive under “To approve”.'));
        $$('.chip', v).forEach(function (b) { b.onclick = function () { st = b.dataset.s; draw() } });
        rowsOpen(v, function (id) { var r = rows.filter(function (y) { return y.id == id })[0]; openClass(r, true, draw) }) })() }, function (e) { v.innerHTML = empty('lo_cup', 'Couldn’t load classes', e.message || '') }) };
  function openClass(r, staff, done, teacherId) { var isNew = !r; r = r || { title: '', lang: 'ja', level: 'Beginner', kind: 'group', description: '', price_lkr: null, price_usd: null, seats: 8, sessions: 8, schedule: '', starts_on: '', status: 'pending', review_note: '' };
    var locked = !staff && ['live', 'full', 'closed'].indexOf(r.status) > -1, fld = function (id, l, val, t, x) { return '<div class="field"><label for="' + id + '">' + l + '</label><input class="in" id="' + id + '" type="' + (t || 'text') + '" value="' + esc(val == null ? '' : val) + '" ' + (x || '') + '></div>' };
    openDrawer(isNew ? 'Offer a class' : r.title, isNew ? 'We check each offer before students see it' : CST[r.status], (r.review_note ? '<div class="quote"><b>Note from Tomolo</b><br>' + esc(r.review_note) + '</div>' : '') + (locked ? '<p class="hint">This class is open. Ask the Tomolo team to change it.</p>' : '') +
      fld('kT', 'Class name', r.title, 'text', 'maxlength="100"') + '<div class="row2"><div class="field"><label for="kL">Language</label><select class="in" id="kL">' + Object.keys(LANGS).map(function (k) { return '<option value="' + k + '"' + (k === r.lang ? ' selected' : '') + '>' + LANGS[k] + '</option>' }).join('') + '</select></div>' + fld('kV', 'Level', r.level, 'text', 'maxlength="40"') + '</div>' +
      '<div class="field"><label for="kD">What students will be able to do</label><textarea class="in" id="kD" maxlength="2000">' + esc(r.description) + '</textarea></div><div class="row2"><div class="field"><label for="kK">Format</label><select class="in" id="kK"><option value="group">Group</option><option value="one_to_one"' + (r.kind === 'one_to_one' ? ' selected' : '') + '>One to one</option></select></div>' + fld('kN', 'Number of lessons', r.sessions, 'number', 'min="1" max="200"') + '</div>' +
      '<div class="row2">' + fld('kR', 'Price in LKR', r.price_lkr, 'number', 'min="0"') + fld('kU', 'Price in USD', r.price_usd, 'number', 'min="0" step="0.01"') + '</div><div class="row2">' + fld('kS', 'Seats', r.seats, 'number', 'min="1" max="200"') + fld('kA', 'First lesson', r.starts_on, 'date') + '</div>' + fld('kW', 'Days and times', r.schedule, 'text', 'maxlength="200"') +
      (staff ? '<div class="row2"><div class="field"><label for="kX">Status</label><select class="in" id="kX">' + ['pending', 'live', 'full', 'closed', 'rejected'].map(function (k) { return '<option value="' + k + '"' + (k === r.status ? ' selected' : '') + '>' + CST[k] + '</option>' }).join('') + '</select></div></div><div class="field"><label for="kO">Note to the teacher</label><textarea class="in" id="kO" maxlength="1000">' + esc(r.review_note) + '</textarea></div>' : ''),
      '<span class="grow"></span>' + (locked ? '' : (staff && r.status === 'pending' ? '<button class="btn soft" id="kSave">Save</button><button class="btn acc" id="kOk">Approve and open</button>' : '<button class="btn acc" id="kSave">' + (staff ? 'Save changes' : 'Send for approval') + '</button>')));
    function save(force) { var n = function (i) { return $(i).value === '' ? null : +$(i).value }, row = { title: $('#kT').value.trim(), lang: $('#kL').value, level: $('#kV').value.trim() || 'Beginner', kind: $('#kK').value, description: $('#kD').value.trim(), price_lkr: n('#kR'), price_usd: n('#kU'), seats: n('#kS') || 1, sessions: n('#kN') || 1, schedule: $('#kW').value.trim(), starts_on: $('#kA').value || null, updated_at: new Date().toISOString() };
      if (staff) { row.status = force || $('#kX').value; row.review_note = $('#kO').value.trim() } else row.status = 'pending';
      if (row.title.length < 3) { toast('Give the class a name'); return } if (row.price_lkr == null && row.price_usd == null) { toast('Add a price in LKR or USD'); return }
      (isNew ? DB.insert('tomolo_classes', Object.assign({ teacher_id: teacherId }, row)) : DB.update('tomolo_classes', { id: r.id }, row)).then(function () { Object.assign(r, row); audit('class.' + (isNew ? 'add' : 'update'), row.title, { status: row.status }); saved(staff ? 'Saved' : 'Sent for approval'); closeDrawer(); done(); refreshBadges() }, fail) }
    var a = $('#kSave'); if (a) a.onclick = function () { save() }; a = $('#kOk'); if (a) a.onclick = function () { save('live') } }

  /* every currency a student can pay in: symbol, name, rounding step, starting rate to one US dollar */
  var CURS = { LKR: ['Rs ', 'Sri Lankan rupee'], USD: ['$', 'US dollar'], EUR: ['€', 'Euro', .1, 0.9375], GBP: ['£', 'British pound', .1, 0.7846], AUD: ['A$', 'Australian dollar', .1, 1.542], CAD: ['C$', 'Canadian dollar', .1, 1.4386], SGD: ['S$', 'Singapore dollar', .1, 1.3018], INR: ['₹', 'Indian rupee', 1, 92.81], AED: ['AED ', 'UAE dirham', .5, 3.6725], JPY: ['¥', 'Japanese yen', 10, 161.83], KRW: ['₩', 'South Korean won', 100, 1337.5] };
  function sym(c) { return (CURS[c] || [c + ' '])[0] }
  function curPrice(it, c, L) { if (c === 'LKR') return it.price_lkr; if (it.price_usd == null) return null; if (c === 'USD') return it.price_usd; var C = CURS[c]; return C ? +(Math.ceil(it.price_usd * (+(L[c] || {}).rate || C[3]) / C[2] - 1e-6) * C[2]).toFixed(2) : null }

  /* ---------- payments: check slips ---------- */
  VIEWS.payments = function (v) { var st = 'pending';
    (function load() { Promise.all([DB.rpc('tomolo_admin_payments', { p_status: st }), DB.list('tomolo_settings', {}), DB.list('tomolo_plans').catch(function () { return [] }), DB.list('tomolo_classes').catch(function () { return [] }), DB.rpc('tomolo_admin_payments', { p_status: 'accepted' })]).then(function (x) { var rows = x[0] || [], items = x[2].concat(x[3]), inc = {}, m0 = new Date(); m0.setDate(1); m0.setHours(0, 0, 0, 0); (preview ? MEM.payments.filter(function (r) { return r.status === 'accepted' }) : x[4] || []).forEach(function (r) { if (new Date(r.reviewed_at || r.created_at) >= m0) inc[r.currency] = (inc[r.currency] || 0) + +r.amount }); var SET = {}; x[1].forEach(function (y) { SET[y.key] = y.value || {} }); var M = SET.marketplace || {}, RL = (SET.currencies || {}).list || {}, rest = Object.keys(inc).filter(function (c) { return c !== 'LKR' && c !== 'USD' && inc[c] > 0 }), lab = { pending: 'To check', accepted: 'Accepted', denied: 'Denied' }, pc = { pending: 'new', accepted: 'live', denied: 'rejected' };
      if (preview) rows = MEM.payments.filter(function (r) { return r.status === st });
      v.innerHTML = '<div class="grid k3" style="margin-bottom:16px"><div class="card kpi" style="--tint:#E4F5EC"><span>Accepted this month, rupees</span><b>Rs ' + (inc.LKR || 0).toLocaleString() + '</b></div><div class="card kpi"><span>Accepted this month, dollars</span><b>$' + (inc.USD || 0).toLocaleString() + '</b>' + (rest.length ? '<small class="m">and ' + rest.map(function (c) { return sym(c) + inc[c].toLocaleString() }).join(', ') + '</small>' : '') + '</div><div class="card kpi" style="--tint:#FFF3DC"><span>' + (st === 'pending' ? 'Slips to check' : 'Shown below') + '</span><b>' + rows.length + '</b></div></div>' + (!M.account_no ? '<div class="card" style="margin-bottom:14px"><b>Add your bank details first.</b> <span class="hint">Students can’t pay by transfer until they are in Site settings.</span></div>' : '') + '<div class="toolbar"><div class="chips">' + ['pending', 'accepted', 'denied'].map(function (k) { return '<button class="chip" data-s="' + k + '" aria-pressed="' + (k === st) + '">' + lab[k] + '</button>' }).join('') + '</div></div>' + (rows.length ? '<div class="tblwrap"><table class="tbl"><thead><tr><th>From</th><th>For</th><th>Amount</th><th class="hide-m">Sent</th><th>Status</th></tr></thead><tbody>' + rows.map(function (r) { return '<tr data-id="' + r.id + '" tabindex="0"><td class="t1">' + esc(r.email) + '</td><td>' + esc(r.label || r.ref) + '</td><td><b>' + sym(r.currency) + Number(r.amount).toLocaleString() + '</b></td><td class="hide-m m">' + when(r.created_at) + '</td><td>' + pill(pc[r.status], lab[r.status]) + '</td></tr>' }).join('') + '</tbody></table></div>' : empty('lo_cheer', st === 'pending' ? 'No slips to check' : 'Nothing here', 'Bank slips that students upload wait here for you.'));
      $$('.chip', v).forEach(function (b) { b.onclick = function () { st = b.dataset.s; load() } });
      rowsOpen(v, function (id) { var r = rows.filter(function (y) { return y.id == id })[0], it = items.filter(function (y) { return String(y.id) === String(r.ref) && (r.purpose === 'plan') === ('period' in y) })[0], want = it ? curPrice(it, r.currency, RL) : null, code = ((r.slip_path || '').match(/TM-[A-Z2-9]{5}/) || [])[0], cut = r.purpose === 'class' ? (+M.commission_pct || 0) : 0, sy = sym(r.currency);
        openDrawer(sym(r.currency) + Number(r.amount).toLocaleString(), esc(r.email) + ' · ' + when(r.created_at), (want != null && +want !== +r.amount ? '<div class="quote" style="background:var(--bad-soft)"><b>The amount doesn’t match.</b> The price is ' + sy + Number(want).toLocaleString() + ', but this payment says ' + sy + Number(r.amount).toLocaleString() + '.</div>' : '') + '<dl class="kv"><dt>For</dt><dd>' + esc(r.label || r.ref) + '</dd>' + (want != null ? '<dt>List price</dt><dd>' + sy + Number(want).toLocaleString() + '</dd>' : '') + (code ? '<dt>Reference</dt><dd><b>' + code + '</b></dd>' : '') + (r.purpose === 'class' ? '<dt>Teacher gets</dt><dd>' + sy + (r.amount * (100 - cut) / 100).toLocaleString() + '</dd><dt>Tomolo keeps</dt><dd>' + sy + (r.amount * cut / 100).toLocaleString() + ' (' + cut + '%)</dd>' : '') + '</dl><div id="slipBox" class="quote">Loading the slip…</div><p class="hint">Before you accept: match the amount, date and reference with your real bank account. A slip photo alone can be edited or reused.</p>' + (r.status === 'pending' ? '<div class="field"><label for="yN">Note to the student (needed if you deny)</label><textarea class="in" id="yN" maxlength="600"></textarea></div>' : r.staff_note ? '<div class="quote">' + esc(r.staff_note) + '</div>' : ''),
          r.status === 'pending' ? '<button class="btn danger" id="yD">Deny</button><span class="grow"></span><button class="btn acc" id="yA">Money received: accept</button>' : '');
        if (preview || !r.slip_path) $('#slipBox').textContent = 'The slip photo shows here.'; else sb.storage.from('tomolo-slips').createSignedUrl(r.slip_path, 300).then(function (u) { var b = $('#slipBox'); if (!b) return; if (u.error) { b.textContent = 'The slip couldn’t be opened.'; return } b.innerHTML = (/\.pdf$/.test(r.slip_path) ? '' : '<img src="' + esc(u.data.signedUrl) + '" alt="Payment slip" style="max-width:100%;border-radius:10px">') + '<a href="' + esc(u.data.signedUrl) + '" target="_blank" rel="noopener">Open full size</a>' });
        function act(ok) { var n = $('#yN').value.trim(); if (!ok && !n) { toast('Tell the student why, so they can fix it'); return } DB.rpc('tomolo_review_payment', { p_id: r.id, p_accept: ok, p_note: n }).then(function () { if (preview) { r.status = ok ? 'accepted' : 'denied' } saved(ok ? 'Accepted. Their access is open.' : 'Denied'); closeDrawer(); load(); refreshBadges() }, fail) }
        if (r.status === 'pending') { $('#yA').onclick = function () { act(true) }; $('#yD').onclick = function () { act(false) } } }) }, function (e) { v.innerHTML = empty('lo_cup', 'Couldn’t load payments', e.message || '') }) })() };

  /* ---------- teacher's own pages ---------- */
  VIEWS.myclasses = function (v) { DB.rpc('tomolo_my_teacher_id').then(function (tid) { if (!tid) { v.innerHTML = empty('lo_teacher', 'Your teacher record isn’t linked yet', 'Ask the Tomolo team to link this email to your approved application.'); return }
    $('#pAct').innerHTML = '<button class="btn acc sm" id="ofr">Offer a class</button>'; $('#ofr').onclick = function () { openClass(null, false, route, tid) };
    return Promise.all([DB.list('tomolo_classes', { eq: [['teacher_id', tid]], order: ['created_at', false] }), DB.rpc('tomolo_my_students')]).then(function (x) { var S = x[1] || [];
      v.innerHTML = x[0].length ? '<div class="unit-grid">' + x[0].map(function (r) { return '<div class="card ucard" data-id="' + r.id + '" tabindex="0" role="button">' + pill(CPL[r.status], CST[r.status]) + '<div class="n">' + esc(r.title) + '</div><div class="m">' + money(r) + '</div><div>' + S.filter(function (y) { return y.class_id === r.id }).length + ' of ' + r.seats + ' students</div></div>' }).join('') + '</div>' + (S.length ? '<h2 style="margin:26px 0 10px;font-size:17px">Your students</h2><div class="card log">' + S.map(function (y) { return '<div><span>' + esc(y.class_title) + '</span><span>' + esc(y.email) + '</span></div>' }).join('') + '</div>' : '') : empty('lo_teacher', 'Offer your first class', 'Set the price, times and seats. We check it, then students can join.');
      $$('.ucard', v).forEach(function (c) { c.onclick = function () { openClass(x[0].filter(function (r) { return r.id == c.dataset.id })[0], false, route, tid) } }) }) }).catch(function (e) { v.innerHTML = empty('lo_cup', 'Couldn’t load your classes', e.message || '') }) };
  /* ---------- one-to-one lessons, as the teacher sees them ---------- */
  var DW = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'], BST = { requested: ['To answer', 'new'], accepted: ['Waiting for payment', 'open'], confirmed: ['Confirmed', 'live'], done: ['Finished', 'closed'], declined: ['Declined', 'rejected'], cancelled: ['Cancelled', 'rejected'], missed: ['Student didn’t come', 'closed'] };
  function cash(n, c) { return (c === 'LKR' ? 'Rs ' : '$') + Number(n || 0).toLocaleString(undefined, { maximumFractionDigits: c === 'LKR' ? 0 : 2 }) }
  function at(t) { return new Date(t).toLocaleDateString([], { weekday: 'short', day: 'numeric', month: 'short' }) + ', ' + new Date(t).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }) }
  function noTeacher(v) { v.innerHTML = empty('lo_teacher', 'Your teacher record isn’t linked yet', 'Ask the Tomolo team to link this email to your approved application.') }
  function setup(t, hours) { return [['Add your photo', !!t.photo_url, 'myprofile'], ['Write one line about your teaching', !!t.headline, 'myprofile'], ['Set your hours, price and lesson link', !!t.takes_bookings, 'myhours']] }
  VIEWS.mylessons = function (v) { DB.rpc('tomolo_my_teacher_id').then(function (tid) { if (!tid) return noTeacher(v);
    return Promise.all([DB.list('tomolo_bookings', { eq: [['teacher_id', tid]], order: ['starts_at', true] }), DB.list('tomolo_teachers', { eq: [['id', tid]] }), DB.list('tomolo_lesson_notes')]).then(function (x) { var L = x[0], t = x[1][0] || {}, N = {}; x[2].forEach(function (n) { N[n.booking_id] = n }); var now = Date.now(), end = function (b) { return new Date(b.starts_at).getTime() + b.minutes * 6e4 },
      ask = L.filter(function (b) { return b.status === 'requested' && new Date(b.starts_at) > now }), write = L.filter(function (b) { return b.status === 'confirmed' && new Date(b.starts_at) < now }), next = L.filter(function (b) { return /accepted|confirmed/.test(b.status) && new Date(b.starts_at) >= now }), old = L.filter(function (b) { return ask.concat(write, next).indexOf(b) < 0 }).reverse().slice(0, 40), todo = setup(t).filter(function (s) { return !s[1] });
      function card(b) { var s = BST[b.status]; return '<div class="card bkc"><div class="bkh"><div><b>' + esc(b.student_name) + '</b><span>' + at(b.starts_at) + ' · ' + b.minutes + ' min · ' + LANGS[b.lang] + '</span></div>' + pill(s[1], s[0]) + '</div>' + (b.goal ? '<p class="quote">' + esc(b.goal) + '</p>' : '') + (b.problem ? '<p class="hint">Note: ' + esc(b.problem) + '</p>' : '') + (N[b.id] ? '<p class="hint">' + esc(N[b.id].summary) + '</p>' : '') +
        (b.status === 'requested' && new Date(b.starts_at) > now ? '<div class="bka"><button class="btn acc sm" data-yes="' + b.id + '">Accept</button><button class="btn soft sm" data-no="' + b.id + '">Can’t do it</button></div>' : write.indexOf(b) > -1 || (b.status === 'done' && now - end(b) < 6e8) ? '<div class="bka"><button class="btn ' + (b.status === 'done' ? 'soft' : 'acc') + ' sm" data-note="' + b.id + '">' + (b.status === 'done' ? 'Edit the note' : 'Write the lesson note') + '</button></div>' : next.indexOf(b) > -1 ? '<div class="bka">' + (b.status === 'confirmed' && t.meeting_url ? '<a class="btn acc sm" target="_blank" rel="noopener" href="' + esc(t.meeting_url) + '">Open the lesson</a>' : '') + '<button class="btn ghost sm" data-can="' + b.id + '">Cancel</button></div>' : '') + '</div>' }
      function sec(h, a, e) { return a.length || e ? '<h2 class="bks">' + h + (a.length ? ' <span class="n">' + a.length + '</span>' : '') + '</h2>' + (a.length ? '<div class="unit-grid bkg">' + a.map(card).join('') + '</div>' : '<p class="hint">' + e + '</p>') : '' }
      v.innerHTML = (todo.length ? '<div class="card bkt"><b>Before students can book you</b>' + todo.map(function (s) { return '<a href="#' + s[2] + '">' + s[0] + '</a>' }).join('') + '</div>' : '') + sec('To answer', ask, todo.length ? '' : 'No new requests. Share your link from My earnings to invite students.') + sec('Write up', write) + sec('Coming up', next, L.length ? 'Nothing booked yet.' : '') + sec('Earlier', old);
      var find = function (b, k) { return L.filter(function (y) { return String(y.id) === b.dataset[k] })[0] };
      $$('[data-yes]', v).forEach(function (b) { b.onclick = function () { reply(find(b, 'yes'), true) } }); $$('[data-no]', v).forEach(function (b) { b.onclick = function () { reply(find(b, 'no'), false) } });
      $$('[data-can]', v).forEach(function (b) { b.onclick = function () { var y = find(b, 'can'); openDrawer('Cancel this lesson?', esc(y.student_name) + ' · ' + at(y.starts_at), '<p>The student sees this straight away. If they have paid, our team refunds them or moves the lesson, and you aren’t paid for it.</p><div class="field"><label for="cW">Why?</label><textarea class="in" id="cW" maxlength="600"></textarea></div>', '<span class="grow"></span><button class="btn danger" id="cY">Cancel the lesson</button>'); $('#cY').onclick = function () { DB.rpc('tomolo_cancel_booking', { p_id: y.id, p_why: $('#cW').value }).then(function () { if (preview) y.status = 'cancelled'; saved('Cancelled'); closeDrawer(); route() }, fail) } } });
      $$('[data-note]', v).forEach(function (b) { b.onclick = function () { write_(find(b, 'note')) } });
      function reply(y, ok) { openDrawer(ok ? 'Accept ' + y.student_name : 'Decline ' + y.student_name, at(y.starts_at) + ' · ' + y.minutes + ' min', '<div class="field"><label for="rR">' + (ok ? 'A line for the student (optional)' : 'Suggest another time, or say why') + '</label><textarea class="in" id="rR" rows="3" maxlength="400"></textarea></div>' + (ok ? '<p class="hint">' + (+y.price_lkr || +y.price_usd ? 'They have a day to pay. You’ll see “Confirmed” when the money is checked, and they get your lesson link then.' : 'This trial is free, so it’s confirmed at once and they get your lesson link.') + '</p>' : ''), '<span class="grow"></span><button class="btn acc" id="rG">' + (ok ? 'Accept' : 'Decline') + '</button>'); $('#rG').onclick = function () { DB.rpc('tomolo_answer_booking', { p_id: y.id, p_accept: ok, p_reply: $('#rR').value.trim() }).then(function (st) { if (preview) y.status = ok ? 'accepted' : 'declined'; saved(ok ? 'Accepted' : 'Declined'); closeDrawer(); route() }, fail) } }
      function write_(y) { var n = N[y.id] || { summary: '', words: [], homework: '' }; openDrawer('Lesson note for ' + y.student_name, at(y.starts_at), '<p class="hint">Two minutes now. The words go into the student’s own review, so they come to the next lesson remembering them.</p><div class="field"><label for="nS">What you did, and what went well</label><textarea class="in" id="nS" rows="3" maxlength="1200">' + esc(n.summary) + '</textarea></div><div class="field"><label for="nW">Words to remember, one on each line</label><textarea class="in" id="nW" rows="5" lang="' + y.lang + '" placeholder="커피 = coffee">' + esc((n.words || []).map(function (w) { return w[0] + ' = ' + w[1] }).join('\n')) + '</textarea></div><div class="field"><label for="nH">Before next time (optional)</label><input class="in" id="nH" maxlength="600" value="' + esc(n.homework) + '"></div>', (y.status === 'confirmed' ? '<button class="btn ghost" id="nN">Student didn’t come</button>' : '') + '<span class="grow"></span><button class="btn acc" id="nG">Send the note</button>');
        function fin(came) { var words = $('#nW').value.split('\n').map(function (l) { var p = l.split(/\s*[=：:]\s*/); return [p[0].trim(), (p[1] || '').trim()] }).filter(function (w) { return w[0] }).slice(0, 20), sum = $('#nS').value.trim(); if (came && !sum) { toast('Write one line about the lesson'); return } DB.rpc('tomolo_finish_booking', { p_id: y.id, p_came: came, p_summary: sum, p_words: words, p_homework: $('#nH').value.trim() }).then(function () { if (preview) y.status = came ? 'done' : 'missed'; saved(came ? 'Note sent' : 'Marked as missed'); closeDrawer(); route() }, fail) }
        $('#nG').onclick = function () { fin(true) }; var nn = $('#nN'); if (nn) nn.onclick = function () { fin(false) } } }) }).catch(function (e) { v.innerHTML = empty('lo_cup', 'Couldn’t load your lessons', e.message || '') }) };
  VIEWS.myhours = function (v) { DB.rpc('tomolo_my_teacher_id').then(function (tid) { if (!tid) return noTeacher(v);
    return Promise.all([DB.list('tomolo_teachers', { eq: [['id', tid]] }), DB.list('tomolo_hours', { eq: [['teacher_id', tid]] })]).then(function (x) { var t = x[0][0] || {}, on = {}, h0 = 6, h1 = 23; x[1].forEach(function (h) { for (var m = h.from_min; m < h.to_min; m += 60) on[h.weekday + '-' + Math.floor(m / 60)] = 1 }); var order = [1, 2, 3, 4, 5, 6, 0], zones = []; try { zones = Intl.supportedValuesOf('timeZone') } catch (e) {} var tz = t.tz || 'Asia/Colombo'; if (zones.indexOf(tz) < 0) zones.unshift(tz);
      function num(id, l, val, ph, step) { return '<div class="field"><label for="' + id + '">' + l + '</label><input class="in" id="' + id + '" type="number" min="0" step="' + step + '" value="' + (val == null ? '' : val) + '" placeholder="' + ph + '"></div>' }
      v.innerHTML = '<div class="grid k2 bkw"><div class="card"><h2>When you teach</h2><p class="hint">Tap an hour to open or close it. Students see these in their own time zone.</p><div class="hg" role="group" aria-label="Weekly hours"><span></span>' + order.map(function (d) { return '<b>' + DW[d].slice(0, 3) + '</b>' }).join('') + (function () { var o = ''; for (var h = h0; h < h1; h++) o += '<i>' + h + ':00</i>' + order.map(function (d) { return '<button type="button" data-h="' + d + '-' + h + '" aria-pressed="' + !!on[d + '-' + h] + '" aria-label="' + DW[d] + ' ' + h + ':00"></button>' }).join(''); return o })() + '</div></div>' +
        '<div class="card" style="display:grid;gap:14px;align-content:start"><h2>Price and place</h2><div class="field"><label for="hZ">Your time zone</label><select class="in" id="hZ">' + zones.map(function (z) { return '<option' + (z === tz ? ' selected' : '') + '>' + z + '</option>' }).join('') + '</select></div><div class="field"><label for="hM">Lesson link</label><input class="in" id="hM" type="url" value="' + esc(t.meeting_url || '') + '" placeholder="https:// your Zoom or Google Meet room"><span class="hint">Only students with a confirmed lesson see it.</span></div><div class="row2">' + num('hU', '60 minutes, in USD', t.rate_usd, '10', '0.5') + num('hL', '60 minutes, in rupees', t.rate_lkr, '3000', '1') + '</div><div class="row2">' + num('hTu', 'Trial, 30 minutes, in USD', t.trial_usd, '0', '0.5') + num('hTl', 'Trial, 30 minutes, in rupees', t.trial_lkr, '0', '1') + '</div><p class="hint">0 makes the trial free. Leave both empty if you don’t give trials. We take nothing from a trial you charge for.</p><label class="check"><input type="checkbox" id="hO"' + (t.takes_bookings ? ' checked' : '') + '>Students can book me</label><button class="btn acc" id="hS">Save</button></div></div>';
      var grid = $('.hg', v), paint = null; function set(b, val) { if (val) on[b.dataset.h] = 1; else delete on[b.dataset.h]; b.setAttribute('aria-pressed', !!val) }
      grid.addEventListener('click', function (e) { var b = e.target.closest('[data-h]'); if (b && !b._d) set(b, !on[b.dataset.h]); if (b) b._d = 0 });
      grid.addEventListener('mousedown', function (e) { var b = e.target.closest('[data-h]'); if (b) { paint = !on[b.dataset.h]; set(b, paint); b._d = 1 } }); grid.addEventListener('mouseover', function (e) { var b = e.target.closest('[data-h]'); if (b && paint !== null && e.buttons === 1) set(b, paint); else if (!e.buttons) paint = null }); addEventListener('mouseup', function () { paint = null });
      $('#hS').onclick = function () { var H = [], n = function (i) { return $(i).value === '' ? null : +$(i).value }; for (var d = 0; d < 7; d++) { var s = null; for (var h = h0; h <= h1; h++) { if (on[d + '-' + h] && h < h1) { if (s == null) s = h } else if (s != null) { H.push([d, s * 60, h * 60]); s = null } } }
        DB.rpc('tomolo_save_hours', { p_open: $('#hO').checked, p_tz: $('#hZ').value, p_meeting: $('#hM').value.trim(), p_rate_usd: n('#hU'), p_rate_lkr: n('#hL'), p_trial_usd: n('#hTu'), p_trial_lkr: n('#hTl'), p_hours: H }).then(function () { saved($('#hO').checked ? 'Saved. Students can book you.' : 'Saved. Bookings are closed.') }, fail) } }) }).catch(function (e) { v.innerHTML = empty('lo_cup', 'Couldn’t load your hours', e.message || '') }) };
  VIEWS.mymoney = function (v) { Promise.all([DB.rpc('tomolo_my_teacher_id'), DB.rpc('tomolo_my_money')]).then(function (x) { var tid = x[0], m = x[1]; if (!tid || !m) return noTeacher(v); var T = m.totals || {}, cs = ['LKR', 'USD'].filter(function (c) { return T[c] && (T[c].earned || T[c].paid) }); if (!cs.length) cs = ['USD']; var link = location.href.replace(/[^/]*$/, '') + 'teacher.html?from=link#' + tid;
      v.innerHTML = '<div class="card bkl"><div><h2>Your own link</h2><p>Students who come through it count as yours, and we take a smaller share of what they pay you. Put it on your page, your card or your WhatsApp status.</p></div><div class="bka"><button class="btn acc" id="mC">Copy my link</button><span class="hint">' + (+m.own_students || 0) + ' students so far</span></div></div>' + cs.map(function (c) { var t = T[c] || {}; return '<div class="grid k3" style="margin:16px 0">' + [['Ready to be paid', t.ready, '#E4F5EC'], ['On its way', t.coming, '#EEF1FF'], ['Paid to you so far', t.paid, '#FFF3DC']].map(function (k) { return '<div class="card kpi" style="--tint:' + k[2] + '"><span>' + k[0] + '</span><b>' + cash(k[1], c) + '</b></div>' }).join('') + '</div>' + (t.held ? '<p class="hint">' + cash(t.held, c) + ' is on hold while we settle a cancelled or reported lesson.</p>' : '') }).join('') +
        (m.rows.length ? '<h2 class="bks">Every payment</h2><div class="tblwrap"><table class="tbl"><thead><tr><th>For</th><th>Student paid</th><th>Our share</th><th>You get</th><th class="hide-m">When</th></tr></thead><tbody>' + m.rows.map(function (r) { return '<tr style="cursor:default"><td class="t1">' + esc(r.label) + (r.own_student ? '<div class="m">Your own student</div>' : '') + '</td><td>' + cash(r.gross, r.currency) + '</td><td>' + r.fee_pct + '%</td><td><b>' + cash(r.net, r.currency) + '</b></td><td class="hide-m m">' + (r.held ? 'On hold' : new Date(r.ready_at) > new Date() ? 'Ready ' + new Date(r.ready_at).toLocaleDateString([], { day: 'numeric', month: 'short' }) : 'Ready') + '</td></tr>' }).join('') + '</tbody></table></div>' : empty('lo_cheer', 'Nothing earned yet', 'Your first paid lesson shows here with every number: what the student paid, our share and yours.')) +
        (m.payouts.length ? '<h2 class="bks">Money we sent you</h2><div class="card log">' + m.payouts.map(function (p) { return '<div><span>' + new Date(p.created_at).toLocaleDateString() + '</span><span><b>' + cash(p.amount, p.currency) + '</b> ' + esc(p.note) + '</span></div>' }).join('') + '</div>' : '') + '<p class="hint" style="margin-top:14px">One-to-one lessons are ready three days after the lesson, classes seven days after they start.</p>';
      $('#mC').onclick = function () { (navigator.clipboard ? navigator.clipboard.writeText(link) : Promise.reject()).then(function () { toast('Link copied') }, function () { prompt('Copy your link:', link) }) } }).catch(function (e) { v.innerHTML = empty('lo_cup', 'Couldn’t load your earnings', e.message || '') }) };
  /* ---------- our team pays the teachers ---------- */
  VIEWS.payouts = function (v) { Promise.all([DB.rpc('tomolo_admin_teacher_money'), DB.list('tomolo_earnings', { eq: [['held', true]] }), DB.list('tomolo_bookings').catch(function () { return [] })]).then(function (x) { var L = x[0] || [], H = x[1] || [], B = {}; x[2].forEach(function (b) { B[b.id] = b });
      v.innerHTML = (H.length ? '<h2 class="bks">On hold: decide who gets the money</h2><div class="unit-grid bkg">' + H.map(function (h) { var b = B[h.booking_id] || {}; return '<div class="card bkc"><div class="bkh"><div><b>' + esc(h.label) + '</b><span>' + cash(h.gross, h.currency) + ' paid' + (b.starts_at ? ' · ' + at(b.starts_at) : '') + '</span></div>' + pill('new', b.status === 'cancelled' ? 'Cancelled by ' + (b.cancelled_by || 'student') : 'Reported') + '</div>' + (b.problem ? '<p class="quote">' + esc(b.problem) + '</p>' : '') + '<div class="bka"><button class="btn soft sm" data-set="1" data-b="' + h.booking_id + '">Pay the teacher</button><button class="btn danger sm" data-set="" data-b="' + h.booking_id + '">I refunded the student</button></div></div>' }).join('') + '</div>' : '') +
        (L.length ? '<h2 class="bks">Teachers</h2><div class="tblwrap"><table class="tbl"><thead><tr><th>Teacher</th><th>Ready to pay</th><th class="hide-m">On its way</th><th class="hide-m">Paid so far</th><th></th></tr></thead><tbody>' + L.map(function (r, i) { return '<tr style="cursor:default"><td class="t1">' + esc(r.name) + '</td><td><b>' + cash(r.ready, r.currency) + '</b></td><td class="hide-m m">' + cash(r.coming, r.currency) + '</td><td class="hide-m m">' + cash(r.paid, r.currency) + '</td><td>' + (+r.ready > 0 ? '<button class="btn acc sm" data-pay="' + i + '">Record a payout</button>' : '') + '</td></tr>' }).join('') + '</tbody></table></div><p class="hint" style="margin-top:12px">This page keeps the record. Send the money from your bank first, then write the reference here.</p>' : empty('lo_cheer', 'No teacher is owed anything', 'When you accept a payment for a class or a lesson, the teacher’s share shows here.'));
      $$('[data-pay]', v).forEach(function (b) { b.onclick = function () { var r = L[+b.dataset.pay]; openDrawer('Pay ' + r.name, cash(r.ready, r.currency) + ' ready', '<div class="field"><label for="oA">Amount sent, ' + r.currency + '</label><input class="in" id="oA" type="number" min="0" step="0.01" max="' + r.ready + '" value="' + r.ready + '"></div><div class="field"><label for="oN">Bank reference</label><input class="in" id="oN" maxlength="300"></div>', '<span class="grow"></span><button class="btn acc" id="oG">I sent this money</button>'); $('#oG').onclick = function () { DB.rpc('tomolo_record_payout', { p_teacher: r.teacher_id, p_amount: +$('#oA').value, p_currency: r.currency, p_note: $('#oN').value.trim() }).then(function () { saved('Payout recorded'); closeDrawer(); route() }, fail) } } });
      $$('[data-set]', v).forEach(function (b) { b.onclick = function () { if (!b._s) { b._s = 1; b.dataset.o = b.textContent; b.textContent = 'Sure?'; setTimeout(function () { b._s = 0; b.textContent = b.dataset.o }, 4000); return } DB.rpc('tomolo_settle_booking', { p_id: +b.dataset.b, p_pay_teacher: !!b.dataset.set }).then(function () { saved('Settled'); route() }, fail) } }) }, function (e) { v.innerHTML = empty('lo_cup', 'Couldn’t load teacher payments', e.message || '') }) };
  VIEWS.myprofile = function (v) { DB.list('tomolo_teachers', { eq: [['user_id', me.user_id]] }).then(function (x) { var t = x[0]; if (!t) { v.innerHTML = empty('lo_teacher', 'Your teacher record isn’t linked yet', 'Ask the Tomolo team to link this email.'); return } var url = t.photo_url;
    v.innerHTML = '<div class="card" style="max-width:640px;display:grid;gap:14px"><div style="display:flex;gap:16px;align-items:center"><img id="fI" alt="Your photo" src="' + esc(url || 'img/tomolo/lo_teacher.webp') + '" style="width:96px;height:96px;border-radius:50%;object-fit:cover"><div class="field"><label for="fP">Your photo</label><input id="fP" type="file" accept="image/jpeg,image/png,image/webp"></div></div><div class="field"><label for="fH">One line about your teaching</label><input class="in" id="fH" maxlength="120" value="' + esc(t.headline) + '"></div><div class="field"><label for="fB">About you</label><textarea class="in" id="fB" rows="6" maxlength="1200">' + esc(t.bio) + '</textarea></div><div class="row2"><div class="field"><label for="fC">Country</label><input class="in" id="fC" maxlength="60" value="' + esc(t.country || '') + '"></div><div class="field"><label for="fR">One-to-one rate, USD an hour</label><input class="in" id="fR" type="number" min="0" step="0.5" value="' + esc(t.rate_usd || '') + '"></div></div><div><button class="btn acc" id="fS">Save my profile</button></div></div>';
    $('#fP').onchange = function () { var f = this.files[0]; if (!f) return; if (f.size > 2097152) { toast('Use a photo under 2 MB'); return } var path = me.user_id + '/' + Date.now() + '.' + f.type.split('/')[1]; sb.storage.from('tomolo-photos').upload(path, f, { contentType: f.type }).then(function (r) { if (r.error) return fail(r.error); url = sb.storage.from('tomolo-photos').getPublicUrl(path).data.publicUrl; $('#fI').src = url; toast('Photo added. Save your profile to use it.') }) };
    $('#fS').onclick = function () { DB.rpc('tomolo_update_my_profile', { p_headline: $('#fH').value, p_bio: $('#fB').value, p_photo_url: url || null, p_country: $('#fC').value, p_rate: $('#fR').value ? +$('#fR').value : null }).then(function () { saved('Your profile is updated') }, fail) } }, function (e) { v.innerHTML = empty('lo_cup', 'Couldn’t load your profile', e.message || '') }) };

  /* ---------- content: lessons and notices ---------- */
  VIEWS.content = function (v) {
    var tab = (location.hash.split('/')[1]) || 'ko';
    $('#pAct').innerHTML = '<button class="btn acc sm" id="cNew">' + (tab === 'notices' ? 'New notice' : 'New unit') + '</button>';
    var tabs = '<div class="toolbar"><div class="chips">' + Object.keys(LANGS).map(function (k) { return '<button class="chip" data-t="' + k + '" aria-pressed="' + (k === tab) + '">' + LANGS[k] + '</button>' }).join('') + '<button class="chip" data-t="notices" aria-pressed="' + (tab === 'notices') + '">Notices</button></div><span class="grow"></span><span class="hint">Open a built-in unit to change it. Your version replaces it on the site.</span></div>';
    function bindTabs() { $$('[data-t]', v).forEach(function (b) { b.onclick = function () { location.hash = 'content/' + b.dataset.t } }) }
    if (tab === 'notices') {
      DB.list('tomolo_notices', { order: ['created_at', false] }).then(function (rows) {
        v.innerHTML = tabs + (rows.length ? '<div class="tblwrap"><table class="tbl"><thead><tr><th>Notice</th><th>Where</th><th>Status</th><th class="hide-m">Shows</th></tr></thead><tbody>' + rows.map(function (r) {
          return '<tr data-id="' + r.id + '" tabindex="0"><td><div class="t1">' + esc(r.title) + '</div><div class="m clip">' + esc(r.body) + '</div></td><td>' + (r.placement === 'banner' ? 'Top banner' : 'News') + '</td><td>' + pill(r.published ? 'live' : 'draft', r.published ? 'Live' : 'Draft') + '</td><td class="hide-m m">' + (r.starts_at ? new Date(r.starts_at).toLocaleDateString() : 'Now') + ' → ' + (r.ends_at ? new Date(r.ends_at).toLocaleDateString() : 'no end') + '</td></tr>' }).join('') + '</tbody></table></div>'
          : empty('lo_phone', 'No notices yet', 'Put a short banner across the top of the site: an event, a new course, a holiday break.'));
        bindTabs(); $('#cNew').onclick = function () { openNotice(null) }; rowsOpen(v, function (id) { openNotice(rows.filter(function (r) { return r.id == id })[0]) });
      }, function (e) { v.innerHTML = tabs + empty('lo_cup', 'Couldn’t load notices', e.message || ''); bindTabs() });
      return;
    }
    DB.list('tomolo_lessons', { eq: [['lang', tab]], order: ['unit', true] }).then(function (rows) {
      /* the site ships with built-in lessons; a unit saved here by your team replaces that one */
      var base = ((window.TOMOLO_LESSONS || {})[tab] || { units: [] }).units; rows = base.map(function (u, i) { var x = rows.filter(function (y) { return y.unit === i + 1 })[0]; return x && (x.updated_by || preview) ? x : { id: x ? x.id : null, unit: i + 1, title: u.t, en: u.en, tip: u.tip || '', theme: u.theme || '', can: u.can || '', words: u.words, sentences: u.sentences, published: true, built: true } }).concat(rows.filter(function (y) { return y.unit > base.length }));
      v.innerHTML = tabs + (rows.length ? '<div class="unit-grid">' + rows.map(function (r) {
        return '<div class="card ucard" data-id="' + r.unit + '" tabindex="0" role="button"><div style="display:flex;justify-content:space-between;align-items:center"><span class="m">Unit ' + r.unit + '</span>' + pill(r.published ? 'live' : 'draft', r.built ? 'Built in' : r.published ? 'Live' : 'Draft') + '</div><div class="n" lang="' + tab + '">' + esc(r.title) + '</div><div>' + esc(r.en) + '</div><div class="m">' + (r.words || []).length + ' words · ' + (r.sentences || []).length + ' sentences' + (r.built ? '' : ' · edited ' + when(r.updated_at)) + '</div></div>' }).join('') + '</div>'
        : empty('tomo_book', 'No units for ' + LANGS[tab] + ' yet', 'Add the first one.'));
      bindTabs();
      $('#cNew').onclick = function () { openUnit(null, tab, rows) };
      $$('.ucard', v).forEach(function (c) { var go = function () { openUnit(rows.filter(function (r) { return r.unit == c.dataset.id })[0], tab, rows) }; c.onclick = go; c.onkeydown = function (e) { if (e.key === 'Enter') go() } });
    }, function (e) { v.innerHTML = tabs + empty('lo_cup', 'Couldn’t load lessons', e.message || ''); bindTabs() });
  };
  function openUnit(r, lang, rows) {
    var isNew = !r, nextUnit = rows.reduce(function (m, x) { return Math.max(m, x.unit) }, 0) + 1;
    r = r || { unit: nextUnit, title: '', en: '', words: [['', '', '']], sentences: [[[''], '']], published: false };
    var wrow = function (w) { return '<div class="wrow" data-x="' + esc(JSON.stringify(w.slice(3))) + '"><input class="in" lang="' + lang + '" placeholder="Word" value="' + esc(w[0]) + '" aria-label="Word"><input class="in" placeholder="How to say it" value="' + esc(w[1]) + '" aria-label="Pronunciation"><input class="in" placeholder="Meaning" value="' + esc(w[2]) + '" aria-label="Meaning"><button class="del" type="button" aria-label="Remove word">✕</button></div>' };
    var srow = function (s) { return '<div class="wrow" style="grid-template-columns:1.4fr 1fr 36px"><input class="in" lang="' + lang + '" placeholder="Pieces | separated | like this" value="' + esc((s[0] || []).join(' | ')) + '" aria-label="Sentence pieces"><input class="in" placeholder="English" value="' + esc(s[1]) + '" aria-label="English meaning"><button class="del" type="button" aria-label="Remove sentence">✕</button></div>' };
    openDrawer(isNew ? 'New ' + LANGS[lang] + ' unit' : 'Unit ' + r.unit + ': ' + r.en, isNew ? 'Saved as a draft until you publish it' : r.built ? 'Built in. Save to make your own version' : 'Last edited ' + when(r.updated_at),
      '<div class="row2"><div class="field"><label for="uT">Title in ' + LANGS[lang] + '</label><input class="in" id="uT" lang="' + lang + '" value="' + esc(r.title) + '"></div><div class="field"><label for="uE">Title in English</label><input class="in" id="uE" value="' + esc(r.en) + '"></div></div>' +
      '<div class="row2"><div class="field"><label for="uU">Unit number</label><input class="in" id="uU" type="number" min="1" max="99" value="' + r.unit + '"></div><div class="field"><label>&nbsp;</label><label class="check"><input type="checkbox" id="uP"' + (r.published ? ' checked' : '') + '>Live on the site</label></div></div>' +
      '<div class="field"><label for="uC">What learners can do after it</label><input class="in" id="uC" maxlength="200" placeholder="I can order a drink politely." value="' + esc(r.can || '') + '"></div><div class="field"><label for="uTi">Tip before the lesson</label><textarea class="in" id="uTi" rows="2" maxlength="600">' + esc(r.tip || '') + '</textarea></div>' +
      '<div class="field"><label>Words <span class="hint">(6 works best)</span></label><div class="words" id="uW">' + r.words.map(wrow).join('') + '</div><button class="link" type="button" id="uAddW">+ Add a word</button></div>' +
      '<div class="field"><label>Sentences to build <span class="hint">(split into tap pieces with |)</span></label><div class="words" id="uS">' + r.sentences.map(srow).join('') + '</div><button class="link" type="button" id="uAddS">+ Add a sentence</button></div>',
      (!isNew && me.role === 'operator' ? '<button class="btn danger" id="uDel">Delete</button>' : '') + '<span class="grow"></span>' + (isNew ? '' : '<a class="btn soft" target="_blank" rel="noopener" href="' + (window.TOMOLO_SITE || 'lesson-' + lang + '.html#' + r.unit) + '">Try it</a>') + '<button class="btn acc" id="uSave">Save</button>');
    var bindDel = function () { $$('.del', drawer).forEach(function (b) { b.onclick = function () { b.parentNode.remove() } }) }; bindDel();
    $('#uAddW').onclick = function () { $('#uW').insertAdjacentHTML('beforeend', wrow(['', '', ''])); bindDel(); $('#uW .wrow:last-child input').focus() };
    $('#uAddS').onclick = function () { $('#uS').insertAdjacentHTML('beforeend', srow([[''], ''])); bindDel(); $('#uS .wrow:last-child input').focus() };
    $('#uSave').onclick = function () {
      var words = $$('#uW .wrow', drawer).map(function (w) { return $$('input', w).map(function (i) { return i.value.trim() }).concat(JSON.parse(w.dataset.x || '[]')) }).filter(function (w) { return w[0] && w[2] });
      var sents = $$('#uS .wrow', drawer).map(function (w) { var i = $$('input', w); return [i[0].value.split('|').map(function (x) { return x.trim() }).filter(Boolean), i[1].value.trim()] }).filter(function (s) { return s[0].length && s[1] });
      var row = { lang: lang, unit: +$('#uU').value, title: $('#uT').value.trim(), en: $('#uE').value.trim(), can: $('#uC').value.trim(), tip: $('#uTi').value.trim(), theme: r.theme || '', words: words, sentences: sents, published: $('#uP').checked, updated_at: new Date().toISOString(), updated_by: preview ? null : me.user_id };
      if (!row.title || !row.en) { toast('Add both titles'); return }
      if (row.published && words.length < 4) { toast('A live unit needs at least 4 words, so the quiz has choices'); return }
      var p = !r.id ? DB.insert('tomolo_lessons', row) : DB.update('tomolo_lessons', { id: r.id }, row);
      p.then(function () { audit(isNew ? 'lesson.add' : 'lesson.update', lang + ' unit ' + row.unit, { published: row.published }); saved(row.published ? 'Saved and live' : 'Saved as draft'); closeDrawer(); route() }, fail);
    };
    var d = $('#uDel'); if (d) d.onclick = function () { if (!confirm('Delete your version? The built-in lesson comes back if there is one. Learners’ progress stays.')) return; DB.remove('tomolo_lessons', { id: r.id }).then(function () { audit('lesson.delete', lang + ' unit ' + r.unit); saved('Deleted'); closeDrawer(); route() }, fail) };
  }
  function openNotice(r) {
    var isNew = !r; r = r || { title: '', body: '', link: '', placement: 'banner', published: false, starts_at: null, ends_at: null };
    var dt = function (t) { return t ? new Date(t).toISOString().slice(0, 10) : '' };
    openDrawer(isNew ? 'New notice' : r.title, 'Banners show across the top of every Tomolo page',
      '<div class="field"><label for="nT">Headline</label><input class="in" id="nT" maxlength="120" value="' + esc(r.title) + '" placeholder="New: Japanese Unit 7 is out"></div>' +
      '<div class="field"><label for="nB">More detail (optional)</label><textarea class="in" id="nB" maxlength="2000">' + esc(r.body) + '</textarea></div>' +
      '<div class="field"><label for="nL">Link (optional)</label><input class="in" id="nL" value="' + esc(r.link || '') + '" placeholder="ja.html#path"></div>' +
      '<div class="row2"><div class="field"><label for="nS">Starts</label><input class="in" id="nS" type="date" value="' + dt(r.starts_at) + '"></div><div class="field"><label for="nE">Ends</label><input class="in" id="nE" type="date" value="' + dt(r.ends_at) + '"></div></div>' +
      '<div class="row2"><div class="field"><label for="nPl">Where</label><select class="in" id="nPl"><option value="banner"' + (r.placement === 'banner' ? ' selected' : '') + '>Top banner</option><option value="news"' + (r.placement === 'news' ? ' selected' : '') + '>News list</option></select></div><div class="field"><label>&nbsp;</label><label class="check"><input type="checkbox" id="nP"' + (r.published ? ' checked' : '') + '>Live</label></div></div>',
      (!isNew ? '<button class="btn danger" id="nDel">Delete</button>' : '') + '<span class="grow"></span><button class="btn acc" id="nSave">Save</button>');
    $('#nSave').onclick = function () {
      var link = $('#nL').value.trim(); if (link && !/^(https:\/\/|[a-z0-9-]+\.html)/i.test(link)) { toast('Links must start with https:// or be a page like ja.html'); return }
      var row = { title: $('#nT').value.trim(), body: $('#nB').value.trim(), link: link || null, placement: $('#nPl').value, published: $('#nP').checked,
        starts_at: $('#nS').value ? new Date($('#nS').value).toISOString() : null, ends_at: $('#nE').value ? new Date($('#nE').value + 'T23:59:59').toISOString() : null };
      if (!row.title) { toast('Add a headline'); return }
      (isNew ? DB.insert('tomolo_notices', row) : DB.update('tomolo_notices', { id: r.id }, row)).then(function () { audit(isNew ? 'notice.add' : 'notice.update', row.title, { published: row.published }); saved(); closeDrawer(); route() }, fail);
    };
    var d = $('#nDel'); if (d) d.onclick = function () { if (!confirm('Delete this notice?')) return; DB.remove('tomolo_notices', { id: r.id }).then(function () { audit('notice.delete', r.title); saved('Deleted'); closeDrawer(); route() }, fail) };
  }

  /* ---------- fees and plans ---------- */
  var PERIOD = { month: '/month', year: '/year', once: 'once', class: 'per class', free: '' };
  VIEWS.fees = function (v) {
    $('#pAct').innerHTML = '<button class="btn acc sm" id="fNew">New plan</button>';
    Promise.all([DB.list('tomolo_plans', { order: ['sort', true] }), DB.list('tomolo_settings', { eq: [['key', 'payments']] })]).then(function (res) {
      var rows = res[0], pay = (res[1][0] || {}).value || {};
      v.innerHTML = '<div class="card" style="margin-bottom:16px;display:flex;flex-wrap:wrap;gap:14px;align-items:center"><div style="flex:1;min-width:240px"><h2 style="margin:0 0 4px">Payments</h2><span class="hint">' + (pay.live ? 'Taking payments through ' + esc(pay.provider) + '.' : 'Not live yet. Plans show on the site; visitors can join a waiting list. Turn sales on in Site settings.') + '</span></div>' + pill(pay.live ? 'live' : 'draft', pay.live ? 'Live' : 'Not live') + '</div>' +
        '<div class="plan-grid">' + rows.map(function (r) {
          var price = r.period === 'free' ? 'Free' : [r.price_lkr != null ? 'Rs ' + Number(r.price_lkr).toLocaleString() : '', r.price_usd != null ? '$' + r.price_usd : ''].filter(Boolean).join(' · ') || 'Price on request';
          return '<div class="card plan" data-id="' + esc(r.id) + '" tabindex="0" role="button"><div style="display:flex;justify-content:space-between;align-items:center"><b style="font:800 18px var(--head)">' + esc(r.name) + '</b>' + pill(r.active ? 'live' : 'off', r.active ? 'Shown' : 'Hidden') + '</div><div class="pr">' + esc(price) + ' <span class="hint">' + esc(PERIOD[r.period]) + '</span></div><ul>' + (r.features || []).map(function (f) { return '<li>' + esc(f) + '</li>' }).join('') + '</ul>' + (r.highlight ? '<span class="hint">★ Highlighted on the site</span>' : '') + '</div>' }).join('') + '</div>';
      $('#fNew').onclick = function () { openPlan(null) };
      $$('.plan', v).forEach(function (c) { var go = function () { openPlan(rows.filter(function (r) { return r.id === c.dataset.id })[0]) }; c.onclick = go; c.onkeydown = function (e) { if (e.key === 'Enter') go() } });
    }, function (e) { v.innerHTML = empty('lo_cup', 'Couldn’t load plans', e.message || '') });
  };
  function openPlan(r) {
    var isNew = !r; r = r || { id: '', name: '', tagline: '', price_lkr: null, price_usd: null, period: 'month', features: [], highlight: false, active: false, sort: 10 };
    openDrawer(isNew ? 'New plan' : r.name, 'Changes show on the site within a minute',
      (isNew ? '<div class="field"><label for="pId">Short code</label><input class="in" id="pId" placeholder="japanese_plus" pattern="[a-z0-9_]{2,40}"><span class="hint">Lowercase letters, numbers and _ only. Can’t be changed later.</span></div>' : '') +
      '<div class="row2"><div class="field"><label for="pN">Name</label><input class="in" id="pN" value="' + esc(r.name) + '"></div><div class="field"><label for="pTg">Small label</label><input class="in" id="pTg" value="' + esc(r.tagline) + '" placeholder="Full access"></div></div>' +
      '<div class="row2"><div class="field"><label for="pL">Price in LKR</label><input class="in" id="pL" type="number" min="0" step="1" value="' + (r.price_lkr == null ? '' : r.price_lkr) + '" placeholder="Leave empty to hide"></div><div class="field"><label for="pU">Price in USD</label><input class="in" id="pU" type="number" min="0" step="0.01" value="' + (r.price_usd == null ? '' : r.price_usd) + '" placeholder="Leave empty to hide"></div></div>' +
      '<div class="row2"><div class="field"><label for="pPe">Billing</label><select class="in" id="pPe">' + Object.keys(PERIOD).map(function (k) { return '<option value="' + k + '"' + (k === r.period ? ' selected' : '') + '>' + { month: 'Every month', year: 'Every year', once: 'One payment', class: 'Per class', free: 'Free' }[k] + '</option>' }).join('') + '</select></div><div class="field"><label for="pSo">Order on the page</label><input class="in" id="pSo" type="number" value="' + r.sort + '"></div></div>' +
      '<div class="field"><label for="pF">What’s included <span class="hint">(one per line)</span></label><textarea class="in" id="pF" rows="5">' + esc((r.features || []).join('\n')) + '</textarea></div>' +
      '<label class="check"><input type="checkbox" id="pH"' + (r.highlight ? ' checked' : '') + '>Highlight this plan</label><label class="check"><input type="checkbox" id="pA"' + (r.active ? ' checked' : '') + '>Show on the site</label>',
      (!isNew && me.role === 'operator' ? '<button class="btn danger" id="pDel">Delete</button>' : '') + '<span class="grow"></span><button class="btn acc" id="pSave">Save changes</button>');
    $('#pSave').onclick = function () {
      var num = function (s, f) { var x = $(s).value; return x === '' ? null : f(x) };
      var row = { name: $('#pN').value.trim(), tagline: $('#pTg').value.trim(), price_lkr: num('#pL', function (x) { return Math.round(+x) }), price_usd: num('#pU', function (x) { return Math.round(+x * 100) / 100 }),
        period: $('#pPe').value, sort: +$('#pSo').value || 0, features: $('#pF').value.split('\n').map(function (x) { return x.trim() }).filter(Boolean).slice(0, 10), highlight: $('#pH').checked, active: $('#pA').checked, updated_at: new Date().toISOString() };
      if (!row.name) { toast('Add a name'); return }
      var p; if (isNew) { var id = $('#pId').value.trim(); if (!/^[a-z0-9_]{2,40}$/.test(id)) { toast('Short code: lowercase letters, numbers and _'); return } p = DB.insert('tomolo_plans', Object.assign({ id: id }, row)) } else p = DB.update('tomolo_plans', { id: r.id }, row);
      p.then(function () { audit(isNew ? 'plan.add' : 'plan.update', row.name, { lkr: row.price_lkr, usd: row.price_usd, active: row.active }); saved(); closeDrawer(); route() }, fail);
    };
    var d = $('#pDel'); if (d) d.onclick = function () { if (!confirm('Delete the ' + r.name + ' plan? Hiding it is usually safer.')) return; DB.remove('tomolo_plans', { id: r.id }).then(function () { audit('plan.delete', r.name); saved('Deleted'); closeDrawer(); route() }, fail) };
  }

  /* ---------- writing sent by learners ---------- */
  VIEWS.writing = function (v) {
    var st = 'waiting';
    Promise.all([DB.list('tomolo_writing', { eq: [['status', 'waiting']], order: ['created_at', true] }), DB.list('tomolo_writing', { eq: [['status', 'done']], order: ['answered_at', false], limit: 100 }), DB.rpc('tomolo_writing_state')]).then(function (x) {
      var rows = x[0].concat(x[1]), open = !!(x[2] && x[2].open);
      function draw() {
        var list = rows.filter(function (r) { return r.status === st }), nW = rows.filter(function (r) { return r.status === 'waiting' }).length; 
        v.innerHTML = '<div class="toolbar"><div class="chips"><button class="chip" data-s="waiting" aria-pressed="' + (st === 'waiting') + '">Waiting<span class="n">' + nW + '</span></button><button class="chip" data-s="done" aria-pressed="' + (st === 'done') + '">Answered<span class="n">' + (rows.length - nW) + '</span></button></div><span class="grow"></span><span class="hint">' + (open ? 'Learners can send texts now.' : 'Closed. Learners don’t see this option until you open it.') + '</span><button class="btn ' + (open ? 'soft' : 'acc') + ' sm" id="wOpen">' + (open ? 'Stop taking new texts' : 'Start taking texts') + '</button></div>' +
          (list.length ? '<div class="card">' + list.map(function (r) { return '<button class="btn ghost" data-id="' + r.id + '" style="display:flex;width:100%;justify-content:space-between;gap:16px;text-align:left;white-space:normal;height:auto;min-height:56px;padding:12px 10px"><span style="min-width:0"><b lang="' + r.lang + '">' + esc(r.body.slice(0, 90)) + (r.body.length > 90 ? '…' : '') + '</b><br><span class="hint">' + esc(LANGS[r.lang]) + (r.reviewer_name ? ', answered by ' + esc(r.reviewer_name) : '') + '</span></span><span class="hint" style="white-space:nowrap">' + when(r.created_at) + '</span></button>' }).join('') + '</div>'
            : empty('lo_cheer', st === 'waiting' ? 'Nothing to correct' : 'No answers yet', st === 'waiting' ? 'Texts learners send will wait here, oldest first. Open this when someone on the team has time to answer.' : 'Texts you’ve answered will be listed here.'));
        $$('.chip', v).forEach(function (b) { b.onclick = function () { st = b.dataset.s; draw() } });
        $('#wOpen').onclick = function () { DB.rpc('tomolo_writing_open', { p_open: !open }).then(function () { open = !open; audit('writing.' + (open ? 'open' : 'close'), 'writing'); saved(open ? 'Learners can send texts now' : 'Closed'); draw() }, fail) };
        $$('[data-id]', v).forEach(function (b) { b.onclick = function () { edit(rows.filter(function (r) { return r.id == b.dataset.id })[0]) } });
      }
      function edit(r) {
        openDrawer(LANGS[r.lang] + ' text', when(r.created_at), (r.task ? '<p class="hint">Task: ' + esc(r.task) + '</p>' : '') + '<div class="quote" lang="' + r.lang + '" style="white-space:pre-wrap">' + esc(r.body) + '</div><div class="field"><label for="wB">Corrected text</label><textarea class="in" id="wB" rows="6" maxlength="1600" lang="' + r.lang + '">' + esc(r.better || r.body) + '</textarea></div><div class="field"><label for="wN">What to tell the learner</label><textarea class="in" id="wN" rows="4" maxlength="1200" placeholder="One thing that’s good, and one thing to fix.">' + esc(r.note || '') + '</textarea></div>', '<button class="btn acc" id="wS">' + (r.status === 'done' ? 'Save the new answer' : 'Send the answer') + '</button>');
        $('#wS').onclick = function () { var q = $('#wB').value.trim(), n = $('#wN').value.trim(), b = this; if (!q) { $('#wB').focus(); return } b.disabled = true;
          DB.rpc('tomolo_writing_answer', { p_id: r.id, p_better: q, p_note: n }).then(function () { r.better = q; r.note = n; r.status = 'done'; r.reviewer_name = me.name || r.reviewer_name; audit('writing.answer', r.id); closeDrawer(); saved('Answer sent'); draw(); refreshBadges() }, function (e) { b.disabled = false; fail(/gone/.test(e.message) ? { message: 'the learner deleted this text' } : e) }) } }
      draw();
    }, function (e) { v.innerHTML = empty('lo_cup', 'Couldn’t load the texts', e.message || '') });
  };

  /* ---------- reviews ---------- */
  VIEWS.reviews = function (v) {
    var st = 'waiting';
    DB.list('tomolo_reviews', { order: ['created_at', false] }).then(function (rows) {
      function draw() {
        var list = rows.filter(function (r) { return st === 'waiting' ? !r.approved : r.approved }), nW = rows.filter(function (r) { return !r.approved }).length;
        v.innerHTML = '<div class="toolbar"><div class="chips"><button class="chip" data-s="waiting" aria-pressed="' + (st === 'waiting') + '">Waiting<span class="n">' + nW + '</span></button><button class="chip" data-s="approved" aria-pressed="' + (st === 'approved') + '">On the site<span class="n">' + (rows.length - nW) + '</span></button></div><span class="grow"></span><span class="hint">The home page shows reviews once at least 3 are approved.</span></div>' +
          (list.length ? '<div class="grid" style="grid-template-columns:repeat(auto-fill,minmax(300px,1fr))">' + list.map(function (r) {
            return '<div class="card" style="display:grid;gap:10px"><div style="display:flex;justify-content:space-between"><span class="stars">' + '★★★★★'.slice(0, r.rating) + '<span>' + '★★★★★'.slice(r.rating) + '</span></span><span class="hint">' + when(r.created_at) + '</span></div><div class="quote" style="background:none;padding:0">' + esc(r.body) + '</div><div class="hint"><b style="color:var(--ink)">' + esc(r.display_name) + '</b> · learning ' + esc(LANGS[r.lang] || 'Tomolo') + '</div><div style="display:flex;gap:8px">' +
              (r.approved ? '<button class="btn soft sm" data-a="hide" data-id="' + r.id + '">Take down</button>' : '<button class="btn acc sm" data-a="ok" data-id="' + r.id + '">Approve</button>') + '<button class="btn ghost sm" data-a="del" data-id="' + r.id + '">Delete</button></div></div>' }).join('') + '</div>'
            : empty('lo_cheer', st === 'waiting' ? 'All caught up' : 'No reviews on the site yet', st === 'waiting' ? 'New reviews from learners will wait here for you.' : 'Approve a few real reviews to show them on the home page.'));
        $$('.chip', v).forEach(function (b) { b.onclick = function () { st = b.dataset.s; draw() } });
        $$('[data-a]', v).forEach(function (b) { b.onclick = function () {
          var r = rows.filter(function (x) { return x.id == b.dataset.id })[0], a = b.dataset.a;
          if (a === 'del') { if (!confirm('Delete this review?')) return; DB.remove('tomolo_reviews', { id: r.id }).then(function () { rows.splice(rows.indexOf(r), 1); audit('review.delete', r.display_name); saved('Deleted'); draw(); refreshBadges() }, fail); return }
          DB.update('tomolo_reviews', { id: r.id }, { approved: a === 'ok' }).then(function () { r.approved = a === 'ok'; audit(a === 'ok' ? 'review.approve' : 'review.hide', r.display_name); saved(a === 'ok' ? 'Approved' : 'Taken down'); draw(); refreshBadges() }, fail);
        } });
      }
      draw();
    }, function (e) { v.innerHTML = empty('lo_cup', 'Couldn’t load reviews', e.message || '') });
  };

  /* ---------- team and access ---------- */
  var ACCESS = PAGES.filter(function (p) { return ['staff', 'log', 'payouts', 'mylessons', 'myhours', 'mymoney', 'myclasses', 'myprofile'].indexOf(p[0]) < 0 });
  VIEWS.staff = function (v) {
    $('#pAct').innerHTML = '<button class="btn acc sm" id="sInv">Invite someone</button>';
    Promise.all([DB.list('tomolo_staff', { order: ['created_at', true] }), DB.list('tomolo_staff_invites', { order: ['created_at', false] })]).then(function (res) {
      var staff = res[0], inv = res[1];
      var roleTxt = { operator: 'Operator', supervisor: 'Supervisor', staff: 'Staff', teacher: 'Teacher' };
      v.innerHTML = '<div class="card" style="margin-bottom:16px"><p style="margin:0" class="hint"><b style="color:var(--ink)">How access works.</b> The operator sees everything. Supervisors see every page except this one. Staff and teachers see only the pages you tick. The database checks this on every request, not just this screen.</p></div>' +
        '<div class="tblwrap"><table class="tbl"><thead><tr><th>Person</th><th>Role</th><th class="hide-m">Pages</th><th>Status</th></tr></thead><tbody>' + staff.map(function (s) {
          return '<tr data-id="' + esc(s.user_id) + '" tabindex="0"><td><div class="t1">' + esc(s.name || s.email.split('@')[0]) + (s.user_id === me.user_id ? ' <span class="m">(you)</span>' : '') + '</div><div class="m">' + esc(s.email) + '</div></td><td>' + roleTxt[s.role] + '</td><td class="hide-m m">' + (s.role === 'operator' ? 'Everything' : s.role === 'supervisor' ? 'All but team' : (s.pages || []).map(function (p) { return PAGE_NAME[p] }).join(', ') || 'None yet') + '</td><td>' + pill(s.active ? 'active' : 'paused', s.active ? 'Active' : 'Paused') + '</td></tr>' }).join('') + '</tbody></table></div>' +
        '<h2 style="font-size:17px;margin:26px 0 10px">Waiting to sign in</h2>' + (inv.length ? '<div class="tblwrap"><table class="tbl"><tbody>' + inv.map(function (i) { return '<tr><td><div class="t1">' + esc(i.name || i.email) + '</div><div class="m">' + esc(i.email) + '</div></td><td>' + roleTxt[i.role] + '</td><td class="m hide-m">invited ' + when(i.created_at) + '</td><td style="text-align:right"><button class="btn ghost sm" data-un="' + esc(i.email) + '">Cancel invite</button></td></tr>' }).join('') + '</tbody></table></div>' : '<p class="hint">No open invites. Invited people join the team the first time they sign in here with that email.</p>');
      $('#sInv').onclick = function () { openInvite() };
      $$('[data-un]', v).forEach(function (b) { b.onclick = function (e) { e.stopPropagation(); DB.remove('tomolo_staff_invites', { email: b.dataset.un }).then(function () { audit('invite.cancel', b.dataset.un); saved('Invite cancelled'); route() }, fail) } });
      rowsOpen(v, function (id) { var s = staff.filter(function (x) { return x.user_id === id })[0]; if (s) openStaff(s) });
    }, function (e) { v.innerHTML = empty('lo_cup', 'Only the operator can manage the team', e.message || '') });
  };
  function accessBoxes(sel) { return '<div class="pages">' + ACCESS.map(function (p) { return '<label class="check"><input type="checkbox" name="pg" value="' + p[0] + '"' + (sel.indexOf(p[0]) > -1 ? ' checked' : '') + '>' + p[1] + '</label>' }).join('') + '</div>' }
  function roleSelect(cur, withOp) { return '<select class="in" id="sR">' + (withOp ? ['operator'] : []).concat(['supervisor', 'staff', 'teacher']).map(function (r) { return '<option value="' + r + '"' + (r === cur ? ' selected' : '') + '>' + r.charAt(0).toUpperCase() + r.slice(1) + '</option>' }).join('') + '</select>' }
  function openStaff(s) {
    var self = s.user_id === me.user_id;
    openDrawer(s.name || s.email, esc(s.email) + ' · joined ' + when(s.created_at),
      '<div class="row2"><div class="field"><label for="sN">Name</label><input class="in" id="sN" value="' + esc(s.name) + '"></div><div class="field"><label for="sR">Role</label>' + (s.role === 'operator' ? '<input class="in" value="Operator" disabled>' : roleSelect(s.role)) + '</div></div>' +
      (s.role === 'operator' ? '<p class="hint">The operator always sees every page.</p>' : '<div class="field" id="sPg"><label>Pages they can open</label>' + accessBoxes(s.pages || []) + '<span class="hint">Supervisors get every page except Team and access.</span></div>') +
      (self ? '' : '<label class="check"><input type="checkbox" id="sA"' + (s.active ? ' checked' : '') + '>Account active</label>'),
      (!self && s.role !== 'operator' ? '<button class="btn danger" id="sDel">Remove from team</button>' : '') + '<span class="grow"></span><button class="btn acc" id="sSave">Save changes</button>');
    var sync = function () { var r = $('#sR'), box = $('#sPg'); if (r && box) box.style.opacity = r.value === 'supervisor' ? .45 : 1 }; var rs = $('#sR'); if (rs && rs.tagName === 'SELECT') { rs.onchange = sync; sync() }
    $('#sSave').onclick = function () {
      var patch = { name: $('#sN').value.trim() };
      if (s.role !== 'operator') { patch.role = $('#sR').value; patch.pages = $$('input[name=pg]:checked', drawer).map(function (x) { return x.value }) }
      if (!self) patch.active = $('#sA').checked;
      DB.update('tomolo_staff', { user_id: s.user_id }, patch).then(function () { audit('staff.update', s.email, { role: patch.role, pages: patch.pages, active: patch.active }); saved(); if (self) me.name = patch.name; closeDrawer(); route() }, fail);
    };
    var d = $('#sDel'); if (d) d.onclick = function () { if (!confirm('Remove ' + s.email + ' from the team? They keep their learner account.')) return; DB.remove('tomolo_staff', { user_id: s.user_id }).then(function () { audit('staff.remove', s.email); saved('Removed'); closeDrawer(); route() }, fail) };
  }
  function openInvite() {
    openDrawer('Invite someone', 'They join when they first sign in here with this email',
      '<div class="row2"><div class="field"><label for="vE">Email</label><input class="in" id="vE" type="email" placeholder="name@example.com"></div><div class="field"><label for="vN">Name</label><input class="in" id="vN"></div></div>' +
      '<div class="field"><label for="sR">Role</label>' + roleSelect('staff') + '</div><div class="field" id="sPg"><label>Pages they can open</label>' + accessBoxes(['dashboard', 'inquiries']) + '</div>' +
      '<p class="hint">After saving, send them ' + (/^https?:\/\/[^/]*(claude|127\.0)/.test(location.href) ? 'the Studio address on your own domain' : 'this link: <b>' + esc(location.href.split('#')[0]) + '</b>') + '</p>',
      '<span class="grow"></span><button class="btn acc" id="vSave">Save invite</button>');
    var rs = $('#sR'); rs.onchange = function () { $('#sPg').style.opacity = rs.value === 'supervisor' ? .45 : 1 };
    $('#vSave').onclick = function () {
      var row = { email: $('#vE').value.trim().toLowerCase(), name: $('#vN').value.trim(), role: rs.value, pages: $$('input[name=pg]:checked', drawer).map(function (x) { return x.value }), invited_by: me.user_id };
      if (row.email.indexOf('@') < 1) { toast('Enter their email'); return }
      DB.insert('tomolo_staff_invites', row).then(function () { audit('invite.add', row.email, { role: row.role }); saved('Invite saved'); closeDrawer(); route() }, fail);
    };
  }

  /* ---------- settings ---------- */
  VIEWS.settings = function (v) {
    DB.list('tomolo_settings').then(function (rows) {
      var S = {}; rows.forEach(function (r) { S[r.key] = r.value || {} }); var site = S.site || {}, pay = S.payments || {};
      v.innerHTML = '<div class="grid k2"><div class="card" style="display:grid;gap:14px"><h2>Site</h2>' +
        '<div class="field"><label for="sAn">Announcement bar</label><input class="in" id="sAn" maxlength="140" value="' + esc(site.announcement || '') + '" placeholder="Leave empty for no bar"><span class="hint">A quick one-line message. For dated messages, use Notices.</span></div>' +
        '<div class="field"><label for="sAl">Announcement link</label><input class="in" id="sAl" value="' + esc(site.announcement_link || '') + '" placeholder="ja.html or https://…"></div>' +
        '<div class="field"><label for="sSe">Support email shown to learners</label><input class="in" id="sSe" type="email" value="' + esc(site.support_email || '') + '"></div>' +
        '<label class="check"><input type="checkbox" id="sSo"' + (site.signups_open !== false ? ' checked' : '') + '>New sign-ups open</label>' +
        '<div><button class="btn acc" id="sSave1">Save site settings</button></div></div>' +
        '<div class="card" style="display:grid;gap:14px;align-content:start"><h2>Payments</h2><div class="field"><label for="pPr">Provider</label><select class="in" id="pPr">' + ['payhere', 'stripe', 'manual'].map(function (p) { return '<option' + (p === pay.provider ? ' selected' : '') + '>' + p + '</option>' }).join('') + '</select></div>' +
        '<div class="field"><label for="pCu">Default currency</label><select class="in" id="pCu">' + Object.keys(CURS).map(function (c) { return '<option' + (c === pay.currency_default ? ' selected' : '') + '>' + c + '</option>' }).join('') + '</select></div>' +
        '<label class="check"><input type="checkbox" id="pLi"' + (pay.live ? ' checked' : '') + '>Tomolo Plus is on sale</label><p class="hint">While this is off, visitors join a waiting list instead (see Inquiries). Turn it on when your bank details are in and Plus is ready to sell. Secret keys never go here: they live in Supabase secrets.</p><div><button class="btn acc" id="sSave2">Save payment settings</button></div></div></div><div class="card" style="display:grid;gap:14px;margin-top:16px"><h2>Bank transfer and teacher share</h2><p class="hint">Students see the rupee account when they pay in rupees. Every other currency uses the dollar account, unless you add its own account under Currencies.</p><div class="row2">' + [['bank_name', 'Bank'], ['branch', 'Branch'], ['account_name', 'Account name'], ['account_no', 'Account number'], ['usd_bank_name', 'US dollar account: bank'], ['usd_account_name', 'US dollar account: name'], ['usd_account_no', 'US dollar account: number'], ['usd_swift', 'SWIFT code'], ['commission_pct', 'Our share when we bring the student (%)'], ['own_student_pct', 'Our share when the teacher brings the student (%)'], ['trial_pct', 'Our share of trial lessons (%)'], ['slip_hours', 'Hours to check a slip']].map(function (k) { return '<div class="field"><label for="mk_' + k[0] + '">' + k[1] + '</label><input class="in" id="mk_' + k[0] + '" value="' + esc((S.marketplace || {})[k[0]] == null ? '' : S.marketplace[k[0]]) + '"></div>' }).join('') + '</div><div><button class="btn acc" id="sSave3">Save bank details</button></div></div>';
      $('#sSave3').onclick = function () { var val = {}; ['bank_name', 'branch', 'account_name', 'account_no', 'usd_bank_name', 'usd_account_name', 'usd_account_no', 'usd_swift', 'commission_pct', 'own_student_pct', 'trial_pct', 'slip_hours'].forEach(function (k) { val[k] = $('#mk_' + k).value.trim() }); val.commission_pct = Math.min(90, Math.max(0, +val.commission_pct || 0)); val.own_student_pct = val.own_student_pct === '' ? 10 : Math.min(90, Math.max(0, +val.own_student_pct || 0)); val.trial_pct = Math.min(90, Math.max(0, +val.trial_pct || 0)); val.slip_hours = +val.slip_hours || 24; if (!confirm('Show these accounts to students? Check every digit.\n\nRupees: ' + (val.account_no || 'none') + '\nUS dollars: ' + (val.usd_account_no || 'none'))) return; DB.upsert('tomolo_settings', { key: 'marketplace', value: val, updated_at: new Date().toISOString() }).then(function () { audit('settings.marketplace', 'bank details', { commission: val.commission_pct }); saved() }, fail) };
      var link = function (x) { return !x || /^(https:\/\/|[a-z0-9-]+\.html)/i.test(x) };
      $('#sSave1').onclick = function () { var val = { announcement: $('#sAn').value.trim(), announcement_link: $('#sAl').value.trim(), support_email: $('#sSe').value.trim(), signups_open: $('#sSo').checked };
        if (!link(val.announcement_link)) { toast('Links must start with https:// or be a page like ja.html'); return }
        DB.upsert('tomolo_settings', { key: 'site', value: val, updated_at: new Date().toISOString() }).then(function () { audit('settings.site', 'site', val); saved() }, fail) };
      $('#sSave2').onclick = function () { var val = { provider: $('#pPr').value, currency_default: $('#pCu').value, live: $('#pLi').checked };
        if (val.live && !confirm('Put Tomolo Plus on sale? Visitors will be able to pay for it straight away.')) return;
        DB.upsert('tomolo_settings', { key: 'payments', value: val, updated_at: new Date().toISOString() }).then(function () { audit('settings.payments', 'payments', val); saved() }, fail) };
      var CV = S.currencies || {}, CL = CV.list || {}, cbox = document.createElement('div'); cbox.className = 'card'; cbox.style.cssText = 'display:grid;gap:14px;margin-top:16px';
      cbox.innerHTML = '<h2>Currencies</h2><p class="hint">You set rupee and dollar prices. Prices in the other currencies are worked out from the dollar price with these rates, rounded up to a tidy amount.' + (CV.updated ? ' Rates last changed ' + esc(CV.updated) + '.' : '') + ' Check them about once a week. Without its own account, a currency uses your US dollar account.</p><div class="tblwrap"><table class="tbl"><thead><tr><th>Students can choose</th><th>1 US dollar is</th><th>A $4.99 plan shows as</th><th class="hide-m">Own account</th></tr></thead><tbody>' + Object.keys(CURS).filter(function (c) { return CURS[c][2] }).map(function (c) { var x = CL[c] || {}, a = x.account || {}; return '<tr><td><label class="check"><input type="checkbox" id="cu_' + c + '"' + (x.on === false ? '' : ' checked') + '>' + c + ' · ' + CURS[c][1] + '</label></td><td><input class="in" id="cr_' + c + '" type="number" min="0.0001" step="any" style="max-width:130px" aria-label="Rate for ' + CURS[c][1] + '" value="' + (x.rate || CURS[c][3]) + '"></td><td data-ex="' + c + '"></td><td class="hide-m"><button type="button" class="btn sm" data-acc="' + c + '">' + (a.no ? 'Ends in ' + esc(String(a.no).slice(-4)) : 'Add') + '</button></td></tr>' }).join('') + '</tbody></table></div><div><button class="btn acc" id="sSave4">Save currencies</button></div>';
      v.appendChild(cbox);
      function read() { var o = {}; Object.keys(CURS).forEach(function (c) { if (!CURS[c][2]) return; o[c] = { on: $('#cu_' + c).checked, rate: Math.round((+$('#cr_' + c).value || 0) * 1e4) / 1e4 }; if ((CL[c] || {}).account) o[c].account = CL[c].account }); return o }
      function ex() { var o = read(); $$('[data-ex]', cbox).forEach(function (t) { var c = t.dataset.ex; t.textContent = o[c].rate > 0 ? sym(c) + curPrice({ price_usd: 4.99 }, c, o).toLocaleString() : 'Add a rate' }) } ex(); cbox.addEventListener('input', ex);
      function save4(msg) { var o = read(), bad = Object.keys(o).filter(function (c) { return o[c].on && !(o[c].rate > 0) }); if (bad.length) { toast('Add a rate for ' + bad[0]); return } var far = Object.keys(o).filter(function (c) { return o[c].on && (o[c].rate > CURS[c][3] * 2 || o[c].rate < CURS[c][3] / 2) }); if (far.length && !confirm(CURS[far[0]][1] + ': 1 US dollar is ' + o[far[0]].rate + '. That is far from the usual rate. Save it?')) return;
        var val = { updated: new Date().toISOString().slice(0, 10), list: o }; return DB.upsert('tomolo_settings', { key: 'currencies', value: val, updated_at: new Date().toISOString() }).then(function () { CL = o; audit('settings.currencies', 'currencies', { on: Object.keys(o).filter(function (c) { return o[c].on }) }); saved(msg) }, fail) }
      $('#sSave4').onclick = function () { save4() };
      $$('[data-acc]', cbox).forEach(function (b) { b.onclick = function () { var c = b.dataset.acc, a = (CL[c] || {}).account || {};
        openDrawer(CURS[c][1] + ' account', 'Students who pay in ' + c + ' see this account.', [['bank', 'Bank'], ['name', 'Account name'], ['no', 'Account number or IBAN'], ['swift', 'SWIFT code']].map(function (k) { return '<div class="field"><label for="ca_' + k[0] + '">' + k[1] + '</label><input class="in" id="ca_' + k[0] + '" value="' + esc(a[k[0]] || '') + '"></div>' }).join('') + '<p class="hint">Leave the number empty to use your US dollar account.</p>', '<span class="grow"></span><button class="btn acc" id="caS">Save account</button>');
        $('#caS').onclick = function () { var n = {}; ['bank', 'name', 'no', 'swift'].forEach(function (k) { n[k] = $('#ca_' + k).value.trim() }); if (n.no && !n.bank) { toast('Add the bank’s name'); return } if (n.no && !confirm('Show this account to students who pay in ' + c + '? Check every digit.\n\n' + n.no)) return; CL[c] = Object.assign({}, CL[c], { account: n.no ? n : null }); var z = save4(); if (z) z.then(function () { closeDrawer(); b.textContent = n.no ? 'Ends in ' + n.no.slice(-4) : 'Add' }) } } });
    }, function (e) { v.innerHTML = empty('lo_cup', 'Couldn’t load settings', e.message || '') });
  };

  /* ---------- activity log ---------- */
  VIEWS.log = function (v) {
    Promise.all([DB.list('tomolo_audit', { order: ['at', false], limit: 200 }), DB.list('tomolo_staff')]).then(function (res) {
      var who = {}; res[1].forEach(function (s) { who[s.user_id] = s.name || s.email });
      var words = { 'inquiry.update': 'updated an inquiry from', 'inquiry.delete': 'deleted an inquiry from', 'plus.grant': 'gave Tomolo Plus to', 'plus.remove': 'removed Tomolo Plus from', 'teacher.add': 'added teacher', 'teacher.update': 'updated teacher', 'teacher.delete': 'deleted teacher',
        'lesson.add': 'added', 'lesson.update': 'edited', 'lesson.delete': 'deleted', 'notice.add': 'added notice', 'notice.update': 'edited notice', 'notice.delete': 'deleted notice', 'plan.add': 'added plan', 'plan.update': 'changed plan', 'plan.delete': 'deleted plan',
        'review.approve': 'approved a review by', 'review.hide': 'took down a review by', 'review.delete': 'deleted a review by', 'staff.update': 'changed access for', 'staff.remove': 'removed from the team:', 'invite.add': 'invited', 'invite.cancel': 'cancelled the invite for', 'settings.site': 'changed site settings', 'settings.payments': 'changed payment settings', 'settings.marketplace': 'changed the bank details or teacher share', 'class.add': 'added class', 'class.update': 'updated class', 'payment.accept': 'accepted a payment for', 'payment.deny': 'denied a payment for', 'payout.record': 'recorded a payout to', 'booking.settle': 'settled a lesson:' };
      v.innerHTML = res[0].length ? '<div class="card log">' + res[0].map(function (a) { return '<div><span class="m">' + when(a.at) + '</span><span><b>' + esc(who[a.user_id] || 'Someone') + '</b> ' + esc(words[a.action] || a.action) + ' ' + (/^settings/.test(a.action) ? '' : '<b>' + esc(a.target || '') + '</b>') + '</span></div>' }).join('') + '</div>'
        : empty('tomo_wave', 'Nothing logged yet', 'Every change made in Studio is recorded here, with who made it.');
    }, function (e) { v.innerHTML = empty('lo_cup', 'Couldn’t load the log', e.message || '') });
  };

  /* ======================= preview data ======================= */
  function sampleStats() {
    var daily = []; for (var i = 29; i >= 0; i--) { var d = new Date(Date.now() - i * 864e5), w = (30 - i); daily.push({ day: d.toISOString().slice(0, 10), visitors: Math.round(40 + w * 3 + 18 * Math.sin(i / 2.3)), lessons: Math.round(8 + w * 1.4 + 6 * Math.sin(i / 1.7 + 1)) }) }
    return { learners: MEM.learners.length, learners_new: 3, active: 41, visitors: 1984, plans_made: 312, lessons_done: 846, checkout_starts: 27, installs: 19, plus_active: 1,
      inquiries_new: MEM.tomolo_inquiries.filter(function (r) { return r.status === 'new' }).length, teachers_applied: MEM.tomolo_teachers.filter(function (r) { return r.status === 'applied' }).length,
      reviews_waiting: MEM.tomolo_reviews.filter(function (r) { return !r.approved }).length, daily: daily, by_lang: { ko: 402, ja: 188, es: 92, fr: 61, si: 58, ta: 45 } };
  }
  function sample() {
    var ago = function (h) { return new Date(Date.now() - h * 36e5).toISOString() };
    var lessons = []; var L = window.TOMOLO_LESSONS || {}; Object.keys(L).forEach(function (k) { L[k].units.forEach(function (u, i) { lessons.push({ id: lessons.length + 1, lang: k, unit: i + 1, title: u.t, en: u.en, tip: u.tip || "", theme: u.theme || "", can: u.can || "", words: u.words, sentences: u.sentences, published: true, updated_at: ago(30 + i) }) }) });
    var on = function (h) { return new Date(Date.now() + h * 36e5).toISOString() };
    return {
      tomolo_bookings: [{ id: 1, teacher_id: 1, student_name: 'Sample: Nimal', lang: 'ko', kind: 'trial', starts_at: on(44), minutes: 30, goal: 'I start at a factory in March. I want to understand my boss.', price_lkr: 0, price_usd: 0, status: 'requested', problem: '' }, { id: 2, teacher_id: 1, student_name: 'Sample: Kavya', lang: 'ko', kind: 'lesson', starts_at: on(-3), minutes: 60, goal: 'Phone calls', price_lkr: 3000, price_usd: 10, status: 'confirmed', problem: '' }, { id: 3, teacher_id: 1, student_name: 'Sample: Ruwan', lang: 'ko', kind: 'lesson', starts_at: on(70), minutes: 60, goal: '', price_lkr: 3000, price_usd: 10, status: 'confirmed', problem: '' }, { id: 4, teacher_id: 1, student_name: 'Sample: Amaya', lang: 'ko', kind: 'lesson', starts_at: on(-60), minutes: 60, goal: '', price_lkr: 3000, price_usd: 10, status: 'cancelled', cancelled_by: 'student', problem: 'Had a fever' }], tomolo_lesson_notes: [],
      tomolo_hours: [1, 2, 3, 4].map(function (d) { return { teacher_id: 1, weekday: d, from_min: 1080, to_min: 1260 } }).concat([{ teacher_id: 1, weekday: 6, from_min: 540, to_min: 720 }]), tomolo_earnings: [{ id: 1, booking_id: 4, held: true, label: 'One-to-one lesson, Sample: Amaya', gross: 3000, net: 2400, currency: 'LKR' }],
      money: { totals: { LKR: { earned: 29400, paid: 12000, ready: 8100, coming: 9300, held: 2400 }, USD: { earned: 0, paid: 0 } }, own_students: 3, rows: [{ label: 'One-to-one lesson, Sample: Ruwan', gross: 3000, fee_pct: 10, net: 2700, currency: 'LKR', own_student: true, ready_at: on(90) }, { label: 'Sample class: TOPIK I practice', gross: 18000, fee_pct: 20, net: 14400, currency: 'LKR', own_student: false, ready_at: ago(40) }], payouts: [{ amount: 12000, currency: 'LKR', note: 'Sample reference', created_at: ago(300) }] },
      teacher_money: [{ teacher_id: 1, name: 'Sample teacher', currency: 'LKR', ready: 8100, coming: 9300, held: 2400, paid: 12000 }],
      tomolo_inquiries: [
        { id: 1, kind: 'school', name: 'Sample: Hill Top Tuition', email: 'office@example.com', phone: '+94 77 000 0000', lang: 'ko', org: 'Sample tuition class', message: 'We teach 40 students Korean for EPS-TOPIK. Can we run our classes on Tomolo and track homework?', status: 'new', notes: '', created_at: ago(3) },
        { id: 2, kind: 'general', name: 'Sample learner', email: 'learner@example.com', lang: 'ja', message: 'When will Japanese Unit 7 come out?', status: 'new', notes: '', created_at: ago(20) },
        { id: 3, kind: 'partner', name: 'Sample partner', email: 'partner@example.com', org: 'Sample agency', message: 'Interested in Tomolo for our students going abroad.', status: 'open', notes: 'Call booked for Friday.', created_at: ago(70) }],
      tomolo_teachers: [
        { id: 1, name: 'Sample teacher A', email: 'teacher.a@example.com', languages: ['ja'], bio: 'JLPT N1, five years teaching beginners online.', experience: 'Taught at a language school; prepares students for JLPT N4–N2.', rate_usd: 12, rate_lkr: 3500, trial_usd: 0, trial_lkr: 0, tz: 'Asia/Colombo', user_id: 'preview', headline: 'Speaking first, grammar when you need it', status: 'applied', notes: '', created_at: ago(5) },
        { id: 2, name: 'Sample teacher B', email: 'teacher.b@example.com', languages: ['ko'], bio: 'TOPIK 6, friendly conversation classes.', experience: '', rate_usd: 10, status: 'approved', notes: '', created_at: ago(400) }],
      tomolo_classes: [{ id: 1, teacher_id: 2, title: 'Sample: TOPIK I practice', lang: 'ko', level: 'A2', kind: 'group', description: 'Past papers, one skill a week.', price_lkr: 9000, price_usd: 30, seats: 12, sessions: 10, schedule: 'Saturdays, 10 am', starts_on: '', status: 'pending', review_note: '', created_at: ago(6) }],
      payments: [{ id: 2, email: 'learner.two@example.com', purpose: 'plan', ref: 'korean_plus_year', label: 'Tomolo Plus, one year', amount: 39.99, currency: 'USD', method: 'bank', slip_path: null, status: 'pending', staff_note: '', created_at: ago(9) }, { id: 3, email: 'learner.three@example.com', purpose: 'plan', ref: 'korean_plus', label: 'Tomolo Plus', amount: 1490, currency: 'LKR', method: 'bank', slip_path: null, status: 'accepted', staff_note: '', created_at: ago(1), reviewed_at: ago(0) }, { id: 1, email: 'learner.one@example.com', purpose: 'class', ref: '1', label: 'Sample class', amount: 9000, currency: 'LKR', method: 'bank', slip_path: null, status: 'pending', staff_note: '', created_at: ago(4) }],
      tomolo_writing: [{ id: 1, lang: 'ko', task: 'Write what you did yesterday, in three sentences.', body: '어제 저는 시장을 갔어요. 사과를 샀어요. 그리고 친구를 만나요.', status: 'waiting', better: null, note: null, created_at: ago(1) }, { id: 2, lang: 'si', task: 'Introduce yourself: your name, where you live and what you do.', body: 'මගේ නම සාරා. මම කොළඹ ඉන්නවා.', status: 'waiting', better: null, note: null, created_at: ago(0) }],
      tomolo_reviews: [
        { id: 1, display_name: 'Sample reviewer', lang: 'ja', rating: 5, body: 'This is a sample review so you can see how moderation works.', approved: false, created_at: ago(8) }],
      tomolo_notices: [{ id: 1, title: 'Sample: Japanese Unit 7 opens next week', body: '', link: 'ja.html#path', placement: 'banner', published: false, created_at: ago(2) }],
      tomolo_plans: [
        { id: 'free', name: 'Free', tagline: 'Start today', price_lkr: 0, price_usd: 0, period: 'free', features: ['5 credits every day', 'Starter paths in every language', 'Dalbi’s story games'], highlight: false, active: true, sort: 1 },
        { id: 'korean_plus', name: 'Tomolo Plus', tagline: 'Full access', price_lkr: 1490, price_usd: 4.99, period: 'month', features: ['No credit limit on any lesson', 'All six languages and every new lesson', 'Calls with Tomo, up to 120 replies a day', 'Practice exams 2 and 3, and each new one we add'], highlight: true, active: true, sort: 2 },
        { id: 'korean_plus_year', name: 'Tomolo Plus, one year', tagline: 'Best price', price_lkr: 11990, price_usd: 39.99, period: 'year', features: ['No credit limit on any lesson', 'All six languages and every new lesson', 'Calls with Tomo, up to 120 replies a day', 'Practice exams 2 and 3, and each new one we add'], highlight: true, active: true, sort: 3 },
        { id: 'exam_pass', name: 'Exam pass', tagline: 'One exam season', price_lkr: 3490, price_usd: 11.99, period: 'once', features: ['Three months with no credit limit', 'One payment for one exam season', 'Calls with Tomo, up to 120 replies a day', 'Practice exams 2 and 3, and each new one we add'], highlight: false, active: true, sort: 4 },
        { id: 'schools', name: 'Schools', tagline: 'For classes', price_lkr: null, price_usd: null, period: 'class', features: ['Classes, homework and grades', 'Speaking homework by phone, with a report', 'Join codes and attendance', 'Tomolo courses or your own'], highlight: false, active: true, sort: 5 }],
      tomolo_lessons: lessons,
      tomolo_settings: [{ key: 'site', value: { announcement: '', announcement_link: '', support_email: '', signups_open: true } }, { key: 'payments', value: { provider: 'payhere', live: false, currency_default: 'LKR' } }, { key: 'marketplace', value: { commission_pct: 20, bank_name: 'Sample Bank', account_name: 'Sample account', account_no: '0000 0000', branch: 'Sample branch', usd_bank_name: 'Sample Bank', usd_account_name: 'Sample account', usd_account_no: '1111 1111', usd_swift: 'SAMPLELK', slip_hours: 24 } }],
      tomolo_staff: [{ user_id: 'preview', email: 'operator@preview', name: 'Preview operator', role: 'operator', pages: [], active: true, created_at: ago(900) }, { user_id: 'p2', email: 'helper@example.com', name: 'Sample helper', role: 'staff', pages: ['dashboard', 'inquiries'], active: true, created_at: ago(200) }],
      tomolo_staff_invites: [], tomolo_audit: [], tomolo_entitlements: [],
      learners: [
        { user_id: 'l1', email: 'learner.one@example.com', plan: { lang: 'ja', goal: 'travel', mins: '10', days: ['a', 'b', 'c', 'd'] }, lessons: { ja: { done: [1, 2, 3] } }, words_count: 18, xp: 96, updated_at: ago(2), joined: ago(120), plus_until: null },
        { user_id: 'l2', email: 'learner.two@example.com', plan: { lang: 'ko', goal: 'work', mins: '20', days: ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h', 'i'] }, lessons: {}, words_count: 64, xp: 420, updated_at: ago(30), joined: ago(800), plus_until: ago(-500) },
        { user_id: 'l3', email: 'learner.three@example.com', plan: { lang: 'si', goal: 'family', mins: '5', days: ['a'] }, lessons: { si: { done: [1] } }, words_count: 6, xp: 22, updated_at: ago(50), joined: ago(52), plus_until: null }]
    };
  }

  /* ======================= start ======================= */
  function start() {
    if (/claudeusercontent|claude\.ai/.test(location.hostname) || !window.supabase) { gbody.innerHTML = ''; offlineOr('network'); return }
    if (TOUR) { startPreview(); return }
    sb = window.supabase.createClient(URL_, KEY, { auth: { persistSession: true, storageKey: 'tomolo-studio-auth', detectSessionInUrl: true, flowType: 'implicit' } });
    var done = false;
    sb.auth.onAuthStateChange(function (ev, session) { if (session && session.user && !done) { done = true; gbody.innerHTML = '<p>Opening Studio…</p>'; loadMe(session.user) } });
    withTimeout(sb.auth.getSession(), 6000).then(function (r) { if (!done && !(r.data && r.data.session)) showEmailStep() }, function () { if (!done) showEmailStep() });
  }
  start();
})();
