/* Recorded voice for every lesson word and sentence, so sound never depends on what the phone has installed.
   window.TOMOLO_VOICE (voice-data.js) says where each line sits: lang -> text -> [group, start, length] in seconds ("m|" in front: the man's voice).
   Sinhala and Tamil have no recordings yet and still use the device's own voice. */
(function () {
  var D = window.TOMOLO_VOICE || {}, F = {}, cur = null, tm = null, id = 0;
  function find(l, t, man) { var d = D[l]; if (!d || !t) return null; t = String(t).trim(); return (man && d['m|' + t]) || d[t] || d['m|' + t] || d[t.replace(/[.。]$/, '')] || null }
  function load(g) { var f = F[g]; if (f) return f; f = F[g] = { a: null };
    f.p = fetch('audio/voice/' + g + '.mp3').then(function (r) { if (!r.ok) throw 0; return r.blob() }).then(function (b) { return new Promise(function (ok, no) { var a = new Audio(); a.preload = 'auto'; a.src = URL.createObjectURL(b.type ? b : new Blob([b], { type: 'audio/mpeg' })); a.onloadedmetadata = function () { f.a = a; ok(a) }; a.onerror = no; a.load() }) });
    f.p.catch(function () { delete F[g] }); return f }
  function stop() { id++; clearTimeout(tm); if (cur) { try { cur.pause() } catch (e) {} cur = null } }
  function play(l, t, o) { o = o || {}; var x = find(l, t, o.man); if (!x) return false; stop(); var my = id, rate = o.rate || 1, over = false, f = load(x[0]);
    function end() { if (over || my !== id) return; over = true; stop(); o.done && o.done() }
    function go(a) { if (my !== id) return; cur = a; a.playbackRate = rate; try { a.preservesPitch = a.webkitPreservesPitch = true } catch (e) {} a.currentTime = x[1];
      var p = a.play(); if (p && p.then) p.then(function () { if (my !== id) return; (function wait() { if (my !== id) return; var left = x[1] + x[2] - a.currentTime; if (left <= .02) end(); else tm = setTimeout(wait, Math.max(15, Math.min(200, left * 1000 / rate))) })() }, end); else tm = setTimeout(end, x[2] * 1000 / rate) }
    if (f.a) go(f.a); else f.p.then(go, end); return true }
  /* everything that already calls speechSynthesis.cancel() quiets the recording too */
  try { var c = speechSynthesis.cancel.bind(speechSynthesis); speechSynthesis.cancel = function () { stop(); c() } } catch (e) {}
  window.TomoloVoice = { has: function (l, t) { return t == null ? !!D[l] : !!find(l, t) }, play: play, stop: stop, warm: function (l, t) { var x = find(l, t); x && load(x[0]) } };
})();
