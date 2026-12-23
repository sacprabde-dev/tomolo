/* Showcase links: saga.html?demo=<game> jumps straight into one improved scene. */
(function () {
  var q = new URLSearchParams(location.search).get('demo'); if (!q) return;
  var D = {
    story: ['g1', 1, 2], bridge: ['g1', 1, 2], lantern: ['g1', 1, 3], catch: ['g1', 1, 3], pop: ['g1', 1, 3],
    sled: ['g2', 4, 5], boss: ['g2', 4, 6], seesaw: ['g1', 5, 6], stamp: ['g2', 4, 6], tide: ['g2', 4, 8], beam: ['g2', 4, 8], forge: ['g2', 2, 8]
  }[q];
  if (!D) return;
  function go() {
    if (!window.GajaSaga) return setTimeout(go, 200);
    GajaSaga.episode(D[0], D[1], D[2], 1);
    if (q === 'story') return;
    setTimeout(function () {
      GajaSaga.mission(q);
      var n = 0, t = setInterval(function () { var b = document.getElementById('mgo2'); if (b) { b.click(); clearInterval(t); } if (++n > 30) clearInterval(t); }, 150);
    }, 700);
  }
  if (document.readyState === 'complete') setTimeout(go, 300); else addEventListener('load', function () { setTimeout(go, 300); });
})();
