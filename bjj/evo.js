// Evolución: dominio por técnica, rutas por posición, plan de juego y diario.
'use strict';
const EVO=(()=>{
const DAY=864e5,KEY='bjj-evo-v2',ST=['Por descubrir','Aprendiendo','Drill','Posicional','Dominada'],NEXT=['Pruébala por primera vez','Consíguela 3 veces en drill (50%)','Consíguela 3 veces en posicional (75%)','Consíguela 3 veces al 100%, en 2 días distintos','Mantenla: repásala de vez en cuando'],REV=[0,0,14,28,60],LV=['','Básico','Intermedio','Avanzado'];
let T={},D=[],idx={},suf={};
const iso=(t=Date.now())=>{const d=new Date(t);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
const num=v=>Math.max(0,Math.min(9999,Math.floor(+v)||0));
const link=u=>{try{const x=new URL(u);return x.protocol==='https:'?x.href:''}catch(e){return''}};
const okDate=s=>/^\d{4}-\d{2}-\d{2}$/.test(s)&&!isNaN(new Date(s+'T12:00'));
function cleanRec(o){o=o&&typeof o==='object'?o:{};const k=o.k||{};return{k:{50:num(k[50]),75:num(k[75]),100:num(k[100])},f:num(o.f),d:(Array.isArray(o.d)?o.d:[]).filter(okDate).slice(-10),h:(Array.isArray(o.h)?o.h:[]).map(x=>x?1:0).slice(-5),last:Math.min(Date.now(),Math.max(0,+o.last||0)),know:o.know?1:0,fav:o.fav?1:0,foc:o.foc?1:0,note:String(o.note||'').slice(0,600),url:link(o.url)}}
function cleanD(o){if(!o||typeof o!=='object'||!okDate(o.date))return null;const ids=a=>[...new Set((Array.isArray(a)?a:[]).map(String))].slice(0,30);return{id:String(o.id||'').replace(/[^\w-]/g,'').slice(0,40)||'d'+Date.now().toString(36)+Math.random().toString(36).slice(2,7),date:o.date,type:TYPES[o.type]?o.type:'clase',min:Math.min(600,num(o.min)),gi:!!o.gi,seen:ids(o.seen),hit:ids(o.hit),tap:String(o.tap||'').slice(0,160),pos:KEYS_ALL().includes(o.pos)?o.pos:'',note:String(o.note||'').slice(0,1500)}}
const TYPES={clase:'Clase',open:'Open mat',seminario:'Seminario',compe:'Competición',grado:'Graduación'};
try{const s=JSON.parse(localStorage.getItem(KEY)||'{}');for(const i in s.T||{})T[i]=cleanRec(s.T[i]);D=(Array.isArray(s.D)?s.D:[]).map(cleanD).filter(Boolean)}catch(e){}
function reindex(){idx={};suf={};for(const e of D){const t=new Date(e.date+'T12:00').getTime();const g=i=>idx[i]=idx[i]||{n:0,d:[],seen:0,last:0};for(const i of e.seen){g(i).seen=1;g(i).last=Math.max(g(i).last,t)}for(const i of e.hit){g(i).n++;g(i).d.push(e.date);g(i).last=Math.max(g(i).last,t)}if(e.pos&&Date.now()-t<30*DAY)suf[e.pos]=(suf[e.pos]||0)+1}}
function store(){reindex();try{localStorage.setItem(KEY,JSON.stringify({T,D}));return true}catch(e){toast('No se pudo guardar: exporta una copia');return false}}
const raw=i=>T[i]||cleanRec(),edit=i=>T[i]=T[i]||cleanRec();
const tid=(p,r,a)=>a[6]?a[6].id:p+':'+r+':'+a[0];
const all=(p,r)=>(POS[p].r[r]||[]).concat(mineActs(p,r));
const every=()=>KEYS_ALL().flatMap(k=>{const[p,r]=k.split(':');return all(p,r).map(a=>({id:tid(p,r,a),k,a}))});
const find=i=>every().find(x=>x.id===i);
const ev=i=>{const r=raw(i),x=idx[i]||{n:0,d:[],seen:0,last:0};const c=r.k[100]+x.n,b=r.k[75]+c;return{a:r.k[50]+b,b,c,days:new Set([...r.d,...x.d]).size,f:r.f,h:r.h,know:r.know||x.seen,last:Math.max(r.last,x.last)}};
function stage(i){const e=ev(i);if(e.c>=3&&e.days>=2)return e.h.length===5&&e.h.filter(x=>!x).length>=4?3:4;if(e.b>=3)return 3;if(e.a>=3)return 2;return e.a||e.f||e.know?1:0}
const due=i=>{const s=stage(i),l=ev(i).last;return s>1&&l>0&&Date.now()-l>REV[s]*DAY};
const usable=(p,r)=>all(p,r).filter(a=>cfg.gi||!a[5]);
function level(p,r){const L=usable(p,r);for(let n=1;n<3;n++){const g=L.filter(a=>a[2]===n);if(g.length&&g.filter(a=>stage(tid(p,r,a))>=3).length/g.length<.6)return n}return 3}
const lvl=(p,r)=>cfg.lvl||level(p,r);
const badge=i=>`<span class="stg s${stage(i)}">${ST[stage(i)]}</span>${due(i)?'<span class="stg due">Repasar</span>':''}`;
function weight(p,r,a){const i=tid(p,r,a),s=stage(i);return(raw(i).foc?4:1)*(due(i)?3:1)*[1.6,1.6,1.4,1.2,.6][s]}
function record(i,ok,m){const before=stage(i),o=edit(i);o.last=Date.now();if(ok){o.k[m]++;if(m===100)o.d=[...new Set([...o.d,iso()])].slice(-10)}else o.f++;if(m===100)o.h=o.h.concat(ok?1:0).slice(-5);store();const s=stage(i);if(s>before&&s>1)toast((find(i)||{a:['Técnica']}).a[0]+': '+ST[s]);render()}
function ask(k,m){const[p,r]=k.split(':'),d=$('#sheet');d.innerHTML='<h3>¿Qué técnica te salió?</h3>'+acts(p,r).map(a=>`<button data-x="${esc(tid(p,r,a))}">${esc(a[0])}</button>`).join('')+'<button data-x="">Otra / no lo sé</button>';d.querySelectorAll('button').forEach(b=>b.onclick=()=>{d.close();if(b.dataset.x)record(b.dataset.x,true,m)});d.showModal()}
function train(i){const x=find(i);if(x){view('gen');gen(x.k,i)}}
// --- Vídeos: el reproductor se crea solo al pulsar ---
function ytId(u){try{const x=new URL(u),h=x.hostname.replace(/^(www|m)\./,'');let v='';if(h==='youtu.be')v=x.pathname.slice(1);else if(h==='youtube.com'||h==='youtube-nocookie.com')v=x.pathname==='/watch'?x.searchParams.get('v'):(x.pathname.match(/^\/(?:shorts|embed|live)\/([^/]+)/)||[])[1];return/^[\w-]{11}$/.test(v||'')?v:''}catch(e){return''}}
function vurl(i){const x=find(i);return'https://www.youtube.com/results?search_query='+encodeURIComponent('BJJ '+(x?x.a[0]+' '+lab(x.k):'')+' técnica')}
function video(i){const u=raw(i).url,d=VIDS[i],mine=ytId(u),id=mine||(u?'':d&&d[0]||''),ext=(h,t)=>`<a href="${esc(h)}" target="_blank" rel="noopener noreferrer">${t}</a>`;
 return`<div class="vid">${id?`<button class="vplay" data-yt="${id}">▶ ${mine?'Ver mi vídeo':'Ver vídeo'}</button>`:''}${!mine&&!u&&d?`<small>${d[3]?'<b>Relacionado:</b> ':''}${esc(d[1])} · ${esc(d[2])}</small>`:''}<div class="vlinks">${u&&!mine?ext(u,'Ver mi vídeo'):id?ext('https://www.youtube.com/watch?v='+id,'Abrir en YouTube'):''}${u&&d?ext('https://www.youtube.com/watch?v='+d[0],'Vídeo recomendado'):''}${ext(vurl(i),'Buscar más')}</div></div>`}
function stopV(){document.querySelectorAll('.vframe').forEach(f=>{const b=f.previousElementSibling;if(b)b.hidden=false;f.remove()})}
document.addEventListener('click',e=>{const b=e.target.closest('[data-yt]');if(!b){if(e.target.closest('nav button,summary'))stopV();return}
 if(!navigator.onLine)return toast('Necesitas conexión para ver el vídeo');stopV();const f=document.createElement('div');f.className='vframe';const n=document.createElement('iframe');n.title='Vídeo de la técnica';n.allow='autoplay; encrypted-media; picture-in-picture; fullscreen';n.allowFullscreen=true;n.referrerPolicy='strict-origin-when-cross-origin';n.src='https://www.youtube-nocookie.com/embed/'+b.dataset.yt+'?autoplay=1&playsinline=1&rel=0';f.append(n);b.after(f);b.hidden=true});
// --- Ficha dentro del árbol ---
function panel(i){const r=raw(i),e=ev(i),s=stage(i);return`<p class="evid"><b>${ST[s]}.</b> Siguiente: ${NEXT[s]}.<br>Aciertos: ${raw(i).k[50]} drill · ${raw(i).k[75]} posicional · ${e.c} al 100%. Fallos: ${e.f}.</p><div class="acts"><button data-e="train" data-i="${esc(i)}">Entrenar</button><button data-e="foc" data-i="${esc(i)}" class="${r.foc?'on':''}" aria-pressed="${!!r.foc}">En foco</button><button data-e="fav" data-i="${esc(i)}" class="${r.fav?'on':''}" aria-pressed="${!!r.fav}">Mi juego</button>${s?'':`<button data-e="know" data-i="${esc(i)}">Ya la conozco</button>`}</div><textarea class="f" rows="2" maxlength="600" data-n="${esc(i)}" aria-label="Notas" placeholder="Tus detalles y errores a evitar">${esc(r.note)}</textarea><input class="f" data-u="${esc(i)}" inputmode="url" aria-label="Enlace de vídeo" placeholder="Enlace de vídeo (https://…)" value="${esc(r.url)}">`+video(i)}
document.addEventListener('click',e=>{const b=e.target.closest('[data-e]');if(!b)return;const i=b.dataset.i,c=b.dataset.e;if(c==='train')return train(i);
 if(c==='foc'&&!raw(i).foc&&every().filter(x=>raw(x.id).foc).length>=3)return toast('Máximo 3 en foco: quita una antes');
 const o=edit(i);o[c]=c==='know'?1:(o[c]?0:1);store();const open=b.closest('details')&&b.closest('details').dataset.t;renderAll();if(open){const d=[...document.querySelectorAll('#tree details')].find(x=>x.dataset.t===open);if(d)d.open=true}});
document.addEventListener('change',e=>{const t=e.target;if(t.dataset.n){edit(t.dataset.n).note=t.value.slice(0,600);store()}else if(t.dataset.u){const u=link(t.value.trim());if(t.value.trim()&&!u)return toast('El enlace debe empezar por https://');edit(t.dataset.u).url=u;store();const w=t.parentElement.querySelector('.vid');if(w)w.outerHTML=video(t.dataset.u)}});
// --- Evolución ---
const btn=(i,t='Entrenar')=>`<button data-e="train" data-i="${esc(i)}">${t}</button>`;
function nextSteps(){const A=every().filter(x=>cfg.gi||!x.a[5]),out=[],add=(x,w)=>{if(x&&out.length<4&&!out.some(o=>o.x.id===x.id))out.push({x,w})};
 A.filter(x=>raw(x.id).foc&&stage(x.id)<4).forEach(x=>add(x,'En foco'));
 A.filter(x=>due(x.id)).sort((a,b)=>ev(a.id).last-ev(b.id).last).slice(0,2).forEach(x=>add(x,'Toca repasar'));
 KEYS_ALL().sort((a,b)=>pw(b)-pw(a)).forEach(k=>{const[p,r]=k.split(':'),n=level(p,r);add(A.filter(x=>x.k===k&&x.a[2]<=n&&stage(x.id)<3).sort((a,b)=>a.a[2]-b.a[2]||stage(b.id)-stage(a.id))[0],pw(k)>1?'Refuerza '+lab(k):'Siguiente en '+lab(k))});return out}
function render(){const A=every(),c=[0,0,0,0,0];A.forEach(x=>c[stage(x.id)]++);
 $('#evoSum').innerHTML=c.map((n,s)=>`<div><b>${n}</b><span>${ST[s]}</span></div>`).join('');
 $('#evoNext').innerHTML=nextSteps().map(o=>`<div class="row"><div><b>${esc(o.x.a[0])}</b>${badge(o.x.id)}<small>${esc(o.w)} · ${NEXT[stage(o.x.id)]}</small></div>${btn(o.x.id)}</div>`).join('');
 const open=new Set([...document.querySelectorAll('.route[open]')].map(d=>d.dataset.k));
 $('#evoRoutes').innerHTML=KEYS_ALL().map(k=>{const[p,r]=k.split(':'),L=usable(p,r);if(!L.length)return'';const n=level(p,r),pc=Math.round(L.reduce((s,a)=>s+stage(tid(p,r,a)),0)/(L.length*4)*100);
  return`<details class="route" data-k="${k}" ${open.has(k)?'open':''}><summary><b>${lab(k)}</b><span class="muted">${LV[n]} · ${pc}%</span><span class="meter"><i style="width:${pc}%"></i></span></summary>${[1,2,3].map(v=>{const g=L.filter(a=>a[2]===v);return g.length?`<div class="lvh">${LV[v]}${v>n?' · se recomienda al consolidar el 60% del nivel anterior':''}</div>`+g.map(a=>{const i=tid(p,r,a);return`<button class="tl" data-e="train" data-i="${esc(i)}">${tag(a[1])}${esc(a[0])}${badge(i)}</button>`}).join(''):''}).join('')}</details>`}).join('');
 $('#evoPlan').innerHTML=KEYS_ALL().map(k=>{const F=A.filter(x=>x.k===k&&raw(x.id).fav);return`<div class="row"><div><b>${lab(k)}</b>${F.length?F.map(x=>`<small>${esc(x.a[0])} → ${x.a[3]==='fin'?'finalización':lab(x.a[3])}${x.a[3]!=='fin'&&!A.some(y=>y.k===x.a[3]&&raw(y.id).fav)?' · te falta plan ahí':''}</small>`).join(''):'<small>Sin plan. Elige una técnica en el Árbol.</small>'}</div></div>`}).join('');
 renderDiary()}
const pw=k=>Math.min(8,(W[k]||1)+(suf[k]||0));
// --- Biblioteca ---
function library(){const q=norm($('#q').value),k=$('#qK').value,s=$('#qS').value,on=q||k||s!=='';$('#lib').hidden=!on;$('#ladder').hidden=$('#tree').hidden=!!on;if(!on)return;
 const R=every().filter(x=>(!q||norm(x.a[0]+' '+lab(x.k)).includes(q))&&(!k||x.a[1]===k)&&(s===''||stage(x.id)===+s));
 $('#lib').innerHTML=`<p class="muted">${R.length} técnicas</p>`+R.map(x=>`<details class="tech"><summary>${tag(x.a[1])}${esc(x.a[0])}${badge(x.id)}</summary><div class="tbody">${lab(x.k)} · ${LV[x.a[2]]}${panel(x.id)}</div></details>`).join('')}
const norm=s=>s.normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase().trim();
// --- Diario ---
let pk={seen:[],hit:[]};
const label=x=>x.a[0]+' · '+lab(x.k);
function fillPick(){$('#dl').innerHTML=every().map(x=>`<option value="${esc(label(x))}">`).join('')}
function chips(w){$('#p_'+w).innerHTML=pk[w].map(i=>{const x=find(i);return x?`<button type="button" data-w="${w}" data-rm2="${esc(i)}">${esc(x.a[0])} ×</button>`:''}).join('');$('#p_'+w).querySelectorAll('button').forEach(b=>b.onclick=()=>{pk[w]=pk[w].filter(i=>i!==b.dataset.rm2);chips(w)})}
function renderDiary(){const now=new Date(iso()+'T12:00'),mon=new Date(now);mon.setDate(now.getDate()-(now.getDay()+6)%7);const tr=D.filter(e=>e.type!=='grado'),W8=[...Array(8)].map((_,i)=>{const a=new Date(mon);a.setDate(mon.getDate()-7*(7-i));const b=new Date(a);b.setDate(a.getDate()+7);const E=tr.filter(e=>e.date>=iso(a)&&e.date<iso(b));return{n:E.length,l:a.getDate()+'/'+(a.getMonth()+1)}}),mx=Math.max(1,...W8.map(x=>x.n)),min=tr.reduce((s,e)=>s+e.min,0);
 $('#dStats').innerHTML=`<div class="stats"><div><b>${tr.length}</b><span>sesiones</span></div><div><b>${(min/60).toFixed(1).replace('.',',')}</b><span>horas</span></div><div><b>${W8[7].n}</b><span>esta semana</span></div></div><div class="weeks" role="img" aria-label="Sesiones de las últimas 8 semanas">${W8.map(x=>`<div>${x.n||''}<i style="height:${x.n/mx*54}px"></i>${x.l}</div>`).join('')}</div>`;
 const nm=a=>a.map(i=>find(i)).filter(Boolean).map(x=>esc(x.a[0])).join(', ');
 $('#dList').innerHTML=D.slice().sort((a,b)=>b.date.localeCompare(a.date)).map(e=>`<div class="mine-c"><b>${TYPES[e.type]} · ${new Date(e.date+'T12:00').toLocaleDateString('es-ES')}</b><div class="muted">${e.type==='grado'?'':`${e.min} min · ${e.gi?'kimono':'sin kimono'}`}</div>${e.seen.length?`<div>Vi: ${nm(e.seen)}</div>`:''}${e.hit.length?`<div>Me salió: ${nm(e.hit)}</div>`:''}${e.tap?`<div>Me finalizaron: ${esc(e.tap)}</div>`:''}${e.pos?`<div>Me costó: ${lab(e.pos)}</div>`:''}${e.note?`<div style="white-space:pre-wrap">${esc(e.note)}</div>`:''}<button class="del" data-dd="${esc(e.id)}">Borrar</button></div>`).join('')||'<div class="empty" style="padding:28px"><b>Tu diario está vacío</b>Apunta la próxima clase.</div>';
 $('#dList').querySelectorAll('[data-dd]').forEach(b=>b.onclick=()=>{if(!b.dataset.arm){b.dataset.arm=1;b.textContent='Toca otra vez para borrar';return}D=D.filter(e=>e.id!==b.dataset.dd);store();renderAll()})}
function init(){
 $('#qK').innerHTML='<option value="">Todos los tipos</option>'+Object.entries(KN).map(([k,v])=>`<option value="${k}">${v}</option>`).join('');
 $('#qS').innerHTML='<option value="">Todos los estados</option>'+ST.map((s,i)=>`<option value="${i}">${s}</option>`).join('');
 ['#q','#qK','#qS'].forEach(i=>$(i).oninput=library);
 $('#dType').innerHTML=Object.entries(TYPES).map(([k,v])=>`<option value="${k}">${v}</option>`).join('');
 $('#dPos').innerHTML='<option value="">Ninguna</option>'+KEYS_ALL().map(k=>`<option value="${k}">${lab(k)}</option>`).join('');
 $('#dDate').value=iso();$('#dDate').max=iso();
 for(const w of['seen','hit'])$('#i_'+w).onchange=e=>{const x=every().find(x=>label(x)===e.target.value);if(!x)return toast('Elige una técnica de la lista');if(!pk[w].includes(x.id))pk[w].push(x.id);e.target.value='';chips(w)};
 $('#dSave').onclick=()=>{const e=cleanD({date:$('#dDate').value,type:$('#dType').value,min:$('#dMin').value,gi:$('#dGi').checked,seen:pk.seen,hit:pk.hit,tap:$('#dTap').value,pos:$('#dPos').value,note:$('#dNote').value});if(!e||e.date>iso())return toast('Revisa la fecha');D.push(e);if(!store()){D.pop();reindex();return}pk={seen:[],hit:[]};chips('seen');chips('hit');['#dTap','#dNote','#dPos'].forEach(i=>$(i).value='');$('#dNew').open=false;renderAll();toast('Sesión guardada')};
 fillDest($('#fP'),false);reindex();renderAll()}
const dump=()=>({T,D});
function merge(o,map){if(!o||typeof o!=='object')return;for(const i in o.T||{}){const j=map[i]||i,n=cleanRec(o.T[i]),c=T[j];if(!c){T[j]=n;continue}for(const m of[50,75,100])c.k[m]=Math.max(c.k[m],n.k[m]);c.f=Math.max(c.f,n.f);c.d=[...new Set([...c.d,...n.d])].slice(-10);if(n.last>c.last)c.h=n.h;c.last=Math.max(c.last,n.last);for(const b of['know','fav','foc'])c[b]=c[b]||n[b];c.note=c.note||n.note;c.url=c.url||n.url}
 let f=0;for(const i in T)if(T[i].foc&&++f>3)T[i].foc=0;
 for(const e of(Array.isArray(o.D)?o.D:[]).map(cleanD).filter(Boolean)){e.seen=e.seen.map(i=>map[i]||i);e.hit=e.hit.map(i=>map[i]||i);if(!D.some(x=>x.id===e.id))D.push(e)}store()}
return{init,video,render:()=>{render();fillPick();library()},record,ask,badge,panel,weight,lvl,tid,all,pw,dump,merge,stage,ev,level,find,ST};
})();
EVO_ON=true;EVO.init();
