/* Tomolo Classroom — real cloud backend (Supabase).
   Gives lms.js the same small interface it already uses for a shared database
   (collection().onSnapshot, doc().set/update/delete), plus sign-in, joining and uploads.
   Security lives on the server (row-level security + guard trigger): see the lms_classroom migration.
   If Supabase can't be reached (offline, or inside a preview that blocks it), lms.js stays in demo mode. */
(function () {
  'use strict';
  var URL = 'https://pramssssgewngrjxwanr.supabase.co';
  var KEY = 'sb_publishable_rF2ih1rjhA9DNtj6ANcJOw_EFXHUh0U';
  var COLS = ['institutes', 'classes', 'members', 'materials', 'assignments', 'submissions', 'schemes', 'attendance', 'posts', 'comments'];
  if (/[?&]demo\b/.test(location.search)) return;

  var sb = null, session = null, cache = {}, subs = {}, tcode = null, channel = null;
  COLS.forEach(function (c) { cache[c] = {}; subs[c] = []; });

  function reachable() {
    return new Promise(function (res) {
      var done = false, t = setTimeout(function () { if (!done) { done = true; res(false); } }, 3500);
      try {
        fetch(URL + '/auth/v1/health', { headers: { apikey: KEY } }).then(function (r) { if (!done) { done = true; clearTimeout(t); res(r.ok); } })
          .catch(function () { if (!done) { done = true; clearTimeout(t); res(false); } });
      } catch (e) { done = true; clearTimeout(t); res(false); }
    });
  }
  function myInst() { var m = session && cache.members[session.user.id]; return m ? m.instituteId : null; }
  function emit(c) {
    var docs = Object.keys(cache[c]).map(function (id) {
      var d = cache[c][id];
      if (c === 'institutes' && tcode && id === myInst()) d = Object.assign({}, d, { teacherCode: tcode });
      return { id: id, data: function () { return d; } };
    });
    var snap = { docs: docs, metadata: { fromCache: false } };
    subs[c].forEach(function (s) { try { s(snap); } catch (e) { console.error(e); } });
  }
  async function loadAll() {
    var rows = [], from = 0;
    for (;;) {
      var r = await sb.from('lms_docs').select('col,id,data').range(from, from + 999);
      if (r.error) throw r.error;
      rows = rows.concat(r.data); if (r.data.length < 1000) break; from += 1000;
    }
    COLS.forEach(function (c) { cache[c] = {}; });
    rows.forEach(function (x) { if (cache[x.col]) cache[x.col][x.id] = x.data; });
    tcode = null;
    var me = session && cache.members[session.user.id];
    if (me && me.role === 'admin') { var t = await sb.rpc('lms_teacher_code'); if (!t.error) tcode = t.data; }
    COLS.forEach(emit);
  }
  function listen() {
    if (channel) sb.removeChannel(channel);
    channel = sb.channel('lms-docs').on('postgres_changes', { event: '*', schema: 'public', table: 'lms_docs' }, function (p) {
      var row = p.new && p.new.col ? p.new : p.old; if (!row || !cache[row.col]) return;
      if (p.eventType === 'DELETE') delete cache[row.col][row.id]; else cache[row.col][row.id] = p.new.data;
      emit(row.col);
    }).subscribe();
  }
  async function write(op, col, id, data) {
    var inst = col === 'institutes' ? id : (myInst() || (data && data.instituteId));
    if (op === 'delete') {
      var d = await sb.from('lms_docs').delete().eq('col', col).eq('id', id);
      if (d.error) throw d.error; delete cache[col][id]; emit(col); return;
    }
    var full = op === 'update' ? Object.assign({}, cache[col][id] || {}, data) : data;
    if (col === 'institutes' && full.teacherCode) tcode = String(full.teacherCode).toUpperCase();
    var r = await sb.from('lms_docs').upsert({ col: col, id: id, institute_id: inst, data: full }).select('data').single();
    if (r.error) throw r.error;
    cache[col][id] = r.data.data; emit(col);
  }

  var api = {
    available: false,
    async connect() {
      if (!window.supabase || !(await reachable())) return false;
      sb = supabase.createClient(URL, KEY, { auth: { persistSession: true, storageKey: 'gaja-lms-auth', detectSessionInUrl: true } });
      var s = await sb.auth.getSession(); session = s.data.session;
      sb.auth.onAuthStateChange(function (ev, s2) { var was = session && session.user.id; session = s2; if ((s2 && s2.user.id) !== was) location.reload(); });
      api.available = true; return true;
    },
    signedIn: function () { return !!session; },
    db: {
      collection: function (c) { return { onSnapshot: function (cb, err) { subs[c].push(cb); if (!api._loading) { api._loading = loadAll().then(listen).catch(function (e) { (err || console.error)({ code: e.code || 'load_failed', message: e.message }); }); } return function () {}; } }; },
      doc: function (path) { var p = path.split('/'); return {
        set: function (d) { return write('set', p[0], p[1], d); },
        update: function (d) { return write('update', p[0], p[1], d); },
        delete: function () { return write('delete', p[0], p[1]); } }; }
    },
    user: {
      id: async function () { return session ? session.user.id : null; },
      me: async function () { var u = session && session.user; return u ? { name: (u.user_metadata && u.user_metadata.name) || '' , email: u.email } : null; },
      canEdit: async function () { return false; },
      can: async function () { return true; }
    },
    assets: {
      upload: async function (file) {
        var inst = myInst(); if (!inst || !session) throw new Error('Join a class before uploading.');
        var safe = file.name.replace(/[^\w.\-]+/g, '_').slice(-80);
        var path = inst + '/' + session.user.id + '/' + Date.now().toString(36) + '-' + safe;
        var r = await sb.storage.from('lms-files').upload(path, file, { contentType: file.type || 'application/octet-stream' });
        if (r.error) throw r.error;
        return { id: path, path: path, url: '', contentType: file.type };
      }
    },
    async join(code, name) { var r = await sb.rpc('lms_join', { p_code: code, p_name: name }); if (r.error) throw r.error; await loadAll(); listen(); return r.data; },
    async createInstitute(f) { var r = await sb.rpc('lms_create_institute', f); if (r.error) throw r.error; await loadAll(); listen(); return r.data; },
    async signIn(email) {
      var r = await sb.auth.signInWithOtp({ email: email, options: { emailRedirectTo: location.href.split('#')[0] } });
      if (r.error) throw r.error; return true;
    },
    async signOut() { await sb.auth.signOut(); },
    async openFile(path) {
      var r = await sb.storage.from('lms-files').createSignedUrl(path, 120);
      if (r.error) throw r.error; window.open(r.data.signedUrl, '_blank', 'noopener');
    }
  };
  // private files open through short-lived links
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('[data-sbpath]'); if (!a) return;
    e.preventDefault(); api.openFile(a.getAttribute('data-sbpath')).catch(function (er) { if (window.gajaToast) gajaToast('⚠️ Could not open the file: ' + er.message); });
  });
  window.GajaLMSCloud = api;
})();
