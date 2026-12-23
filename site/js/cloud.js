/* Tomolo cloud save (Dec 2026). Supabase project "gaja-korean" (Deima Group org, ap-south-1).
   Players sign in with an emailed link; finished episodes are recorded on the server, which also pays the coins,
   so progress follows the player to any device and coins cannot be edited in the browser.
   The publishable key below is meant to be public; row-level security protects every table.
   Inside a Claude artifact the page cannot reach supabase.co, so the game falls back to saving on the device. */
(function(){
'use strict';
var URL_='https://pramssssgewngrjxwanr.supabase.co',KEY='sb_publishable_rF2ih1rjhA9DNtj6ANcJOw_EFXHUh0U';
var SDK='js/supabase.min.js'; /* @supabase/supabase-js 2.45.4, vendored */
var T=function(s){return window.gajaT?gajaT(s):s};
var sb=null,user=null,wallet=null,offline=false,queue=[];
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function load(cb){if(window.supabase)return cb();var s=document.createElement('script');s.src=SDK;s.onload=cb;s.onerror=function(){offline=true;chip()};document.head.appendChild(s)}
function chip(){var hub=document.querySelector('.sg-hub .sg-top');if(!hub)return;var c=document.getElementById('cloudChip');
  if(!c){c=document.createElement('button');c.id='cloudChip';c.className='sg-cloud';hub.insertBefore(c,hub.lastElementChild);c.onclick=panel}
  c.innerHTML=offline?'☁ '+esc(T('Saved on this device')):user?'☁ '+esc(T('Synced'))+(wallet?' · 🪙 '+wallet.coins:''):'☁ '+esc(T('Sign in to save everywhere'))}
function panel(){if(offline){toast(T('Cloud save works on the Tomolo website. Here, progress is saved on this device.'));return}
  var d=document.createElement('div');d.className='sg-cloudp';d.setAttribute('role','dialog');d.setAttribute('aria-label',T('Your Tomolo account'));
  d.innerHTML='<div class="k-card">'+(user?
    '<b>'+esc(user.email)+'</b><p>'+esc(T('Your stories and coins are saved to your account.'))+'</p><div class="row"><button class="k-btn" data-x>'+esc(T('Close'))+'</button><button class="k-btn rose" data-out>'+esc(T('Sign out'))+'</button></div>':
    '<b>'+esc(T('Save your progress everywhere'))+'</b><p>'+esc(T('Enter your email and we’ll send you a sign-in link. No password needed.'))+'</p><form><label class="sr" for="cEmail">Email</label><input id="cEmail" type="email" required autocomplete="email" placeholder="you@example.com"><div class="row"><button type="button" class="k-btn" data-x>'+esc(T('Not now'))+'</button><button class="k-btn rose">'+esc(T('Send link'))+'</button></div><p class="msg" aria-live="polite"></p></form>')+'</div>';
  document.body.appendChild(d);var close=function(){d.remove()};d.querySelector('[data-x]').onclick=close;d.onclick=function(e){if(e.target===d)close()};
  var out=d.querySelector('[data-out]');if(out)out.onclick=function(){sb.auth.signOut().then(close)};
  var f=d.querySelector('form');if(f)f.onsubmit=function(e){e.preventDefault();var m=f.querySelector('.msg'),em=f.querySelector('input').value.trim();m.textContent=T('Sending…');
    sb.auth.signInWithOtp({email:em,options:{emailRedirectTo:location.origin+location.pathname}}).then(function(r){m.textContent=r.error?T('That didn’t work. Check the address and try again.'):T('Check your inbox and tap the link to finish signing in.')})}}
function toast(t){var x=document.createElement('div');x.className='sg-cloudt';x.textContent=t;document.body.appendChild(x);setTimeout(function(){x.remove()},3800)}
function state(){return window.GajaSaga&&GajaSaga.state()}
/* pull server progress into the device copy (keep the best stars), and use the server wallet for coins */
function pull(){if(!user)return Promise.resolve();return Promise.all([sb.from('progress').select('game,season,episode,stars,accuracy'),sb.from('wallets').select('coins,tickets').maybeSingle()]).then(function(r){
  var S=state();if(!S)return;(r[0].data||[]).forEach(function(p){S.g[p.game]=S.g[p.game]||{eps:{}};var k=p.season+'-'+p.episode,cur=S.g[p.game].eps[k]||{stars:0};if(p.stars>cur.stars)S.g[p.game].eps[k]={stars:p.stars,acc:p.accuracy,at:Date.now()}});
  wallet=r[1].data||wallet;if(wallet)S.coins=wallet.coins;GajaSaga.save();GajaSaga.refresh();chip();return r[0].data||[]})}
/* first sign-in: send this device's finished episodes up, in order, so the server agrees (coins follow the daily cap) */
function push(server){var S=state();if(!S)return;var have={};(server||[]).forEach(function(p){have[p.game+'|'+p.season+'-'+p.episode]=p.stars});
  ['g1','g2'].forEach(function(g){var eps=(S.g[g]&&S.g[g].eps)||{};Object.keys(eps).sort(function(a,b){var x=a.split('-').map(Number),y=b.split('-').map(Number);return x[0]-y[0]||x[1]-y[1]}).forEach(function(k){var e=eps[k],h=have[g+'|'+k];if(e&&e.stars&&(!h||h<e.stars)){var p=k.split('-');queue.push({game:g,season:+p[0],episode:+p[1],stars:e.stars,accuracy:e.acc||100})}})});run()}
var running=false;
function run(){if(running||!user||!queue.length)return;running=true;var j=queue.shift();
  sb.rpc('complete_episode',{p_game:j.game,p_season:j.season,p_episode:j.episode,p_stars:Math.min(3,Math.max(1,j.stars)),p_accuracy:Math.round(j.accuracy)}).then(function(r){running=false;
    if(!r.error&&r.data){wallet=wallet||{};wallet.coins=r.data.coins;var S=state();if(S){S.coins=r.data.coins;GajaSaga.save()}chip()}run()},function(){running=false;queue.unshift(j)})}
document.addEventListener('gaja:episode',function(e){if(user){queue.push(e.detail);run()}});
new MutationObserver(function(){if(document.querySelector('.sg-hub .sg-top')&&!document.getElementById('cloudChip'))chip()}).observe(document.getElementById('saga'),{childList:true,subtree:true});
load(function(){if(offline)return;try{sb=supabase.createClient(URL_,KEY,{auth:{persistSession:true,detectSessionInUrl:true,flowType:'implicit'}})}catch(e){offline=true;chip();return}
  /* a probe tells whether this page may talk to the server at all (it cannot inside a Claude artifact) */
  fetch(URL_+'/rest/v1/',{headers:{apikey:KEY}}).then(function(){sb.auth.onAuthStateChange(function(ev,ses){var was=user;user=ses&&ses.user||null;chip();if(user&&!was)pull().then(push);if(!user)wallet=null});
    sb.auth.getSession().then(function(r){user=r.data.session&&r.data.session.user||null;chip();if(user)pull().then(push)})},function(){offline=true;chip()})});
})();
