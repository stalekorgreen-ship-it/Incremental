// ——— «завод встал»: поломку видно прямо на поле, а в разборе видно, на каком шаге она случилась
// сколько всего выходит из блока для выбранного человека
function flowOf(n,port,p){const r=last&&last[n.id];if(!r)return 0;
 if(n.type==='table'){const t=S.tab&&S.tab[n.id];return t?Object.values(t.m).reduce((a,l)=>a+l.length,0):0;}
 if(stage(n.type)){const v=r.out.v;if(n.type==='give')return v?v.values.length:0;return r.out.tab?r.out.tab.total:0;}
 const o=r.out[port]!==undefined?r.out[port]:r.out.v;if(Array.isArray(o))return o.length;if(o&&o.values)return o.values.length;if(o&&o.rows)return o.total;return o?1:0;}
// стоит ли блок и по чьей вине: 'stop' — сломано здесь, 'starve' — сюда ничего не доходит, 'idle' — ничего не меняет
function stateOf(n,p,warn){
 if(n.type==='when')return!n.p.ev||!(n.p.cmds||[]).length||warn?'stop':'';
 if(n.type==='table')return!T.colsOf(G,n.id).length?'stop':'';
 const ins=G.wires.filter(w=>w[2]===n.id),need=M.insOf(G,n).filter(i=>!optional(n,i[0]));
 if(need.some(i=>!ins.some(w=>w[3]===i[0])))return'stop';
 if(ins.some(w=>{const m=node(w[0]);return m&&!flowOf(m,w[1],p);}))return'starve';
 if(n.type==='feed')return warn?'stop':'';
 if(n.type==='show'||n.type==='theme')return warn?'stop':'';
 if(!flowOf(n,M.B[n.type].outs[0][0],p))return'stop';
 if(n.type==='pick'&&!n.p.where)return'idle';return'';}
const STATE_TEXT={stop:'⛔ СТОИТ ЗДЕСЬ',starve:'⌛ сюда ничего не доходит',idle:'⚠ пропускает всё как есть'};
function paintState(el,n,p,warn){const s=stateOf(n,p,warn);for(const k in STATE_TEXT)el.classList.toggle('st-'+k,s===k);let b=el.querySelector('.stamp');
 if(!s){if(b)b.remove();return;}if(!b){b=document.createElement('div');b.className='stamp';el.querySelector('header').after(b);}if(b.textContent!==STATE_TEXT[s])b.textContent=STATE_TEXT[s];}
// провод: бежит, пока по нему что-то идёт; встал — красный
function paintWires(){const p=S.people[who];$$('#wires g[data-i]').forEach(g=>{const w=G.wires[+g.dataset.i],m=w&&node(w[0]);if(!m)return;const k=flowOf(m,w[1],p);g.classList.toggle('flow',!!k);g.classList.toggle('dry',!k);const t=g.querySelector('text');if(t){const s=k?num(k):'0 · пусто';if(t.textContent!==s)t.textContent=s;}});}

// ——— вердикт по человеку
const toolQuest=()=>{const q=M.QUESTS[S.quest];return q&&q.report?q:null;};
function reportFor(p){const q=toolQuest();if(!q)return null;const ctx=M.ctxOf(S),R=M.runFor(S,G,p,ctx),f=M.feedFor(S,G,p,ctx);return Object.assign(q.report(S,G,p,{...f,R}),{R,f});}
const markOf=r=>[r.ok?'good':r.wait?'wait':'badv',r.label||(r.ok?'✓ Верно':r.wait?'… Пока не проверить':'✗ Неверно')];
// блок, на котором виден итог задания
const resultNode=n=>{const q=toolQuest();if(!q)return false;return q.id==='t_online'||q.id==='t_hold'?n.type==='show'&&!!T.source(G,n.id,'v'):n.type==='feed';};
function verdictHTML(r){const[c,t]=markOf(r);let h=`<div class="verdict ${c}"><b>${t}</b>${esc(r.why)}`;
 if(r.kind==='posts'&&r.mine.length)h+=r.mine.map(m=>`<div class="pl">${r.wait?'•':m.ok?'✓':'✗'} ${esc(shortPost(m.id)||'пост №'+m.id)}</div>`).join('');
 if(r.kind==='feed'&&r.mine.length)h+=`<div class="dots">${r.mine.map(m=>`<i class="${m.ok?'y':'n'}"></i>`).join('')}</div>`;
 return h+'<button data-check="1">🔎 Разбор: почему так</button></div>';}
function addResult(el,n){const live=el.querySelector('.live');if(!live)return;let box=el.querySelector('.resbox');if(!resultNode(n)){if(box)box.remove();return;}
 if(!box){box=document.createElement('div');box.className='resbox';live.after(box);}const h=verdictHTML(reportFor(S.people[who]));if(box.dataset.h!==h){box.dataset.h=h;box.innerHTML=h;}}

// ——— табло: все 48 человек сразу
function factory(){const q=toolQuest(),box=$('#factory');box.hidden=!q||page!=='work';if(box.hidden)return;const c=q.checks(S,G)[0],ok=S.people.filter(p=>p.rs===1).length,bad=S.people.filter(p=>p.rs===0).length,rest=S.people.length-ok-bad,need=(c.label.match(/нужно (\d+)/)||[])[1];
 const w=q.board,head=w?`<b>${ok} из ${S.people.length} ${w[0]}</b> <span class="r">${w[1]}: ${bad}</span> <span class="g">${w[2]}: ${rest}</span><br><span>${esc(c.label)}</span>`:`<b>${ok} из ${S.people.length} верно</b> <span>нужно ${need}</span> <span class="r">неверно ${bad}</span> <span class="g">ещё не проверить ${rest}</span>`;
 const h=`${head}<div>${S.people.map(p=>`<i data-man="${p.i}" class="${p.rs===1?'y':p.rs===0?'n':''}${p.i===who?' me':''}" title="${esc(person(p))}"></i>`).join('')}</div>`;
 if(box.dataset.h!==h){box.dataset.h=h;box.innerHTML=h;}}

// ——— окно разбора
let chk={track:null,step:null};
function openCheck(step){chk={track:null,step:step||null};paused=true;$('#v-check').classList.add('on');drawCheck();}
function closeCheck(){$('#v-check').classList.remove('on');paused=false;update();}
const dataNodes=()=>{const depth=n=>{let d=0,c=n;while(c&&stage(c.type)&&d<12){c=T.source(G,c.id,'tab');d++;}return[c?c.id:'',d];};return G.nodes.filter(n=>n.type==='table'||stage(n.type)||n.type==='sum').sort((a,b)=>{const x=depth(a),y=depth(b);return x[0].localeCompare(y[0])||x[1]-y[1];});};
function rowsAt(n,p,R){if(n.type==='table'){const t=S.tab&&S.tab[n.id],cols=T.colsOf(G,n.id);return{cols,rows:t?T.rawRows(S,t,cols.includes('id')?[p.i]:['_'],cols.includes('word')):[]};}
 const r=R[n.id]||{in:{},out:{}},tab=n.type==='give'?r.in.tab:r.out.tab,cols=T.outCols(G,n.type==='give'?T.source(G,n.id,'tab'):n);return{cols,rows:tab&&tab.rows||[],why:r.out.why,v:r.out.v};}
const facts=(cols,r)=>cols.filter(k=>!['post','id','name','word'].includes(k)&&r[k]!==undefined).map(k=>`${T.label(k)} <b>${esc(k==='calc'?calcCell(r[k]):cell(k,r[k]))}</b>`).join(', ');
// путь одной строки по цепочке: где она ещё есть, с какими числами и где пропала
function traceChain(end,tr,p,R){const chain=[T.source(G,T.chainOf(G,end)[0].id,'tab'),...T.chainOf(G,end)].filter(Boolean);let was=null,out='';
 for(const n of chain){const a=rowsAt(n,p,R);let text,cls='';
  if(n.type==='give'){const has=!!(a.v&&a.v.values.includes(tr.val));text=has?'отдан дальше':'не отдан';cls=has?'':'lost';}
  else if(!a.cols.includes(tr.col))break;
  else{const hit=a.rows.filter(r=>r[tr.col]===tr.val);
   if(hit.length)text=(n.type==='top'?`прошёл: ${a.rows.indexOf(hit[0])+1}-й сверху${n.p.sort?' по столбцу «'+T.label(n.p.sort)+'»':' (не выбрано, по чему сортировать)'}. `:hit.length>1?`строк: ${hit.length}. Последняя: `:'есть. ')+(facts(a.cols,hit[hit.length-1])||'');
   else{cls='lost';text='здесь его нет';if(was){if(n.type==='top'){const key=n.p.sort,min=+n.p.min||0,l=was.rows.filter(r=>!key||r[key]!==undefined).sort((x,y)=>(y[key]||0)-(x[key]||0)),at=l.findIndex(r=>r[tr.col]===tr.val);text=at<0?'выброшен: нет числа, по которому идёт сортировка':min&&(was.rows.find(r=>r[tr.col]===tr.val)||{}).count<min?'убран как редкий':`не прошёл: он ${at+1}-й из ${l.length}${key?' по столбцу «'+T.label(key)+'»':''}, а берётся ${n.p.top}`;}else if(n.type==='pick')text='отсеян этим отбором';}else text='в этой таблице про него нет строк';}}
  out+=`<li class="${cls}"><button data-step="${n.id}">${esc(titleOf(n))}</button> ${text}</li>`;if(cls==='lost')break;was=a;}
 return out;}
const chainEnds=()=>G.nodes.filter(n=>stage(n.type)&&!G.nodes.some(m=>stage(m.type)&&T.source(G,m.id,'tab')===n));
function drawCheck(){const p=S.people[who],r=reportFor(p),box=$('#check-b');$('#check-who').textContent=person(p);let h='';
 const go=id=>`<button data-track="${id}">где он в моей схеме?</button>`;
 if(r){const[c,t]=markOf(r);h+=`<div class="verdict ${c}"><b>${t}</b>${esc(r.why)}</div>`;
  if(r.kind==='num')h+=`<div class="two"><div><h4>Твоя схема положила в профиль</h4><span class="huge">${r.mine===null?'ничего':r.mine}</span></div><div><h4>Как долго он сидит на самом деле</h4><span class="huge">${r.right===null?'?':r.right+' с'}</span><p>Его заходы за то же время, с: ${r.visits.slice(-12).join(', ')||'ещё нет'}</p></div></div>`;
  const name=id=>shortPost(id)?'«'+shortPost(id)+'»':'старый пост №'+id+' (уже удалён из сети)';
  const line=(m,tag)=>`<li class="${tag[0]}"><i>${tag[1]}</i><span>${esc(name(m.id))}<small>${m.part!==undefined?`на экране ${m.sec} с, а читать его ${m.len} с: это <b>${Math.round(m.part*100)}%</b>`:esc(m.note||'')}</small></span>${go(m.id)}</li>`;
  if(r.added)h+=`<h4>Что сеть показала ему по твоему списку</h4><ul>${r.added.map(([id,w,t])=>`<li class="${w>=.75?'y':w<.5?'n':''}"><i>${Math.round(w*100)}%</i><span>${esc(shortPost(id)||'старый пост №'+id)}<small>тема: ${esc(M.TOPICS[t])} · ${w>=.75?'зачитался':w<.5?'пролистал':'прочитал частично'}</small></span></li>`).join('')||'<li>пока ничего: он не заходил с этой подборкой</li>'}</ul>`;
  if(r.kind==='posts')h+=`<p>Больше 100% значит: дочитал и ещё задержался.</p><div class="two"><div><h4>Твоя схема выдала</h4><ul>${r.mine.map(m=>line(m,m.ok?['y','✓']:['n','✗'])).join('')||'<li>ничего</li>'}</ul></div><div><h4>Что он раньше дочитывал лучше всего</h4><ul>${r.best.map(m=>line(m,m.have?['y','есть']:['n','нет у тебя'])).join('')||'<li>ещё нечего сравнивать</li>'}</ul></div></div>`;
  if(r.kind==='feed')h+=`<h4>Первые десять постов в его ленте (✓ — ${esc(r.mark)})</h4><ul>${r.mine.map(m=>line(m,m.ok?['y','✓']:['n','✗'])).join('')}</ul>`;}
 if(chk.track!==null){const ends=chainEnds(),paths=ends.map(e=>traceChain(e,{col:'post',val:chk.track},p,r?r.R:M.runFor(S,G,p,M.ctxOf(S)))).filter(Boolean);
  h+=`<div class="path"><h4>Путь поста «${esc(shortPost(chk.track)||'№'+chk.track)}» по твоим блокам</h4>${paths.map(x=>`<ol>${x}</ol>`).join('')||'<p>Ни в одной цепочке нет столбца «пост».</p>'}</div>`;}
 const L=dataNodes();if(L.length){const res=G.nodes.find(n=>resultNode(n)),src=res&&T.source(G,res.id,res.type==='feed'?'posts':'v'),home=src&&stage(src.type)?T.source(G,T.chainOf(G,src)[0].id,'tab'):null;
  const n=L.find(n=>n.id===chk.step)||home&&L.find(n=>n.id===home.id)||L[0];chk.step=n.id;const R=r?r.R:M.runFor(S,G,p,M.ctxOf(S)),a=rowsAt(n,p,R);
  const mark=x=>chk.track!==null&&x.post===chk.track;const rows=[...a.rows.filter(mark),...a.rows.filter(x=>!mark(x))].slice(0,300);
  h+=`<h4>Что внутри каждого блока</h4><div class="tabs">${L.map(m=>`<button data-step="${m.id}" class="${m===n?'on':''}">${esc(titleOf(m))}</button>`).join('')}</div><p>${n.type==='table'?'Строки таблицы про этого человека':n.type==='give'?'Что пришло в этот блок':'Что выходит из этого блока'}: <b>${a.rows.length}</b>${a.rows.length>300?' (показаны первые 300)':''}${chk.track!==null?'. Выбранный пост — жёлтый, он наверху.':''}</p><div class="full">`
   +(rows.length?`<table class="grid"><tr><th>№</th>${a.cols.map(k=>`<th>${esc(T.label(k))}</th>`).join('')}</tr>${rows.map(x=>`<tr class="${mark(x)?'hit':''}"><td>${a.rows.indexOf(x)+1}</td>${a.cols.map(k=>`<td>${esc(x[k]===undefined?'—':k==='post'?shortPost(x[k])||'№'+x[k]:k==='calc'?calcCell(x[k]):cell(k,x[k]))}</td>`).join('')}</tr>`).join('')}</table>`:`<p class="verdict badv"><b>Пусто</b>${esc(a.why||'Сюда не дошла ни одна строка.')}</p>`)+'</div>';}
 const y=box.scrollTop;box.innerHTML=h;box.scrollTop=y;}
$('#v-check').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;
 if(b.id==='check-x'){closeCheck();return;}
 if(b.id==='check-prev'||b.id==='check-next'){pickPerson(who+(b.id==='check-next'?1:-1));$('#who').value=who;chk.track=null;}
 if(b.id==='check-bad'){const l=S.people.filter(p=>p.rs===0);const x=l.find(p=>p.i>who)||l[0];if(x){pickPerson(x.i);$('#who').value=who;chk.track=null;}else toast('Неверных нет','Остальных пока нечем проверить: подожди.');}
 if(b.dataset.track){chk.track=+b.dataset.track;drawCheck();$('#check-b .path').scrollIntoView({block:'nearest'});return;}
 if(b.dataset.step)chk.step=b.dataset.step;drawCheck();});
$('#factory').addEventListener('click',e=>{const i=e.target.dataset&&e.target.dataset.man;if(i===undefined)return;pickPerson(+i);$('#who').value=who;update();openCheck();});
