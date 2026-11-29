// ——— результат виден прямо в соцсети: плашка задания, метки на постах и «что изменила твоя правка».
// Плюс вторые окна браузера: это не копия игры, а ещё один экран той же самой
const views=[];let acting=null,editG=null,lastCopy=null,lastSig='',liveKey='',doneQ=null,seenQ=null;
const sigOf=()=>JSON.stringify([G.nodes.map(n=>[n.id,n.type,n.p,n.lv||0]),G.wires]);
function trackReset(){editG=null;lastSig=sigOf();lastCopy=JSON.parse(JSON.stringify(G));liveKey='';doneQ=null;seenQ=S.quest;}
function trackEdit(){const s=sigOf();if(s===lastSig)return;editG=lastCopy;lastSig=s;lastCopy=JSON.parse(JSON.stringify(G));doneQ=null;}
// та же минута, тот же человек: что показала бы старая схема и что показывает новая
function editDiff(p,f,v){if(!editG)return null;let f0,v0;try{f0=M.feedFor(S,editG,p);v0=M.visit(S,p,f0.list,false);}catch(e){return null;}
 const was=new Set(v0.rows.map(r=>r.x.id)),now=new Set(v.rows.map(r=>r.x.id)),fresh=new Set([...now].filter(i=>!was.has(i))),gone=[...was].filter(i=>!now.has(i)).length;
 return{sec0:v0.sec,sec1:v.sec,fresh,gone,same:!fresh.size&&!gone&&v0.rows.every((r,i)=>v.rows[i]&&v.rows[i].x.id===r.x.id)};}
function snapMarks(p,f){const q=toolQuest(),rep=q?q.report(S,G,p,{...f,R:f.R}):null,m=new Map(),add=(id,c,t)=>{if(!m.has(id))m.set(id,[]);m.get(id).push([c,t]);};
 if(rep&&rep.kind==='feed')for(const r of rep.mine)add(r.id,r.ok?'y':'n',(r.ok?'✓ засчитан: ':'✗ не засчитан: ')+r.note);
 if(rep&&rep.kind==='posts')for(const r of rep.mine)add(r.id,'list','📌 этот пост лежит в твоём списке');
 return{m,rec:new Set(f.rec),kind:rep&&rep.kind};}
function rowTags(row){if(!snap||!snap.marks)return'';const id=row.x.id,l=[];
 if(snap.diff&&snap.diff.fresh.has(id))l.push(['new','★ появился после твоей правки']);
 if(snap.marks.rec.has(id))l.push(['rec',`⬆ сеть подняла по твоему списку · досмотрел на ${Math.round(row.w*100)}%${row.w>=.75?' — зачитался':row.w<.4?' — пролистал':''}`]);
 l.push(...(snap.marks.m.get(id)||[]));
 return l.length?`<div class="ptags">${l.map(([c,t])=>`<div class="pt-${c}">${esc(t)}</div>`).join('')}</div>`:'';}
function diffHTML(){const d=snap&&snap.who===who&&snap.diff;if(!d)return'';
 if(d.same)return`<div class="qd no">✎ Твоя последняя правка ленту этого человека не изменила.</div>`;
 const a=Math.round(d.sec0),b=Math.round(d.sec1),time=a===b?`по старой схеме и по новой заход ${dur(b)}`:`по старой схеме заход ${dur(a)}, по новой ${dur(b)} ${b>a?'▲':'▼'}`;
 return`<div class="qd ${b>a?'up':b<a?'down':''}">✎ После твоей правки, если бы он зашёл сейчас: ${time}. ${d.fresh.size||d.gone?`Новых постов: ${d.fresh.size}, пропало: ${d.gone}.`:'Посты те же, изменился порядок.'}</div>`;}
function qbarHTML(){const q=M.QUESTS[S.quest],p=S.people[who],done=doneQ?`<div class="qd up">✓ Задание «${esc(doneQ)}» выполнено. Ниже уже следующее.</div>`:'';
 if(!q)return done+diffHTML();
 let h=`${done}<div class="qt"><b>Задание ${S.quest+1}: ${esc(q.title)}</b></div><div class="qg">${q.goal}</div>`;
 const r=toolQuest()?reportFor(p):null;
 if(r){const[c,t]=markOf(r),ok=S.people.filter(x=>x.rs===1).length;
  h+=`<div class="verdict ${c}"><b>${personFace(p.i,'sm')} ${esc(person(p))}: ${esc(t)}</b>${esc(r.why)}${r.kind==='feed'&&r.mine.length?`<div class="dots">${r.mine.map(m=>`<i class="${m.ok?'y':'n'}"></i>`).join('')}</div>`:''}</div>`
  +`<div class="qall"><span>Все люди: получилось у <b>${ok}</b> из ${S.people.length}</span><button data-qcheck>🔎 Разбор: почему так</button><div class="men">${S.people.map(x=>`<i data-man="${x.i}" class="${x.rs===1?'y':x.rs===0?'n':''}${x.i===who?' me':''}" title="${esc(person(x))}"></i>`).join('')}</div></div>`;}
 h+=`<div class="qc">${q.checks(S,G).map(c=>`<div class="${c.ok?'y':''}">${c.ok?'✓':'○'} ${esc(c.label)}</div>`).join('')}</div>`;
 return h+diffHTML();}
const barBlock=()=>{const h=qbarHTML();return`<div class="qres" data-h="${shash(h.length,...[...h].map(c=>c.charCodeAt(0)))}">${h}</div>`;};
// всё, что схема кладёт блоком «В профиль человека», лежит и на сайте
function profileCard(p){const l=G.nodes.filter(n=>n.type==='show');if(!l.length)return'';const R=M.runFor(S,G,p,M.ctxOf(S));return`<div class="pcard">${pcardInner(p,R,l)}</div>`;}
function pcardInner(p,R,l){return`<small>В профиле: ${esc(person(p))}. Сюда кладёт твой блок «В профиль человека»</small>`+l.map(n=>{const v=R[n.id]&&R[n.id].in.v,h=v&&sigHTML(v);if(v&&v.type==='num'&&v.values.length){const x=onlineOf(p,R);return`<div class="row">${x?'Сидит в сети за один заход, в среднем:<br>':'Число из твоей схемы:<br>'}${h}${x?' <b>с</b>':''}</div>`;}
 return`<div class="row">${h||'<span class="dim">пока пусто</span>'}</div>`;}).join('');}
// число подписано «сколько сидит», только если оно и правда совпало с его заходами
const onlineOf=(p,R)=>{const q=M.QUESTS.find(q=>q.id==='t_online');return q.report(S,G,p,{R}).ok;};
function paintBox(box,pg,keep){const els=()=>[box,...box.querySelectorAll('nav,section')],sc=els().map(e=>e.scrollTop);box.classList.toggle('on',pg!=='work');box.innerHTML=pg==='feed'?feedHTML():pg==='people'?peopleHTML():pg==='chat'?chatHTML():pg==='files'?filesHTML():'';els().forEach((e,i)=>e.scrollTop=keep?sc[i]||0:0);}
function paintMirror(v){const s=sview;sview=v.sview;const k=[v.page,who,JSON.stringify(v.sview)].join();paintBox(v.box,v.page,v.k===k);v.k=k;sview=s;}
function renderPage(keep){if(acting)return;paintBox($('#page'),page,keep);views.forEach(paintMirror);}
function updateCards(){const boxes=[...(page==='work'?[]:[$('#page')]),...views.map(v=>v.box)].map(b=>b.querySelector('.pcard')).filter(Boolean);if(!boxes.length)return;
 const h=profileCard(S.people[who]),t=document.createElement('div');t.innerHTML=h;const n=t.firstChild;if(!n)return;for(const b of boxes)if(b.innerHTML!==n.innerHTML)b.innerHTML=n.innerHTML;}
function updateBars(){updateCards();const boxes=[...(page==='work'?[]:[$('#page')]),...views.map(v=>v.box)].map(b=>b.querySelector('.qres')).filter(Boolean);if(!boxes.length)return;
 const t=document.createElement('div');t.innerHTML=barBlock();const n=t.firstChild;for(const b of boxes)if(b.dataset.h!==n.dataset.h){b.dataset.h=n.dataset.h;b.innerHTML=n.innerHTML;}}
function pagesLive(){trackEdit();if(seenQ!==S.quest){const q=M.QUESTS[seenQ];if(q&&S.quest>seenQ)doneQ=q.title;seenQ=S.quest;}
 const k=[who,S.quest,lastSig].join('|');if(k!==liveKey){liveKey=k;snap=null;if(page!=='work'||views.length){const a=document.activeElement;if(!(a&&a.tagName==='SELECT'&&a.dataset.person!==undefined))renderPage(true);}}else updateBars();}
// переход по кнопке внутри страницы: во втором окне меняется только оно, конструктор всегда один — в главном
function openPage(p){if(!acting)return go(p);if(p==='work'){if(HOST)HOST.main('constructor');}else{acting.page=p;sview=null;acting.moved(p);}}
function showCheck(){if(acting&&HOST){HOST.main('constructor');}openCheck();}
function inMirror(v,fn){acting=v;const s=sview;sview=v.sview;try{fn();}finally{v.sview=sview;sview=s;acting=null;}renderPage(true);update();}
function mirror(doc,pg,moved){doc.head.innerHTML='<meta charset="utf-8">'+[...document.querySelectorAll('style')].map(s=>s.outerHTML).join('');doc.body.className='embedded mirror';doc.body.innerHTML='<div id="page" class="on"></div>';doc.defaultView.__rough=window.__rough;
 const v={box:doc.getElementById('page'),page:pg,sview:null,k:'',moved:moved||(()=>{})};
 v.box.addEventListener('change',e=>inMirror(v,()=>pageChange(e)));v.box.addEventListener('click',e=>inMirror(v,()=>pageClick(e)));
 views.push(v);liveKey='';paintMirror(v);return{go(p){v.page=p;v.sview=null;paintMirror(v);},close(){const i=views.indexOf(v);if(i>=0)views.splice(i,1);}};}
