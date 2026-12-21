(function(){
"use strict";
var DATA = null;
var ITEMS = [], PHOTOS = {};
var PER = 30;
var state = {q:'', cat:'All', status:'all', photo:'all', style:'', sort:'cat', view:'grid', page:1};
var filtered = [];
var lbIndex = -1, lbPhoto = 0;
var ready = false;

function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
function $(id){return document.getElementById(id);}
var STYLE_LABELS = {'bold/sexy/revealing':'Bold / sexy','slight cottagecore':'Cottagecore','classic/work':'Classic / work'};
function styleLabel(t){ if(STYLE_LABELS[t]) return STYLE_LABELS[t]; return t.charAt(0).toUpperCase()+t.slice(1); }
function statusLabel(it){ return it.v ? 'On Vinted (available to wear)' : 'Personal Closet'; }
function idNum(id){ var m=/(\d+)/.exec(id); return m?parseInt(m[1],10):0; }
function photoSrc(key){ return './photos/'+encodeURIComponent(key)+'.jpg'; }

// sparkles
(function(){
  var box=$('sparkles'), glyphs=['✦','✧','⋆','✩','★','♡'], html='';
  for(var i=0;i<26;i++){
    var g=glyphs[i%glyphs.length];
    html+='<span style="left:'+(Math.random()*100).toFixed(1)+'%;top:'+(Math.random()*100).toFixed(1)+'%;font-size:'+(10+Math.random()*18).toFixed(0)+'px;animation-delay:'+(Math.random()*3).toFixed(2)+'s">'+g+'</span>';
  }
  box.innerHTML=html;
})();

function renderStats(){
  var total=ITEMS.length, withP=0, vinted=0, wigs=0;
  ITEMS.forEach(function(it){ if(it.p && it.p.length) withP++; if(it.v) vinted++; if(it.c==='Wigs & Hair') wigs++; });
  var s=[['Total items',total],['With photos',withP],['No photo yet',total-withP],['Personal Closet',total-vinted],['On Vinted',vinted],['Wigs & Hair',wigs]];
  $('stats').innerHTML=s.map(function(x){return '<div class="stat"><b>'+x[1].toLocaleString()+'</b><span>'+esc(x[0])+'</span></div>';}).join('');
}

// category pills
var CATS = ['All'];
function catCount(c){ if(c==='All') return ITEMS.length; var n=0; ITEMS.forEach(function(it){ if(it.c===c) n++; }); return n; }
function renderCats(){
  $('cats').innerHTML=CATS.map(function(c){
    return '<button class="pill'+(state.cat===c?' on':'')+'" data-cat="'+esc(c)+'" role="tab" aria-selected="'+(state.cat===c)+'">'+esc(c)+'<span class="n">'+catCount(c)+'</span></button>';
  }).join('');
}
$('cats').addEventListener('click',function(e){
  var b=e.target.closest('.pill'); if(!b || !ready) return;
  state.cat=b.getAttribute('data-cat'); state.page=1; renderCats(); apply();
  b.scrollIntoView({inline:'center',block:'nearest',behavior:'smooth'});
});

function renderStyles(){
  var set={};
  ITEMS.forEach(function(it){ (it.st||[]).forEach(function(t){ set[t]=1; }); });
  var opts=Object.keys(set).sort();
  $('style').innerHTML='<option value="">Any style</option>'+opts.map(function(t){return '<option value="'+esc(t)+'">'+esc(styleLabel(t))+'</option>';}).join('');
}

function matches(it){
  if(state.cat!=='All' && it.c!==state.cat) return false;
  if(state.status==='personal' && it.v) return false;
  if(state.status==='vinted' && !it.v) return false;
  var has=!!(it.p && it.p.length);
  if(state.photo==='yes' && !has) return false;
  if(state.photo==='no' && has) return false;
  if(state.style && (it.st||[]).indexOf(state.style)<0) return false;
  if(state.q){
    var words=state.q.toLowerCase().split(/\s+/).filter(Boolean);
    for(var i=0;i<words.length;i++){ if(it._s.indexOf(words[i])<0) return false; }
  }
  return true;
}
function apply(){
  if(!ready) return;
  filtered=ITEMS.filter(matches);
  var catOrder={}; DATA.categories.forEach(function(c,i){catOrder[c]=i;});
  var s=state.sort;
  filtered.sort(function(a,b){
    if(s==='name') return a.n.localeCompare(b.n);
    if(s==='new'){ var d=(b.d||'').localeCompare(a.d||''); if(d) return d; return idNum(a.id)-idNum(b.id); }
    if(s==='id') return idNum(a.id)-idNum(b.id);
    var c=(catOrder[a.c]||0)-(catOrder[b.c]||0); if(c) return c;
    var sc=(a.sc||'').localeCompare(b.sc||''); if(sc) return sc;
    var pa=(a.p&&a.p.length)?0:1, pb=(b.p&&b.p.length)?0:1; if(pa!==pb) return pa-pb;
    return idNum(a.id)-idNum(b.id);
  });
  var pages=Math.max(1,Math.ceil(filtered.length/PER));
  if(state.page>pages) state.page=pages;
  render();
}
function photoHTML(it){
  if(it.p && it.p.length && PHOTOS[it.p[0]]) return '<img src="'+photoSrc(it.p[0])+'" alt="'+esc(it.n)+'" loading="lazy" decoding="async" width="300" height="400">';
  return '<div class="nophoto"><span class="ico">📷</span><span>No photo</span></div>';
}
function render(){
  var box=$('items');
  box.className='items '+state.view;
  var start=(state.page-1)*PER, slice=filtered.slice(start,start+PER);
  var pages=Math.max(1,Math.ceil(filtered.length/PER));
  box.innerHTML=slice.map(function(it,i){
    var meta=[it.sc, it.col, it.b, it.sz?('Size '+it.sz):''].filter(Boolean).join(' · ');
    var tags=(it.st||[]).map(function(t){return '<span class="tag">'+esc(styleLabel(t))+'</span>';}).join('');
    return '<article class="card glass" data-i="'+(start+i)+'" tabindex="0" role="button" aria-label="'+esc(it.n)+'">'+
      '<div class="ph">'+photoHTML(it)+
        '<div class="badges"><span class="badge '+(it.v?'vinted':'personal')+'">'+(it.v?'♡ On Vinted':'✿ Personal')+'</span></div>'+
        (it.p && it.p.length>1?'<span class="badge multi">'+it.p.length+' photos</span>':'')+
      '</div>'+
      '<div class="info"><div class="name">'+esc(it.n)+'</div><div class="meta">'+esc(meta)+'</div><div class="id">'+esc(it.id)+' · '+esc(it.c)+'</div>'+
      (tags?'<div class="tags">'+tags+'</div>':'')+'</div></article>';
  }).join('');
  $('empty').style.display=filtered.length?'none':'block';
  var shown = filtered.length ? (start+1)+'–'+Math.min(start+PER,filtered.length) : '0';
  $('count').textContent=filtered.length.toLocaleString()+' item'+(filtered.length===1?'':'s')+' · showing '+shown;
  $('pageinfo').textContent='';
  $('pg').textContent='Page '+state.page+' of '+pages;
  $('prev').disabled=state.page<=1;
  $('next').disabled=state.page>=pages;
}
function goPage(p){ state.page=p; render(); window.scrollTo({top:0,behavior:'smooth'}); }
$('prev').addEventListener('click',function(){ if(state.page>1) goPage(state.page-1); });
$('next').addEventListener('click',function(){ if(state.page<Math.ceil(filtered.length/PER)) goPage(state.page+1); });

var qTimer=null;
$('q').addEventListener('input',function(){
  var v=this.value; $('clearq').style.display=v?'block':'none';
  clearTimeout(qTimer); qTimer=setTimeout(function(){ state.q=v.trim(); state.page=1; apply(); },120);
});
$('clearq').addEventListener('click',function(){ $('q').value=''; this.style.display='none'; state.q=''; state.page=1; apply(); $('q').focus(); });
document.querySelectorAll('[data-status]').forEach(function(b){ b.addEventListener('click',function(){
  state.status=b.getAttribute('data-status'); document.querySelectorAll('[data-status]').forEach(function(x){x.classList.toggle('on',x===b);}); state.page=1; apply(); }); });
document.querySelectorAll('[data-photo]').forEach(function(b){ b.addEventListener('click',function(){
  state.photo=b.getAttribute('data-photo'); document.querySelectorAll('[data-photo]').forEach(function(x){x.classList.toggle('on',x===b);}); state.page=1; apply(); }); });
$('style').addEventListener('change',function(){ state.style=this.value; state.page=1; apply(); });
$('sort').addEventListener('change',function(){ state.sort=this.value; state.page=1; apply(); });
$('reset').addEventListener('click',function(){
  state.q=''; state.cat='All'; state.status='all'; state.photo='all'; state.style=''; state.page=1;
  $('q').value=''; $('clearq').style.display='none'; $('style').value='';
  document.querySelectorAll('[data-status]').forEach(function(x){x.classList.toggle('on',x.getAttribute('data-status')==='all');});
  document.querySelectorAll('[data-photo]').forEach(function(x){x.classList.toggle('on',x.getAttribute('data-photo')==='all');});
  renderCats(); apply();
});
function setView(v){ state.view=v; $('vGrid').classList.toggle('on',v==='grid'); $('vList').classList.toggle('on',v==='list');
  $('vGrid').setAttribute('aria-pressed',v==='grid'); $('vList').setAttribute('aria-pressed',v==='list'); if(ready) render(); }
$('vGrid').addEventListener('click',function(){ setView('grid'); });
$('vList').addEventListener('click',function(){ setView('list'); });

// lightbox
function row(label,val){ if(val==null || val==='' ) return ''; if(Array.isArray(val)){ if(!val.length) return ''; val=val.join(', '); } return '<dt>'+esc(label)+'</dt><dd>'+esc(val)+'</dd>'; }
function openLB(i){ lbIndex=i; lbPhoto=0; renderLB(); $('lb').classList.add('open'); document.body.style.overflow='hidden'; }
function closeLB(){ $('lb').classList.remove('open'); document.body.style.overflow=''; lbIndex=-1; }
function renderLB(){
  var it=filtered[lbIndex]; if(!it) return;
  var photos=(it.p||[]).filter(function(k){return PHOTOS[k];});
  if(lbPhoto>=photos.length) lbPhoto=0;
  $('lbimg').innerHTML = photos.length ? '<img src="'+photoSrc(photos[lbPhoto])+'" alt="'+esc(it.n)+'">' : '<div class="nophoto"><span class="ico" style="font-size:44px">📷</span><span style="font-size:16px">No photo</span></div>';
  $('lbphotos').innerHTML = photos.length>1 ? photos.map(function(_,k){return '<button data-k="'+k+'" class="'+(k===lbPhoto?'on':'')+'">Photo '+(k+1)+'</button>';}).join('') : '';
  var html='<div class="lbcount">'+esc(it.id)+' · '+(lbIndex+1)+' of '+filtered.length+' shown</div><h2>'+esc(it.n)+'</h2>'+
    '<div class="tags" style="margin-bottom:6px"><span class="badge '+(it.v?'vinted':'personal')+'">'+esc(statusLabel(it))+'</span></div><dl class="kv">'+
    row('Category',it.c)+row('Subcategory',it.sc)+row('Color',it.col)+row('Type',it.t)+row('Brand',it.b)+row('Size',it.sz)+
    row('Style tags',(it.st||[]).map(styleLabel))+row('Status',statusLabel(it))+
    (it.qty&&it.qty>1?row('Quantity',it.qty):'')+
    row('Condition / notes',it.notes)+row('Date added',it.d)+
    '</dl>';
  $('lbdetails').innerHTML=html;
  $('lbprev').style.display = filtered.length>1 ? '' : 'none';
  $('lbnext').style.display = filtered.length>1 ? '' : 'none';
}
function stepLB(d){ if(lbIndex<0 || !filtered.length) return; lbIndex=(lbIndex+d+filtered.length)%filtered.length; lbPhoto=0; renderLB();
  var pg=Math.floor(lbIndex/PER)+1; if(pg!==state.page){ state.page=pg; render(); } }
$('items').addEventListener('click',function(e){ var c=e.target.closest('.card'); if(c) openLB(parseInt(c.getAttribute('data-i'),10)); });
$('items').addEventListener('keydown',function(e){ if(e.key==='Enter'||e.key===' '){ var c=e.target.closest('.card'); if(c){ e.preventDefault(); openLB(parseInt(c.getAttribute('data-i'),10)); } } });
$('lbclose').addEventListener('click',closeLB);
$('lbprev').addEventListener('click',function(e){ e.stopPropagation(); stepLB(-1); });
$('lbnext').addEventListener('click',function(e){ e.stopPropagation(); stepLB(1); });
$('lbphotos').addEventListener('click',function(e){ var b=e.target.closest('button'); if(b){ lbPhoto=parseInt(b.getAttribute('data-k'),10); renderLB(); } });
$('lb').addEventListener('click',function(e){ if(e.target===$('lb')) closeLB(); });
document.addEventListener('keydown',function(e){ if(lbIndex<0) return; if(e.key==='Escape') closeLB(); if(e.key==='ArrowLeft') stepLB(-1); if(e.key==='ArrowRight') stepLB(1); });
var tx=null, ty=null;
$('lbimgwrap').addEventListener('touchstart',function(e){ if(e.touches.length===1){ tx=e.touches[0].clientX; ty=e.touches[0].clientY; } },{passive:true});
$('lbimgwrap').addEventListener('touchend',function(e){ if(tx==null) return; var t=e.changedTouches[0]; var dx=t.clientX-tx, dy=t.clientY-ty; tx=null;
  if(Math.abs(dx)>50 && Math.abs(dx)>Math.abs(dy)*1.5){ stepLB(dx<0?1:-1); } },{passive:true});

function boot(catalog){
  DATA = catalog;
  ITEMS = DATA.items;
  PHOTOS = {};
  (DATA.photos||[]).forEach(function(k){ PHOTOS[k]=1; });
  CATS = ['All'].concat(DATA.categories);
  ITEMS.forEach(function(it){
    it._s=[it.id,it.n,it.c,it.sc,it.col,it.t,it.b,it.sz,(it.st||[]).map(styleLabel).join(' '),(it.st||[]).join(' '),statusLabel(it)].filter(Boolean).join(' ').toLowerCase();
  });
  ready = true;
  renderStats();
  renderStyles();
  renderCats();
  apply();
}

fetch('./catalog.json').then(function(res){
  if(!res.ok) throw new Error('Could not load closet catalog');
  return res.json();
}).then(boot).catch(function(err){
  $('count').textContent='Could not load the closet 💔';
  $('empty').style.display='block';
  $('empty').innerHTML='Could not load the closet 💔<br><small>'+esc(err && err.message ? err.message : 'Please refresh and try again.')+'</small>';
});
})();
