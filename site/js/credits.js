/* Tomolo credits: 5 free every day, a new lesson costs 2, games give a little back (up to 3 a day). Tomolo Plus has no limit.
   Kept on the device for now, so treat it as a friendly limit, not a lock: paid access itself is granted only by the server. */
(function () {
  'use strict';
  var K = 'tomolo.credits', DAILY = 5, COST = 2, GAME_MAX = 3, CAP = 10;
  function day() { var d = new Date(); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate() }
  function read() { var c; try { c = JSON.parse(localStorage.getItem(K)) } catch (e) {} c = c || { n: 0, day: '', games: 0, open: [] };
    if (c.day !== day()) { c.n = Math.min(CAP, Math.max(0, c.n) + DAILY); c.day = day(); c.games = 0; write(c) } return c }
  function write(c) { try { localStorage.setItem(K, JSON.stringify(c)) } catch (e) {} document.dispatchEvent(new CustomEvent('tomolo:credits', { detail: c })) }
  /* what was finished today, for the numbered steps in today.js */
  window.TomoloDay = { get: function () { var t = get('tomolo.today'); return t && t.d === day() ? t : { d: day() } }, did: function (k, v) { var t = this.get(); t[k] = v || 1; try { localStorage.setItem('tomolo.today', JSON.stringify(t)) } catch (e) {} } };
  function get(k) { try { return JSON.parse(localStorage.getItem(k)) } catch (e) { return null } }
  function paid() { var p = get('tomolo.plus'); return !!p && new Date(p) > new Date() }
  /* The free week: one tap, no card, nothing to cancel. It ends by itself and everything opened in it stays open. */
  var TK = 'tomolo.trial', TDAYS = 7;
  function trial() { var t = get(TK); return t && t.start ? { start: t.start, end: t.start + TDAYS * 864e5, on: Date.now() < t.start + TDAYS * 864e5, seen: !!t.seen, base: t.base || { l: 0, w: 0 } } : null }
  function tally() { var L = get('tomolo.lessons') || {}, l = 0; Object.keys(L).forEach(function (k) { l += ((L[k] || {}).done || []).length }); return { l: l, w: ((get('tomolo.visit') || {}).words || []).length } }
  function startTrial() { if (trial() || paid()) return false; try { localStorage.setItem(TK, JSON.stringify({ start: Date.now(), base: tally() })) } catch (e) { return false } window.tomoloTrack && tomoloTrack('trial_start', {}); chip(); document.dispatchEvent(new Event('tomolo:trial')); return true }
  function plus() { var t = trial(); return paid() || !!(t && t.on) }
  function chip() { var c = read(), t = paid() ? 'Plus' : plus() ? 'No limit' : String(c.n);
    document.querySelectorAll('[data-credits]').forEach(function (e) { e.textContent = t; e.setAttribute('aria-label', plus() ? 'No credit limit right now' : c.n + ' credits left today') }) }
  window.TomoloCredits = { COST: COST, GAME_MAX: GAME_MAX, left: function () { return read().n }, gamesLeft: function () { return Math.max(0, GAME_MAX - read().games) }, plus: plus, paid: paid, trial: trial, startTrial: startTrial, paint: function () { paint() },
    /* first unit of every language is free; a unit you have opened stays open */
    canOpen: function (id, unit) { var c = read(); return plus() || unit === 1 || (c.open || []).indexOf(id) > -1 || c.n >= COST },
    open: function (id, unit) { var c = read(); c.open = c.open || []; if (unit === 1 || c.open.indexOf(id) > -1) return true; if (plus()) { c.open.push(id); write(c); return true } if (c.n < COST) return false; c.n -= COST; c.open.push(id); write(c); return true },
    /* used by the Korean app and Dalbi's flashcards, so there is one wallet and one daily limit */
    set: function (n) { var c = read(); c.n = Math.max(0, Math.min(CAP, n)); write(c) },
    earn: function () { var c = read(); if (c.games >= GAME_MAX) return false; c.games++; c.n = Math.min(CAP, c.n + 1); write(c); return true },
    refresh: chip };
  window.tomoloGameDone = function (game, won) {
    var c = read(), msg; if (!won) return;
    if (plus()) msg = 'Nice round!'; else if (c.games >= GAME_MAX) msg = 'Nice round! You have today’s ' + GAME_MAX + ' game credits already.';
    else { c.games++; c.n = Math.min(CAP, c.n + 1); write(c); msg = '+1 credit. ' + c.n + ' to spend on lessons.' }
    var d = document.createElement('a'); d.href = (document.documentElement.dataset.root || '') + 'index.html#languages'; d.textContent = msg + ' Go to lessons →'; d.setAttribute('role', 'status');
    d.style.cssText = 'position:fixed;left:50%;top:16px;transform:translateX(-50%);z-index:9999;width:max-content;max-width:calc(100vw - 32px);text-align:center;padding:12px 18px;border-radius:999px;background:#191C33;color:#fff;font:700 15px system-ui,sans-serif;text-decoration:none;box-shadow:0 18px 40px -18px rgba(0,0,0,.6)';
    document.body.appendChild(d); setTimeout(function () { d.remove() }, 6500);
  };
  document.addEventListener('tomolo:credits', chip); chip();
  document.addEventListener('click', function (e) { var b = e.target.closest && e.target.closest('[data-trial]'); if (!b) return; if (startTrial() || plus()) { if (b.dataset.trial === 'reload') location.reload(); else paint() } });
  /* [data-trialbox] shows one honest card: offer, running, or what the week gave you */
  function paint() { if (plus()) [].forEach.call(document.querySelectorAll('.pl-b [data-trial]'), function (b) { var a = document.createElement('a'); a.className = b.className; a.href = 'index.html#languages'; a.textContent = 'Everything is open now'; b.replaceWith(a) }); [].forEach.call(document.querySelectorAll('[data-trialbox]'), function (box) { var t = trial(), h = '', FREE = Math.floor(DAILY * 7 / COST);
    if (paid()) h = ''; else if (!t) h = '<div class="trl"><div><b>Try a week with no limit</b><p>Open any lesson for 7 days. No card and nothing to cancel. After that you’re back on 5 free credits a day.</p></div><button type="button" class="btn b-main" data-trial>Start my free week</button></div>';
    else if (t.on) { var d = new Date(t.end); h = '<div class="trl on" role="status"><div><b>Your free week is on</b><p>No credit limit until ' + d.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' }) + '. It ends by itself.</p></div><a class="btn b-main" href="index.html#languages">Pick a lesson</a></div>' }
    else { var n = tally(), l = Math.max(0, n.l - t.base.l), w = Math.max(0, n.w - t.base.w); h = '<div class="trl"><div><b>' + (l ? 'In your free week you finished ' + l + ' lesson' + (l === 1 ? '' : 's') + (w ? ' and met ' + w + ' new words' : '') : 'Your free week has ended') + '</b><p>Every lesson you opened is still yours, and you have 5 free credits a day. ' + (l > FREE ? 'Free credits cover about ' + FREE + ' new lessons a week, so at your pace Plus would save you waiting.' : 'Free credits cover about ' + FREE + ' new lessons a week, so the free plan fits your pace.') + '</p></div>' + (l > FREE ? '<a class="btn b-main" href="pricing.html">See plans</a>' : '<a class="btn b-main" href="index.html#languages">Keep learning free</a>') + '</div>' }
    box.innerHTML = h }) }
  document.addEventListener('DOMContentLoaded', paint); if (document.readyState !== 'loading') paint();
})();
