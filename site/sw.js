/* Gaja! service worker v3 (sliced fonts) — app shell + story games offline.
   v2 fixes: never caches partial (206) audio responses, opaque or error responses; keeps
   runtime caches bounded; HTML is network-first, static assets are stale-while-revalidate (instant from cache, refreshed in the background). */
var V='tomolo-v15',SHELL=V+'-shell',RT=V+'-rt',MAX_RT=180;
var CORE=['first-shift.html','js/shift.js','img/tomolo/shift.webp','img/tomolo/shift-rooms.webp','practice.html','tonight.html','lesson-ko.html','ko.html','css/tomolo.css','js/tomolo.js','js/lang.js','js/lessons-data.js','js/lesson.js','js/practice.js','img/tomolo/stories.webp','js/fsrs.min.js','js/review.js','js/credits.js','gaja-app.html','css/gaja.css','css/play.css','css/gaja-app.css','js/i18n.js','js/gaja.js','js/curriculum.js','js/play-story.js','js/play-course.js','js/gaja-app.js','img/logo.svg','img/logo-dark.svg','img/icon.svg','img/dalbi-teacher.webp','fonts/pretendard-400.woff2','fonts/pretendard-700.woff2','fonts/wanted-800.woff2'];
self.addEventListener('install',function(e){e.waitUntil(caches.open(SHELL).then(function(c){return Promise.all(CORE.map(function(u){return c.add(new Request(u,{cache:'reload'})).catch(function(){})}))}));self.skipWaiting()});
self.addEventListener('activate',function(e){e.waitUntil(caches.keys().then(function(k){return Promise.all(k.filter(function(x){return x.indexOf(V)!==0}).map(function(x){return caches.delete(x)}))}).then(function(){return self.clients.claim()}))});
function trim(){caches.open(RT).then(function(c){c.keys().then(function(k){if(k.length>MAX_RT)Promise.all(k.slice(0,k.length-MAX_RT).map(function(r){return c.delete(r)}))})})}
function keep(req,res){if(!res||res.status!==200||res.type!=='basic')return;var cp=res.clone();caches.open(RT).then(function(c){c.put(req,cp).then(trim)}).catch(function(){})}
self.addEventListener('fetch',function(e){var r=e.request;if(r.method!=='GET'||r.headers.has('range'))return;
  var u=new URL(r.url);if(u.origin!==location.origin)return;
  if(r.mode==='navigate'||/\.html$/.test(u.pathname)){
    e.respondWith(fetch(r).then(function(res){keep(r,res);return res}).catch(function(){return caches.match(r).then(function(m){return m||caches.match('gaja-app.html')})}));return}
  /* styles and scripts: always ask the server first, so a new page never gets an old design; the saved copy is only for offline */
  if(/\.(css|js|json)$/.test(u.pathname)){
    e.respondWith(fetch(r,{cache:'no-cache'}).then(function(res){keep(r,res);return res}).catch(function(){return caches.open(RT).then(function(c){return c.match(r)}).then(function(m){return m||caches.match(r)})}));return}
  var net=fetch(r).then(function(res){if(!/\.mp3$/.test(u.pathname))keep(r,res);return res});
  e.respondWith(caches.match(r).then(function(m){if(m){net.catch(function(){});return m}return net}));
});
