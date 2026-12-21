(function(){
  var bar=document.getElementById('y2kMusic'); if(!bar) return;
  var play=document.getElementById('mPlay'), toggle=document.getElementById('mToggle'), body=document.getElementById('mBody');
  var vibes=document.getElementById('mVibes'), frame=document.getElementById('mFrame'), now=document.getElementById('mNow');
  var open_=document.getElementById('mOpen'), inp=document.getElementById('mUrl'), load=document.getElementById('mLoad');
  var forget=document.getElementById('mForget'), msg=document.getElementById('mMsg');
  var KEY='nikkisClosetMusicLink', KEYV='nikkisClosetMusicVibe';
  var current=null, loaded=false;

  function lsGet(k){ try{ return localStorage.getItem(k); }catch(e){ return null; } }
  function lsSet(k,v){ try{ if(v===null) localStorage.removeItem(k); else localStorage.setItem(k,v); }catch(e){} }
  function say(t,err){ msg.textContent=t||''; msg.className='mmsg'+(err?' err':''); }

  function cleanUrl(raw){
    var u=(raw||'').trim(); if(!u) return null;
    if(!/^https?:\/\//i.test(u)) u='https://'+u;
    var a; try{ a=new URL(u); }catch(e){ return null; }
    var h=a.hostname.toLowerCase();
    if(!/(^|\.)soundcloud\.com$/.test(h)) return null;
    var path=a.pathname.replace(/\/+$/,'');
    if(!path || path==='/') return null;
    if(h==='on.soundcloud.com') return 'https://on.soundcloud.com'+path;
    return 'https://soundcloud.com'+path;
  }

  function widgetSrc(url,auto){
    return 'https://w.soundcloud.com/player/?url='+encodeURIComponent(url)+'&color=%23ff69b4&auto_play='+(auto?'true':'false')+
      '&hide_related=true&show_comments=false&show_user=true&show_reposts=false&show_teaser=false&visual=false';
  }
  function isSet(url){ return /\/sets\//.test(url) || /^https:\/\/soundcloud\.com\/[^\/]+$/.test(url); }

  function addMyLink(url){
    var b=vibes.querySelector('.vibe.mine');
    if(!b){ b=document.createElement('button'); b.type='button'; b.className='vibe mine'; b.setAttribute('data-title','My SoundCloud link'); vibes.appendChild(b); }
    b.setAttribute('data-url',url); b.textContent='\u2665 My Link';
    forget.style.display='';
    return b;
  }

  function select(btn,auto){
    var all=vibes.querySelectorAll('.vibe');
    for(var i=0;i<all.length;i++) all[i].classList.toggle('on', all[i]===btn);
    var url=btn.getAttribute('data-url');
    var title=btn.getAttribute('data-title')||btn.textContent;
    if(btn.classList.contains('mine')) title='My SoundCloud link';
    current={url:url,title:title};
    now.textContent='Now playing: '+title;
    open_.href=url;
    var f=document.createElement('iframe');
    f.id='mIframe'; f.title='SoundCloud player';
    f.setAttribute('allow','autoplay; encrypted-media');
    f.setAttribute('scrolling','no');
    f.height=isSet(url)?300:166;
    f.src=widgetSrc(url,auto);
    frame.innerHTML=''; frame.appendChild(f);
    loaded=true;
    lsSet(KEYV,url);
  }

  function setOpen(o){
    bar.classList.toggle('open',o);
    play.setAttribute('aria-expanded',o?'true':'false');
    toggle.style.display='';
    toggle.textContent=o?'\u25B4':'\u25BE';
  }

  function currentBtn(){
    var on=vibes.querySelector('.vibe.on'); return on||vibes.querySelector('.vibe');
  }

  play.addEventListener('click',function(){
    if(!loaded){ select(currentBtn(),true); setOpen(true); return; }
    setOpen(!bar.classList.contains('open'));
  });
  toggle.addEventListener('click',function(){ setOpen(!bar.classList.contains('open')); });

  vibes.addEventListener('click',function(e){
    var b=e.target.closest ? e.target.closest('.vibe') : null; if(!b) return;
    select(b,true); setOpen(true); say('');
  });

  function doLoad(){
    var url=cleanUrl(inp.value);
    if(!url){ say('Please paste a SoundCloud link (it should start with soundcloud.com).',true); return; }
    if(/^https:\/\/on\.soundcloud\.com/.test(url)){ /* short share links work in the widget too */ }
    var b=addMyLink(url); lsSet(KEY,url); inp.value=url;
    select(b,true); setOpen(true); say('Saved your SoundCloud link \uD83D\uDC96');
  }
  load.addEventListener('click',doLoad);
  inp.addEventListener('keydown',function(e){ if(e.key==='Enter'){ e.preventDefault(); doLoad(); } });
  forget.addEventListener('click',function(){
    var b=vibes.querySelector('.vibe.mine'); var wasOn=b&&b.classList.contains('on');
    if(b) b.parentNode.removeChild(b);
    lsSet(KEY,null); inp.value=''; forget.style.display='none'; say('Removed your saved link.');
    if(wasOn){ select(vibes.querySelector('.vibe'),false); }
  });

  // restore saved link + last chosen vibe (does not auto-play on open)
  var saved=cleanUrl(lsGet(KEY));
  if(saved){ addMyLink(saved); inp.value=saved; }
  var lastV=lsGet(KEYV);
  if(lastV){
    var all=vibes.querySelectorAll('.vibe'), found=null;
    for(var i=0;i<all.length;i++) if(all[i].getAttribute('data-url')===lastV) found=all[i];
    if(found){ var q=vibes.querySelectorAll('.vibe'); for(var j=0;j<q.length;j++) q[j].classList.toggle('on',q[j]===found);
      current={url:lastV}; now.textContent='Ready: '+(found.getAttribute('data-title')||found.textContent); open_.href=lastV; }
  }
})();
