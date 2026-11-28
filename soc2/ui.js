(function(){
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const {TOPICS,WAVES,MODS,waveData,finalData,run,score,wrong,guess}=Sim;
const FIN=WAVES.length,KEY='lentaos-soc2';
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const copy=o=>JSON.parse(JSON.stringify(o));
let M={k:0,chain:[],open:0,hints:0,stat:{},done:{},before:null,revealed:false,rate:''};
try{const o=JSON.parse(localStorage.getItem(KEY));if(o&&Array.isArray(o.chain))M=o;}catch(e){}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(M));}catch(e){}};
let data,R,viewAt=null,sel=null;
const final=()=>M.k===FIN,hidden=()=>final()&&!M.revealed;
const stat=()=>M.stat[M.k]||(M.stat[M.k]={sec:0,changes:0,hints:0});
const load=()=>{data=final()?finalData():waveData(M.k);};
const fmt=x=>x>=100?Math.round(x):x>=10?Math.round(x*10)/10:x>=1?Math.round(x*100)/100:Math.round(x*1000)/1000;
// что за числа сейчас на оси
function unit(n){const c=M.chain.slice(0,n),u=c.some(m=>m.type==='usual'),l=c.some(m=>m.type==='len');return u?'во сколько раз больше обычного':l?'секунд на слово':'секунды';}
const short=n=>{const u=unit(n);return u==='секунды'?'с':u==='секунд на слово'?'с на слово':'× обычного';};
// ползунок порога: от 0,05 до 1000, равные шаги = равные разы
const toX=p=>{const x=.05*Math.pow(20000,p/1000);return +x.toPrecision(2);},toP=x=>Math.round(Math.log(x/.05)/Math.log(20000)*1000);

function modHTML(m,i){const d=MODS[m.type];let body='';
 if(m.type==='len')body=`<small>секунды ÷ (слов в посте + <b data-v="k">${m.p.k}</b>)</small><small>запас слов</small><input type="range" min="0" max="30" value="${m.p.k}" data-p="k">`;
 if(m.type==='usual')body=`<small>у каждого человека своя мерка</small><select data-p="how"><option value="mean"${m.p.how==='mean'?' selected':''}>обычное = среднее</option><option value="median"${m.p.how==='median'?' selected':''}>обычное = серединное</option></select>`;
 if(m.type==='drop')body=`<select data-p="dir"><option value="more"${m.p.dir==='more'?' selected':''}>всё, что больше</option><option value="less"${m.p.dir==='less'?' selected':''}>всё, что меньше</option></select><small><b data-v="x">${fmt(m.p.x)}</b> ${short(i)}</small><input type="range" min="0" max="1000" value="${toP(m.p.x)}" data-p="x">`;
 return `<div class="mod${viewAt===i+1?' view':''}" data-i="${i}" style="--c:${d.c}"><header><b>${d.name}</b><button data-mv="-1"${i?'':' disabled'} title="Раньше">◀</button><button data-mv="1"${i<M.chain.length-1?'':' disabled'} title="Позже">▶</button><button data-del title="Убрать">×</button></header>${body}</div>`;}
function drawChain(){const arrow='<span class="arrow">➜</span>';
 $('#chain').innerHTML=`<div class="mod fixed${viewAt===0?' view':''}" data-i="-1" style="--c:#2fb36b"><b>📱 Лента</b><small>готовая: показывает посты и считает секунды на экране</small></div>`+M.chain.map((m,i)=>arrow+modHTML(m,i)).join('')+arrow+`<div class="mod fixed" data-i="end" style="--c:#ffd23f"><b>🧠 Память вкуса</b><small>готовая: кому что интересно</small></div>`;
 const tools=final()?['len','usual','drop']:WAVES[M.k].tools;
 $('#palette').innerHTML='<span>Добавить:</span>'+tools.map(t=>`<button data-add="${t}" style="--c:${MODS[t].c}" title="${MODS[t].about}"${M.chain.length>=6?' disabled':''}>+ ${MODS[t].name}</button>`).join('')+(hidden()?'<span id="legend"><i style="background:#8fa3c4"></i>анкет у новых людей нет</span>':'<span id="legend"><i style="background:#3ddc84"></i>было интересно<i style="background:#ff5d5d"></i>скучно<i style="background:#0b1120;box-shadow:0 0 0 2px #fff"></i>сеть ошибается</span>');}
function buildPlot(){const plot=$('#plot');plot.innerHTML='<div id="trash">корзина</div><div id="cut"><em>← скучно</em><span>интересно →</span></div><div id="axis"></div><div id="ticks"></div>'+data.map((d,r)=>`<div class="rowbg" data-r="${r}"></div><button class="pname" data-person="${r}" style="color:${d.p.col}" title="Посмотреть, как человек листает">▶ ${d.p.name}</button>`).join('');
 let k=0;const frag=document.createDocumentFragment();data.forEach((d,r)=>d.list.forEach(v=>{const e=document.createElement('div');e.className='dot';e.dataset.k=k++;e.dataset.r=r;frag.appendChild(e);}));plot.appendChild(frag);}
function paint(){R=run(data,M.chain);const n=viewAt==null?M.chain.length:Math.min(viewAt,M.chain.length),vals=R.stages[n],sc=score(R.all,vals),end=score(R.all,R.stages[M.chain.length]);
 const plot=$('#plot'),W=plot.clientWidth,H=plot.clientHeight-38,rh=H/data.length,x0=164,x1=W-14;
 const real=vals.filter(x=>x!=null&&x>0);let lo=Math.min(...real,1e9),hi=Math.max(...real,-1e9);if(!(hi>lo)){lo=.5;hi=2;}
 const X=x=>x0+(Math.log(Math.max(x,lo))-Math.log(lo))/(Math.log(hi)-Math.log(lo))*(x1-x0);
 $$('.rowbg').forEach((e,r)=>{e.style.top=18+r*rh+"px";e.style.height=rh+'px';});$$('.pname').forEach((e,r)=>e.style.top=(18+r*rh+rh/2-11)+"px");
 $$('.dot').forEach(e=>{const k=+e.dataset.k,r=+e.dataset.r,v=R.all[k],x=vals[k],j=((k*37)%11)/10-.5,y=18+r*rh+rh/2+j*Math.max(0,rh-16);
  e.style.top=y+'px';e.style.left=(x==null?104+((k*53)%36):X(x))+'px';
  e.className='dot '+(hidden()?'u':v.like?'y':'n')+(x==null?' gone':!hidden()&&wrong(v,x,sc.cut)?' bad':'')+(sel===k?' sel':'');});
 const cut=$('#cut');cut.style.display=hidden()||!real.length?'none':'';cut.style.left=X(sc.cut)+'px';
 const ticks=[];for(let e=-3;e<=4;e++)for(const m of [1,3]){const t=m*Math.pow(10,e);if(t>=lo&&t<=hi)ticks.push(`<span class="tick" style="left:${X(t)}px">${fmt(t)}</span>`);}$('#ticks').innerHTML=ticks.join('');
 $('#axis').textContent=unit(n)+(viewAt!=null&&viewAt<M.chain.length?` · показана ступень ${n}, а не конец цепочки`:'');
 const goal=final()?93:WAVES[M.k].goal,ok=!hidden()&&end.pct>=goal;
 $('#fill').style.width=hidden()?'0':Math.max(3,(end.pct-50)*2)+'%';$('#fill').className=ok?'ok':'';$('#goal').style.left=(goal-50)*2+'%';$('#goal').style.display=hidden()?'none':'';
 $('#mtext').textContent=hidden()?'Незнакомцы: проверить себя нечем, пока не откроешь правду':`Сеть угадывает ${end.pct} из 100   ·   нужно ${goal}`+(end.pct<=52?'   (как монетка)':'');
 if(ok&&!final()&&!M.done[M.k]){M.done[M.k]=1;save();drawSide(true);cheer();}else if(!ok!==!$('#side .ok'))drawSide(ok);}
function cheer(){const m=$('#meter');m.animate([{transform:'scale(1)'},{transform:'scale(1.04,1.35)'},{transform:'scale(1)'}],{duration:500});}
function drawSide(ok){if(ok==null){const r=run(data,M.chain);ok=!hidden()&&score(r.all,r.stages.at(-1)).pct>=(final()?93:WAVES[M.k].goal);}
 if(final()){$('#side').innerHTML=`<h2>Финал: 12 незнакомцев</h2><p>Анкет они не заполняли. Лайков нет. Твоя цепочка смотрит только на секунды и по ним решает, какие <b>две темы</b> любит каждый.</p><div class="box look">Тут все беды сразу: медленные, быстрые, чаёвники и те, кто листает не глядя.</div><div class="btns"><button class="primary" data-reveal>${M.revealed?'Показать ещё раз':'Открыть правду'}</button></div>${M.revealed?'<p>Теперь точки раскрашены: можно донастроить и открыть снова.</p><div class="btns"><button data-report>Отчёт о пробе</button></div>':''}`;return;}
 const w=WAVES[M.k],h=stat().hints;
 $('#side').innerHTML=`<h2>${M.k+1}. ${w.title}</h2><p>${w.story}</p>`+(M.before&&M.before.k===M.k?`<div class="box">Прошлая цепочка на старых людях давала <b>${M.before.old}</b>, а с новыми даёт <b>${M.before.now}</b>.</div>`:'')+
 (ok?`<div class="box ok"><b>Получилось.</b> Можно двигаться дальше или выжать ещё.</div>`:`<div class="box look">🔍 ${w.look}</div>`)+
 w.hints.slice(0,h).map(t=>`<div class="box hint">💡 ${t}</div>`).join('')+
 `<div class="btns">${ok||M.done[M.k]?`<button class="primary" data-next${ok?'':' disabled'}>Дальше →</button>`:''}${h<w.hints.length?'<button data-hint>Подсказка</button>':''}${ok?'':'<button data-skip>Пропустить</button>'}</div><p style="color:#a9b8d4">Наведи на точку: увидишь, что это был за пост и что на самом деле делал человек. Нажми на модуль — увидишь точки сразу после него. Нажми на имя — посмотришь, как человек листает.</p>`;}
function drawAll(){$('#title').textContent=final()?'Интерес без лайков · финал':`Интерес без лайков · ${M.k+1} из ${FIN}`;drawChain();drawSide();paint();}
function changed(){viewAt=null;stat().changes++;drawChain();paint();save();}
function next(){const before=score(run(data,M.chain).all,run(data,M.chain).stages.at(-1)).pct;M.k++;M.open=Math.max(M.open,M.k);load();const r=run(data,M.chain);M.before={k:M.k,old:before,now:score(r.all,r.stages.at(-1)).pct};viewAt=null;sel=null;buildPlot();drawAll();save();}
function goTo(k){M.k=k;M.before=null;load();viewAt=null;sel=null;buildPlot();drawAll();save();}

// ---------- окна ----------
let timer=null;
function dialog(html,wide){clearTimeout(timer);$('#dlg').className='dlg'+(wide?' wide':'');$('#dlg').innerHTML=html;$('#veil').classList.add('on');}
const close=()=>{clearTimeout(timer);$('#veil').classList.remove('on');};
// как человек листает: ускоренно, но видно, кто читает, кто мотает, а кто ушёл
function watch(r){const d=data[r],list=d.list.slice(0,40);let i=0;
 // сначала самое показательное: обычные посты и все странности
 const odd=list.filter(v=>v.junk).slice(0,3),usual=list.filter(v=>!v.junk).slice(0,6),show=[...usual.slice(0,3),...odd,...usual.slice(3)].slice(0,8);
 dialog(`<h3>Как листает ${d.p.name}</h3><div class="clock" id="w-clock">0.0 с</div><div class="ph" id="w-ph"></div><div class="btns" style="justify-content:center"><button data-close>Хватит</button></div>`);
 const step=()=>{const v=show[i%show.length],dur=Math.min(2600,Math.max(260,v.junk==='tea'?2600:v.sec*170)),t0=Date.now(),ph=$('#w-ph');if(!ph)return;
  ph.className='ph'+(v.junk==='tea'?' away':'');ph.innerHTML=v.junk==='tea'?'<b>…</b><p>телефон лежит на столе</p>':`<small>${TOPICS[v.topic][0]} · ${v.words} слов</small><b>${esc(v.title)}</b><p>${'▬'.repeat(Math.min(60,v.words)).replace(/(▬{9})/g,'$1 ')}</p><small>${v.junk==='flick'?'⏩ мелькнуло':hidden()?'':v.like?'😃 читает':'😐 проглядывает'}</small>`;
  const tick=()=>{const c=$('#w-clock');if(!c)return;const f=Math.min(1,(Date.now()-t0)/dur);c.textContent=(v.sec*f).toFixed(1)+' с';if(f<1)timer=setTimeout(tick,50);else timer=setTimeout(()=>{i++;step();},500);};tick();};step();}
function reveal(){const r=run(data,M.chain),vals=r.stages.at(-1),mine=guess(data,vals),raw=guess(data,r.stages[0]),sum=a=>a.reduce((s,x)=>s+x.hit,0),pct=score(r.all,vals).pct;
 if(!M.revealed){M.final={pct,topics:sum(mine),chain:copy(M.chain)};}M.revealed=true;save();paint();drawChain();drawSide();
 dialog(`<h3>Что сеть поняла о людях, которые не поставили ни одного лайка</h3><div class="cards">${mine.map((p,i)=>`<div class="card" style="animation-delay:${i*.22}s"><b style="color:${p.col}">${p.name}</b>${p.guess.map(t=>`<span class="${p.truth.includes(t)?'':'miss'}">${p.truth.includes(t)?'✓':'✗'} ${TOPICS[t][0]}</span>`).join('')}${p.hit<2?`<small>на самом деле: ${p.truth.map(t=>TOPICS[t][0]).join(', ')}</small>`:''}</div>`).join('')}</div><p style="font-size:18px"><b>Угадано тем: ${sum(mine)} из 24.</b> По голым секундам было бы ${sum(raw)}. Отдельные посты: ${pct} из 100.</p><p><b>Как тебе эта проба?</b></p><div class="btns">${[['fun','Интересно'],['mid','Так себе'],['boring','Душно'],['stuck','Не понял']].map(([k,t])=>`<button data-rate="${k}">${t}</button>`).join('')}</div><div class="btns"><button data-report>Отчёт о пробе</button><button data-close>Закрыть и донастроить</button></div>`,true);}
const RATE={fun:'интересно',mid:'так себе',boring:'душно',stuck:'не понял'};
function report(){const lines=WAVES.map((w,k)=>{const s=M.stat[k];return s?`${k+1}. ${w.title}: ${M.done[k]?'пройдено':s.skipped?'пропущено':'не пройдено'}, ${(s.sec/60).toFixed(1)} мин, правок ${s.changes}, подсказок ${s.hints}`:null;}).filter(Boolean);
 const s=M.stat[FIN];if(s)lines.push(`Финал: ${(s.sec/60).toFixed(1)} мин`+(M.final?`, с первого раза тем ${M.final.topics}/24, постов ${M.final.pct}/100`:''));
 lines.push('Оценка: '+(RATE[M.rate]||'не поставлена'),'Цепочка: '+(M.chain.map(m=>MODS[m.type].name+' '+Object.values(m.p).join(' ')).join(' → ')||'пустая'));
 dialog(`<h3>Отчёт о пробе</h3><p>Скопируй и пришли. Можно дописать своими словами.</p><textarea id="rep" readonly>${esc(lines.join('\n'))}</textarea><div class="btns"><button data-copy>Скопировать</button><button data-close>Закрыть</button></div>`);}
function menu(){dialog(`<h3>Меню</h3><div class="btns" style="flex-direction:column">${[...WAVES.map(w=>w.title),'Финал: незнакомцы'].map((t,k)=>`<button data-go="${k}"${k<=M.open?'':' disabled'}>${k+1}. ${t}</button>`).join('')}</div><div class="btns"><button data-report>Отчёт о пробе</button><button data-wipe>Начать сначала</button><button data-close>Закрыть</button></div>`);}

// ---------- действия ----------
document.addEventListener('click',e=>{const b=e.target.closest('button'),mod=e.target.closest('.mod');
 if(b){const d=b.dataset,i=mod?+mod.dataset.i:-1;
  if(d.add){M.chain.push({type:d.add,p:copy(MODS[d.add].def)});changed();}
  else if(b.hasAttribute('data-del')){M.chain.splice(i,1);changed();}
  else if(d.mv){const j=i+ +d.mv;[M.chain[i],M.chain[j]]=[M.chain[j],M.chain[i]];changed();}
  else if(d.person!=null)watch(+d.person);
  else if(b.hasAttribute('data-hint')){stat().hints++;drawSide();save();}
  else if(b.hasAttribute('data-next'))next();
  else if(b.hasAttribute('data-skip')){stat().skipped=1;next();}
  else if(b.hasAttribute('data-reveal'))reveal();
  else if(d.rate){M.rate=d.rate;save();$$('[data-rate]').forEach(x=>x.style.outline=x===b?'3px solid #ffd23f':'');}
  else if(b.hasAttribute('data-report'))report();
  else if(b.hasAttribute('data-copy')){$('#rep').select();try{navigator.clipboard.writeText($('#rep').value);}catch(_){}try{document.execCommand('copy');}catch(_){}b.textContent='Скопировано';}
  else if(b.hasAttribute('data-close'))close();
  else if(b.id==='b-menu')menu();
  else if(d.go!=null){close();goTo(+d.go);}
  else if(b.hasAttribute('data-wipe')){if(b.dataset.sure){M={k:0,chain:[],open:0,hints:0,stat:{},done:{},before:null,revealed:false,rate:''};close();goTo(0);}else{b.dataset.sure=1;b.textContent='Точно стереть всё?';}}
  return;}
 if(e.target.classList.contains('dot')){showTip(e.target,e);return;}
 $('#tip').classList.remove('on');
 if(mod&&!e.target.closest('input,select')){const i=mod.dataset.i;viewAt=i==='end'?null:+i+1;sel=null;drawChain();paint();}});
function showTip(el,e){const k=+el.dataset.k,v=R.all[k],n=viewAt==null?M.chain.length:viewAt,x=R.stages[n][k],t=$('#tip');
 t.innerHTML=`<b>${esc(v.title)}</b><small>${v.who} · ${TOPICS[v.topic][0]} · ${v.words} слов</small><p>На экране: <b>${v.sec} с</b></p><p>Сейчас на оси: <b>${x==null?'в корзине':fmt(x)+' '+short(n)}</b></p>`+(hidden()?'':`<p>На самом деле: ${v.what}.</p><p>${v.like?'🟢 тема интересна':'🔴 тема скучна'}</p>`);
 t.classList.add('on');t.style.left=Math.min(innerWidth-262,e.clientX+14)+'px';t.style.top=Math.max(6,Math.min(innerHeight-t.offsetHeight-8,e.clientY+12))+'px';}
$('#plot').addEventListener('pointerover',e=>{if(e.target.classList.contains('dot'))showTip(e.target,e);});
$('#plot').addEventListener('pointerout',e=>{if(e.target.classList.contains('dot'))$('#tip').classList.remove('on');});
document.addEventListener('input',e=>{const el=e.target,mod=el.closest('.mod');if(!mod||!el.dataset.p||el.tagName!=='INPUT')return;const m=M.chain[+mod.dataset.i],k=el.dataset.p;
 m.p[k]=k==='x'?toX(+el.value):+el.value;const v=mod.querySelector(`[data-v="${k}"]`);if(v)v.textContent=fmt(m.p[k]);viewAt=null;paint();});
document.addEventListener('change',e=>{const el=e.target,mod=el.closest('.mod');if(!mod||!el.dataset.p)return;
 if(el.tagName==='SELECT'){const m=M.chain[+mod.dataset.i];m.p[el.dataset.p]=el.value;
  // при смене стороны порог ставим на край, чтобы ничего не пропало само
  if(el.dataset.p==='dir')m.p.x=el.value==='less'?.05:1000;changed();}else{stat().changes++;save();}});
addEventListener('resize',()=>paint());addEventListener('keydown',e=>{if(e.key==='Escape')close();});
setInterval(()=>{if(!document.hidden){stat().sec++;if(stat().sec%10===0)save();}},1000);
load();buildPlot();drawAll();
window.__soc2={get M(){return M;},pct:()=>{const r=run(data,M.chain);return score(r.all,r.stages.at(-1)).pct;},toP};
})();
