/* Tomolo prices and plans. To add a currency: add a line to CUR here, a price column in tomolo_plans and tomolo_classes, and the code to the payments check.
   Each currency has its own price set by us. We never convert, so the price shown is the price paid. */
(function () {
  'use strict';
  var CUR = { LKR: { col: 'price_lkr', label: 'Rs', name: 'Sri Lankan rupees', loc: 'en-LK', min: 0 }, USD: { col: 'price_usd', label: '$', name: 'US dollars', loc: 'en-US', min: 2 } }, KEY = 'tomolo.currency';
  function guess() { try { return /Colombo/.test(Intl.DateTimeFormat().resolvedOptions().timeZone) ? 'LKR' : 'USD' } catch (e) { return 'USD' } }
  var cur; try { cur = localStorage.getItem(KEY) } catch (e) {} if (!CUR[cur]) cur = guess();
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c] }) }
  function fmt(n, c) { c = c || cur; n = Number(n); var d = c === 'LKR' || n % 1 === 0 ? 0 : 2; return CUR[c].label + (c === 'LKR' ? ' ' : '') + n.toLocaleString(CUR[c].loc, { minimumFractionDigits: d, maximumFractionDigits: d }) }
  /* the price in the chosen currency, or in the one it does have */
  function pick(o) { var v = o[CUR[cur].col]; if (v != null && v !== '') return { n: +v, c: cur, own: true }; for (var k in CUR) { var w = o[CUR[k].col]; if (w != null && w !== '') return { n: +w, c: k, own: false } } return null }
  function has(o, c) { var v = o[CUR[c].col]; return v != null && v !== '' && +v > 0 }
  function sw() { return '<div class="tm-seg" role="group" aria-label="Currency">' + Object.keys(CUR).map(function (k) { return '<button type="button" data-cur="' + k + '" aria-pressed="' + (k === cur) + '" title="' + CUR[k].name + '"><b>' + CUR[k].label + '</b> ' + k + '</button>' }).join('') + '</div>' }
  function set(c) { if (!CUR[c] || c === cur) return; cur = c; try { localStorage.setItem(KEY, c) } catch (e) {} document.dispatchEvent(new CustomEvent('tomolo:currency', { detail: c })) }
  document.addEventListener('click', function (e) { var b = e.target.closest && e.target.closest('[data-cur]'); if (!b) return; var c = b.dataset.cur, box = b.closest('[data-plans],#market'); set(c); var n = (box || document).querySelector('[data-cur="' + c + '"]'); if (n) n.focus({ preventScroll: true }) });

  var PLANS = [
    { id: 'free', name: 'Free', tagline: '', price_lkr: 0, price_usd: 0, period: 'free', sort: 1, features: ['5 credits every day', 'First lesson of every language free', 'Calls with Tomo, up to 40 replies a day'] },
    { id: 'korean_plus', name: 'Korean Plus', tagline: 'Full access', price_lkr: 1490, price_usd: 4.99, period: 'month', highlight: true, sort: 2, features: ['No credit limit on any lesson', 'All six languages and every new lesson', 'Calls with Tomo, up to 120 replies a day', 'Practice exams 2 and 3, and each new one we add'] },
    { id: 'korean_plus_year', name: 'Korean Plus, one year', tagline: 'Best price', price_lkr: 11990, price_usd: 39.99, period: 'year', highlight: true, sort: 3, features: ['No credit limit on any lesson', 'All six languages and every new lesson', 'Calls with Tomo, up to 120 replies a day', 'Practice exams 2 and 3, and each new one we add'] },
    { id: 'exam_pass', name: 'Exam pass', tagline: 'One exam season', price_lkr: 3490, price_usd: 11.99, period: 'once', sort: 4, features: ['Three months with no credit limit', 'One payment for one exam season', 'Calls with Tomo, up to 120 replies a day', 'Practice exams 2 and 3, and each new one we add'] },
    { id: 'schools', name: 'Schools', tagline: '', price_lkr: null, price_usd: null, period: 'class', sort: 5, features: ['Classes, homework and grades', 'Speaking homework by phone, with a report', 'Join codes and attendance', 'Tomolo courses or your own'] }];
  var bill = 'year', live = false;
  function pair(p) { return PLANS.filter(function (x) { return x.id === (p.period === 'month' ? p.id + '_year' : p.id.replace(/_year$/, '')) && x.id !== p.id })[0] }
  function saving(m, y) { var a = pick(m), b = pick(y); return a && b && a.c === b.c && a.n > 0 ? Math.round((1 - b.n / (a.n * 12)) * 100) : 0 }
  function draw(box) {
    var months = PLANS.filter(function (p) { return p.period === 'month' && pair(p) }), best = months.reduce(function (s, m) { return Math.max(s, saving(m, pair(m))) }, 0);
    var show = PLANS.filter(function (p) { var q = pair(p); return !q || (p.period !== 'month' && p.period !== 'year') || p.period === bill });
    box.innerHTML = '<div class="tp-bar">' + (months.length ? '<div class="tm-seg" role="group" aria-label="How often you pay"><button type="button" data-bill="month" aria-pressed="' + (bill === 'month') + '">Monthly</button><button type="button" data-bill="year" aria-pressed="' + (bill === 'year') + '">Yearly' + (best > 0 ? ' <em>save ' + best + '%</em>' : '') + '</button></div>' : '') + sw() + '</div>' + (box.closest('#plans') ? '' : '<h2 class="sr">Plans</h2>') + '<div class="tp-grid">' + show.map(function (p) {
      var a = pick(p), q = pair(p), big, sub, cta, href;
      if (p.period === 'free') { big = fmt(0); sub = 'Free for as long as you like'; cta = 'Start free'; href = 'index.html#languages' }
      else if (!a) { big = 'Let’s talk'; sub = p.period === 'class' ? 'Priced for your number of students' : 'Ask us for the price'; cta = p.period === 'class' ? 'Ask for a quote' : 'Contact us'; href = p.period === 'class' ? 'lms.html#ask' : 'contact.html' }
      else { cta = live ? 'Get ' + p.name.replace(/,.*$/, '') : 'Tell me when it opens'; href = 'checkout.html#plan-' + p.id;
        if (p.period === 'year') { big = fmt(a.c === 'LKR' ? Math.round(a.n / 12) : Math.round(a.n / 12 * 100) / 100, a.c); sub = 'a month. You pay ' + fmt(a.n, a.c) + ' once for the year' + (q && saving(q, p) > 0 ? ', and save ' + fmt(pick(q).n * 12 - a.n, a.c) : '') }
        else { big = fmt(a.n, a.c); sub = { month: 'a month. It doesn’t renew by itself', once: p.id === 'exam_pass' ? 'once, for three months' : 'one payment', 'class': 'for each class' }[p.period] || '' }
        if (!a.own) sub += '. Only sold in ' + CUR[a.c].name }
      return '<article class="tp-card' + (p.highlight ? ' hot' : '') + '">' + (p.highlight ? '<img class="tp-art" src="img/tomolo/lo_cheer.webp" alt="" width="120" height="120" loading="lazy">' : '') + '<h3>' + esc(p.name.replace(/,.*$/, '')) + '</h3><p class="tp-price">' + esc(big) + '</p><p class="tp-sub">' + esc(sub) + '</p><ul>' + (p.features || []).map(function (f) { return '<li>' + esc(f) + '</li>' }).join('') + '</ul><a class="tp-btn" href="' + href + '"' + (/^checkout/.test(href) ? ' data-checkout="' + esc(p.id) + '"' : p.period === 'free' ? ' data-free' : '') + '>' + esc(cta) + '</a></article>' }).join('') + '</div>' +
      '<div data-trialbox></div><p class="tp-foot">' + (live ? 'Pay by bank transfer and upload your slip. Card payments are opening soon.' : 'Korean Plus opens soon. Leave your email and we’ll tell you first.') + '</p>';
  }
  function all() { [].forEach.call(document.querySelectorAll('[data-plans]'), draw); if (window.TomoloCredits) TomoloCredits.paint() }
  document.addEventListener('click', function (e) { var b = e.target.closest && e.target.closest('[data-plans] [data-bill]'); if (!b) return; bill = b.dataset.bill; var box = b.closest('[data-plans]'); all(); box.querySelector('[data-bill="' + bill + '"]').focus({ preventScroll: true }) });
  document.addEventListener('click', function (e) { var a = e.target.closest && e.target.closest('[data-free]'), h = document.querySelector('.hero [data-onboard]'); if (a && h) { e.preventDefault(); h.click() } });
  document.addEventListener('tomolo:currency', all);
  window.TomoloMoney = { CUR: CUR, cur: function () { return cur }, set: set, fmt: fmt, pick: pick, has: has, swtch: sw, plans: function () { return PLANS }, live: function () { return live }, setLive: function (v) { if (live !== v) { live = v; all() } }, pair: pair, saving: saving, setPlans: function (p) { if (p && p.length) { PLANS = p; all() } } };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', all); else all();
})();
