/* Tomolo prices and plans.
   Rupee and dollar prices are set by us. Every other currency is worked out from the dollar price with the rate in Studio (Site settings, Currencies)
   and rounded up to a tidy step. The database does the same sum before it takes a payment, so the price shown is the price paid.
   To add a currency: a line in CUR here, the same step in tomolo_price() in the database, and a line in Studio. */
(function () {
  'use strict';
  var CUR = {
    LKR: { col: 'price_lkr', label: 'Rs ', name: 'Sri Lankan rupee', loc: 'en-LK', dec: 0 }, USD: { col: 'price_usd', label: '$', name: 'US dollar', loc: 'en-US', dec: 2 },
    EUR: { rate: 0.9375, step: .1, label: '€', name: 'Euro', dec: 2 }, GBP: { rate: 0.7846, step: .1, label: '£', name: 'British pound', dec: 2 },
    AUD: { rate: 1.542, step: .1, label: 'A$', name: 'Australian dollar', dec: 2 }, CAD: { rate: 1.4386, step: .1, label: 'C$', name: 'Canadian dollar', dec: 2 }, SGD: { rate: 1.3018, step: .1, label: 'S$', name: 'Singapore dollar', dec: 2 },
    INR: { rate: 92.81, step: 1, label: '₹', name: 'Indian rupee', loc: 'en-IN', dec: 0 }, AED: { rate: 3.6725, step: .5, label: 'AED ', name: 'UAE dirham', dec: 2 },
    JPY: { rate: 161.83, step: 10, label: '¥', name: 'Japanese yen', dec: 0 }, KRW: { rate: 1337.5, step: 100, label: '₩', name: 'South Korean won', dec: 0 } }, KEY = 'tomolo.currency', ACC = {};
  var ZONE = [[/Colombo/, 'LKR'], [/Kolkata|Calcutta/, 'INR'], [/London|Belfast/, 'GBP'], [/^Australia/, 'AUD'], [/Toronto|Vancouver|Edmonton|Winnipeg|Halifax/, 'CAD'], [/Singapore/, 'SGD'], [/Dubai/, 'AED'], [/Tokyo/, 'JPY'], [/Seoul/, 'KRW'], [/Paris|Berlin|Madrid|Rome|Amsterdam|Brussels|Vienna|Dublin|Lisbon|Athens|Helsinki/, 'EUR']];
  function guess() { try { var z = Intl.DateTimeFormat().resolvedOptions().timeZone; for (var i = 0; i < ZONE.length; i++) if (ZONE[i][0].test(z)) return ZONE[i][1] } catch (e) {} return 'USD' }
  var cur; try { cur = localStorage.getItem(KEY) } catch (e) {} if (!CUR[cur]) cur = guess();
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c] }) }
  function fmt(n, c) { c = c || cur; n = Number(n); var C = CUR[c] || { label: c + ' ', dec: 2 }, d = n % 1 === 0 ? 0 : C.dec; return C.label + n.toLocaleString(C.loc || 'en-US', { minimumFractionDigits: d, maximumFractionDigits: d }) }
  /* one item's price in one currency, or null */
  function at(o, c) { var C = CUR[c], v = o[C.col || 'price_usd']; if (v == null || v === '') return null; return C.col ? +v : +(Math.ceil(+v * C.rate / C.step - 1e-6) * C.step).toFixed(2) }
  /* the price in the chosen currency, or in the one it does have */
  function pick(o) { var v = at(o, cur); if (v != null) return { n: v, c: cur, own: true }; var k = ['USD', 'LKR'].filter(function (c) { return at(o, c) != null })[0]; return k ? { n: at(o, k), c: k, own: false } : null }
  function has(o, c) { return at(o, c) > 0 }
  function sw(o) { return '<label class="tm-cur"><span>Currency</span><select data-cur aria-label="Currency">' + Object.keys(CUR).filter(function (k) { return !CUR[k].off && (!o || has(o, k)) }).map(function (k) { return '<option value="' + k + '"' + (k === cur ? ' selected' : '') + '>' + k + ' · ' + CUR[k].name + '</option>' }).join('') + '</select></label>' }
  /* rates and accounts that the team set in Studio */
  function setRates(v) { if (!v || !v.list) return; var hit = false; for (var k in v.list) { var C = CUR[k], x = v.list[k] || {}; if (!C) continue; if (x.account && x.account.no) ACC[k] = x.account; if (C.col) continue; if (+x.rate > 0 && +x.rate !== C.rate) { C.rate = +x.rate; hit = true } if (!!C.off !== (x.on === false)) { C.off = x.on === false; hit = true } } if (CUR[cur].off) { cur = 'USD'; hit = true } if (hit) document.dispatchEvent(new CustomEvent('tomolo:currency', { detail: cur })) }
  function set(c) { if (!CUR[c] || c === cur) return; cur = c; try { localStorage.setItem(KEY, c) } catch (e) {} document.dispatchEvent(new CustomEvent('tomolo:currency', { detail: c })) }
  document.addEventListener('change', function (e) { var b = e.target; if (!b.matches || !b.matches('select[data-cur]')) return; var c = b.value, box = b.closest('[data-plans],#market'); set(c); var n = (box && box.isConnected ? box : document).querySelector('select[data-cur]'); if (n) n.focus({ preventScroll: true }) });

  var PLANS = [
    { id: 'free', name: 'Free', tagline: '', price_lkr: 0, price_usd: 0, period: 'free', sort: 1, features: ['5 credits every day', 'First lesson of every language free', 'Calls with Tomo, up to 40 replies a day'] },
    { id: 'korean_plus', name: 'Tomolo Plus', tagline: 'Full access', price_lkr: 1490, price_usd: 4.99, period: 'month', highlight: true, sort: 2, features: ['No credit limit on any lesson', 'All six languages and every new lesson', 'Calls with Tomo, up to 120 replies a day', 'Practice exams 2 and 3, and each new one we add'] },
    { id: 'korean_plus_year', name: 'Tomolo Plus, one year', tagline: 'Best price', price_lkr: 11990, price_usd: 39.99, period: 'year', highlight: true, sort: 3, features: ['No credit limit on any lesson', 'All six languages and every new lesson', 'Calls with Tomo, up to 120 replies a day', 'Practice exams 2 and 3, and each new one we add'] },
    { id: 'exam_pass', name: 'Exam pass', tagline: 'One exam season', price_lkr: 3490, price_usd: 11.99, period: 'once', sort: 4, features: ['Three months with no credit limit', 'One payment for one exam season', 'Calls with Tomo, up to 120 replies a day', 'Practice exams 2 and 3, and each new one we add'] },
    { id: 'schools', name: 'Schools', tagline: '', price_lkr: null, price_usd: null, period: 'class', sort: 5, features: ['Classes, homework and grades', 'Speaking homework by phone, with a report', 'Join codes and attendance', 'Tomolo courses or your own'] }];
  var bill = 'year', live = false;
  /* the plan was called Korean Plus before Tomolo had six languages */
  function nice(n) { return String(n || '').replace(/^Korean Plus/, 'Tomolo Plus') }
  function pair(p) { return PLANS.filter(function (x) { return x.id === (p.period === 'month' ? p.id + '_year' : p.id.replace(/_year$/, '')) && x.id !== p.id })[0] }
  function saving(m, y) { var a = pick(m), b = pick(y); return a && b && a.c === b.c && a.n > 0 ? Math.round((1 - b.n / (a.n * 12)) * 100) : 0 }
  function draw(box) {
    var rows = '', months = PLANS.filter(function (p) { return p.period === 'month' && pair(p) }), best = months.reduce(function (s, m) { return Math.max(s, saving(m, pair(m))) }, 0);
    var show = PLANS.filter(function (p) { var q = pair(p); return !q || (p.period !== 'month' && p.period !== 'year') || p.period === bill }).sort(function (x, y) { return (y.highlight ? 1 : 0) - (x.highlight ? 1 : 0) });
    box.innerHTML = '<div class="tp-bar">' + (months.length ? '<div class="tm-seg" role="group" aria-label="How often you pay"><button type="button" data-bill="month" aria-pressed="' + (bill === 'month') + '">Monthly</button><button type="button" data-bill="year" aria-pressed="' + (bill === 'year') + '">Yearly' + (best > 0 ? ' <em>save ' + best + '%</em>' : '') + '</button></div>' : '') + sw() + '</div>' + (box.closest('#plans') ? '' : '<h2 class="sr">Plans</h2>') + '<div class="tp-grid">' + show.map(function (p) {
      var a = pick(p), q = pair(p), big, sub, cta, href;
      if (p.period === 'free') { big = fmt(0); sub = 'Free for as long as you like'; cta = 'Start free'; href = 'index.html#languages' }
      else if (!a) { big = 'Let’s talk'; sub = p.period === 'class' ? 'Priced for your number of students' : 'Ask us for the price'; cta = p.period === 'class' ? 'Ask for a quote' : 'Contact us'; href = p.period === 'class' ? 'lms.html#ask' : 'contact.html' }
      else { cta = live ? 'Get ' + p.name.replace(/,.*$/, '') : 'Tell me when it opens'; href = 'checkout.html#plan-' + p.id;
        if (p.period === 'year') { big = fmt(CUR[a.c].dec ? Math.round(a.n / 12 * 100) / 100 : Math.round(a.n / 12), a.c); sub = 'a month. You pay ' + fmt(a.n, a.c) + ' once for the year' + (q && saving(q, p) > 0 ? ', and save ' + fmt(pick(q).n * 12 - a.n, a.c) : '') }
        else { big = fmt(a.n, a.c); sub = { month: 'a month. It doesn’t renew by itself', once: p.id === 'exam_pass' ? 'once, for three months' : 'one payment', 'class': 'for each class' }[p.period] || '' }
        if (!a.own) sub += '. Only sold in ' + CUR[a.c].name }
      if (p.period === 'once' || p.period === 'class') { rows += '<li><div><h3>' + esc(p.name) + '</h3><p>' + (p.period === 'once' ? 'Everything in Plus for one exam season.' : 'Classes, homework, attendance and reports.') + '</p></div><div class="tp-rp"><b>' + esc(big) + '</b><span>' + esc(p.period === 'once' ? sub : 'By number of students') + '</span></div><a class="tp-btn" href="' + href + '"' + (/^checkout/.test(href) ? ' data-checkout="' + esc(p.id) + '"' : '') + ' aria-label="' + esc(p.name + ': ' + cta) + '">' + esc(p.period === 'once' && !live ? 'Tell me' : cta) + '</a></li>'; return '' }
      return '<article class="tp-card' + (p.highlight ? ' hot' : '') + '">' + (p.highlight ? '<img class="tp-art" src="img/tomolo/lo_cheer.webp" alt="" width="120" height="120" loading="lazy">' : '') + '<h3>' + esc(p.name.replace(/,.*$/, '')) + '</h3><p class="tp-price' + (big.length > 7 ? ' lg' : '') + '">' + esc(big) + '</p><p class="tp-sub">' + esc(sub) + '</p><ul>' + (p.features || []).map(function (f) { return '<li>' + esc(f) + '</li>' }).join('') + '</ul><a class="tp-btn" href="' + href + '"' + (/^checkout/.test(href) ? ' data-checkout="' + esc(p.id) + '"' : p.period === 'free' ? ' data-free' : '') + '>' + esc(cta) + '</a></article>' }).join('') + '</div>' + (rows ? '<ul class="tp-rows">' + rows + '</ul>' : '') +
      '<div data-trialbox></div><p class="tp-foot">' + (live ? 'Pay by bank transfer and upload your slip. Card payments are opening soon.' : 'Tomolo Plus opens soon. Leave your email and we’ll tell you first.') + '</p>';
  }
  function all() { [].forEach.call(document.querySelectorAll('[data-plans]'), draw); var y = PLANS.filter(function (p) { return p.period === 'year' })[0], v = y && pick(y); if (v && v.n) [].forEach.call(document.querySelectorAll('[data-from]'), function (e) { e.textContent = ', from ' + fmt(CUR[v.c].dec ? Math.round(v.n / 12 * 100) / 100 : Math.round(v.n / 12), v.c) + ' a month' }); if (window.TomoloCredits) TomoloCredits.paint() }
  document.addEventListener('click', function (e) { var b = e.target.closest && e.target.closest('[data-plans] [data-bill]'); if (!b) return; bill = b.dataset.bill; var box = b.closest('[data-plans]'); all(); box.querySelector('[data-bill="' + bill + '"]').focus({ preventScroll: true }) });
  document.addEventListener('click', function (e) { var a = e.target.closest && e.target.closest('[data-free]'), h = document.querySelector('.hero [data-onboard]'); if (a && h) { e.preventDefault(); h.click() } });
  document.addEventListener('tomolo:currency', all);
  window.TomoloMoney = { CUR: CUR, cur: function () { return cur }, set: set, fmt: fmt, pick: pick, has: has, swtch: sw, at: at, setRates: setRates, account: function (c) { return ACC[c] }, plans: function () { return PLANS }, live: function () { return live }, setLive: function (v) { if (live !== v) { live = v; all() } }, pair: pair, saving: saving, setPlans: function (p) { if (p && p.length) { p.forEach(function (x) { x.name = nice(x.name) }); PLANS = p; all() } }, nice: nice };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', all); else all();
})();
