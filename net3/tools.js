// Приборы: игрок сам измеряет и хранит. Готовы только действия пользователя.
// «Когда» выполняет список команд (секундомеры, запись строки), «Таблица» хранит строки как есть,
// «Сводка» отбирает, объединяет и считает, «Тема» собирает слова аудитории.
(function(root){
const EV={in:'зашёл в сеть',show:'увидел пост',hide:'пост ушёл с экрана',like:'поставил лайк',out:'вышел из сети',site:'зашёл на сайт',msg:'написал в личку',say:'сказал вслух (микрофон)'};
const CMD={start:'запустить секундомер',stop:'остановить секундомер',write:'записать строку в'};
const SW=['sw1','sw2','sw3'];
const COL={id:'ID',name:'имя',post:'пост',len:'длина поста, с',word:'слово',topic:'тема',tod:'время суток',city:'город по IP',sw1:'секундомер 1',sw2:'секундомер 2',sw3:'секундомер 3'};
const ALWAYS=['id','name','tod',...SW],OFPOST=['post','len','word'],KEYS=['id','post','word','topic','tod','city'];
const hasPost=ev=>ev==='show'||ev==='hide'||ev==='like';
const colsFor=ev=>hasPost(ev)?['id','name','post','len','word','topic','tod',...SW]:ev==='in'?['id','name','city','tod',...SW]:ev==='site'||ev==='say'?['id','name','topic','tod',...SW]:ev==='msg'?['id','name','word','tod',...SW]:ALWAYS;
const FN={sum:'сумма',count:'сколько раз',max:'самое большое',last:'последнее',avg:'среднее'};
const WHERE={'':'все строки','me:id':'где ID — этот человек','me:now':'этот человек, в это же время суток','in:post':'где пост из списка на входе','in:id':'где ID из списка на входе','in:word':'где слово из списка на входе'};
// «Сводка» разрезана на пять маленьких блоков. Движок один: цепочка блоков складывается в одну настройку (flat)
const STAGES=['pick','group','div','top','give'],RANK={table:0,pick:1,group:2,div:3,top:4,give:5};
const KEEP={pick:['where'],group:['by','by2','aggs'],div:['a','b'],top:['sort','top','min'],give:['out']};
const TYPES=['when','table','sum',...STAGES,'theme','show'];
const BLOCKS={
 when:{title:'Когда пользователь…',ins:[],outs:[],p:{ev:'',cmds:[]}},
 table:{title:'Таблица',ins:[],outs:[['tab','строки','tab']],p:{num:0}},
 sum:{title:'Сводка',ins:[],outs:[['tab','итоговая таблица','tab'],['v','что выдать','sig']],p:{where:'',by:'',by2:'',aggs:[],a:'',b:'',min:0,sort:'',top:999,out:''}},
 pick:{title:'Отбор',ins:[],outs:[['tab','отобранные записи','tab']],p:{where:''}},
 group:{title:'Подсчёт',ins:[],outs:[['tab','посчитанная таблица','tab']],p:{by:'',by2:'',aggs:[]}},
 div:{title:'Деление',ins:[],outs:[['tab','таблица с долей','tab']],p:{a:'',b:''}},
 top:{title:'Верхушка',ins:[],outs:[['tab','лучшие строки','tab']],p:{sort:'',top:999,min:0}},
 give:{title:'Выдать',ins:[],outs:[['v','результат','sig']],p:{out:''}},
 theme:{title:'Тема по словам',ins:[['tab','кто какие слова лайкал','tab']],outs:[['v','посты темы','sig']],p:{name:'',seed:'',cut:''}},
 show:{title:'В профиль человека',ins:[['v','что показать','sig']],outs:[],p:{}}};

// ——— слова поста: первые пять букв, чтобы «кот» и «кота» были рядом по возможности
const forms={};
function wordsOf(x){if(x.ws)return x.ws;const seen={},r=[];for(const w of String(x.text).toLowerCase().replace(/ё/g,'е').match(/[а-я]+/g)||[]){if(w.length<3)continue;const k=w.slice(0,5);if(!seen[k]){seen[k]=1;r.push(k);if(!forms[k]||w.length<forms[k].length)forms[k]=w;}}return x.ws=r;}
const form=(S,k)=>(S.forms&&S.forms[k])||forms[k]||k;
const fullSec=x=>x.huge?110+x.dur*.5:x.long?18+x.dur*.2:7+x.dur*.15;           // сколько секунд занимает пост, если прочитать целиком
const rowSec=r=>fullSec(r.x)*r.w+3;
const NAMES=['Аня','Борис','Вера','Глеб','Даша','Егор','Жанна','Захар','Инна','Костя','Лена','Марк','Нина','Олег','Поля','Рома','Света','Тимур','Уля','Фёдор','Юля','Яков','Алиса','Матвей'];

// ——— действия пользователя за один заход по порядку
function eventsOf(v){let t=0;const E=[{e:'in',t:0}];for(const r of v.rows){E.push({e:'show',t,x:r.x});const d=rowSec(r);if(r.like)E.push({e:'like',t:t+d*.8,x:r.x});t+=d;E.push({e:'hide',t,x:r.x});}E.push({e:'out',t:v.sec});return E;}

// ——— таблицы. Столбцы таблицы — всё, что в неё пишут все команды вместе
function writers(G,tid){const r=[];for(const n of G.nodes)if(n.type==='when'&&n.p.ev)(n.p.cmds||[]).forEach(c=>{if(c.c==='write'&&c.t===tid)r.push([n,c]);});return r;}
const ORDER=['id','name','post','len','word','topic','tod','city','sw1','sw2','sw3'];
function colsOf(G,tid){const s=new Set();for(const[n,c]of writers(G,tid))for(const k of c.cols||[])if(colsFor(n.p.ev).includes(k))s.add(k);return ORDER.filter(k=>s.has(k));}
// таблица помнит, кто и что в неё писал: если настройки сменили, старые строки уже ничего не значат
function tableData(S,G,tid){S.tab=S.tab||{};const cols=colsOf(G,tid),sig=JSON.stringify(writers(G,tid).map(([n,c])=>[n.p.ev,c.cols,(n.p.cmds||[])]));let t=S.tab[tid];if(!t||t.sig!==sig)t=S.tab[tid]={sig,cols,m:{},n:0};return t;}
const PER=150,SHARED=2500,WPER=120,WSHARED=4000;
// строка хранит номер поста; слова поста лежат отдельно, а в сводке строка со словами раскрывается по строке на слово
// строки со словами тяжёлые и быстро устаревают: их хранится меньше
function addRow(t,key,row){const l=t.m[key]||(t.m[key]=[]);l.push(row);const words=t.cols.includes('word'),cap=key==='_'?(words?WSHARED:SHARED):(words?WPER:PER);if(l.length>cap)l.splice(0,l.length-cap);t.n++;}
function remember(S,x){S.pw=S.pw||{};if(!S.pw[x.id]){const ws=wordsOf(x);S.forms=S.forms||{};for(const w of ws)if(!S.forms[w])S.forms[w]=forms[w];S.pw[x.id]=ws.join(' ');}}
function forget(S){const used=new Set();for(const k in S.tab){const t=S.tab[k],i=t.cols.indexOf('word');if(i<0)continue;for(const p in t.m)for(const r of t.m[p])used.add(String(r[i]));}for(const id in S.pw)if(!used.has(id))delete S.pw[id];}

// заход прошёл: выполняем команды по порядку для каждого действия
function record(S,G,p,v,tr){p.vlog=[...(p.vlog||[]),Math.round(v.sec)].slice(-PER);const W=G.nodes.filter(n=>n.type==='when'&&n.p.ev&&(n.p.cmds||[]).length);if(!W.length)return;
 const sw={},val=(k,t)=>{const s=sw[k];return!s?null:Math.round((s.stop===null?t:s.stop)-s.start);},tables=new Map();
 const E=eventsOf(v);if(tr)for(const a of tr.list){const e={e:a.e,t:0,topic:a.topic};if(a.e==='msg')e.x=tr.post(a.topic,a.k);E.splice(1,0,e);}
 for(const e of E)for(const n of W){if(n.p.ev!==e.e)continue;for(const c of n.p.cmds){
   if(c.c==='start')sw['sw'+(c.n||1)]={start:e.t,stop:null};
   else if(c.c==='stop'){const s=sw['sw'+(c.n||1)];if(s&&s.stop===null)s.stop=e.t;}
   else if(c.c==='write'&&G.nodes.some(m=>m.id===c.t&&m.type==='table')){let t=tables.get(c.t);if(!t)tables.set(c.t,t=tableData(S,G,c.t));
     const mine=new Set((c.cols||[]).filter(k=>colsFor(e.e).includes(k)));if(!mine.size)continue;
     const row=t.cols.map(k=>!mine.has(k)?null:k==='id'?p.i:k==='name'?NAMES[p.i%24]:k==='post'?e.x.id:k==='len'?Math.round(fullSec(e.x)):k==='word'?(e.x?(remember(S,e.x),e.x.id):null):k==='topic'?(e.e==='msg'?null:e.x?e.x.topic:e.topic):k==='tod'?(tr?tr.slot:0):k==='city'?p.city:val(k,e.t));
     addRow(t,mine.has('id')?p.i:'_',row);}}}
 if((S.pwn=(S.pwn||0)+1)%400===0)forget(S);}

// ——— чтение строк. Строка сводки и таблицы — объект {столбец: значение}
function rawRows(S,t,keys,needWords){const out=[],wi=needWords?t.cols.indexOf('word'):-1;for(const k of keys){for(const r of t.m[k]||[]){const o={};t.cols.forEach((c,i)=>{if(r[i]!==null&&c!=='word')o[c]=r[i];});if(wi<0)out.push(o);else if(r[wi]!==null){for(const w of split(S.pw[r[wi]]||''))if(w)out.push({...o,word:w});}}}return out;}
const label=k=>{if(!k)return'';if(COL[k])return COL[k];if(k==='count')return'сколько раз';if(k==='calc')return'свой столбец';if(k.startsWith('2.'))return'из второй: '+label(k.slice(2));const[f,c]=k.split(':');return FN[f]+': '+label(c);};
const aggKey=a=>a.f==='count'?'count':a.f+':'+a.col;
const source=(G,id,port)=>{const w=G.wires.find(w=>w[2]===id&&w[3]===port),m=w&&G.nodes.find(n=>n.id===w[0]);return m||null;};
function flat(G){if(!G.nodes.some(n=>STAGES.includes(n.type)))return G;const byId=new Map(G.nodes.map(n=>[n.id,n])),into=new Map();for(const w of G.wires)into.set(w[2]+'|'+w[3],w);
 const nodes=[],wires=G.wires.filter(w=>{const m=byId.get(w[2]);return!m||!STAGES.includes(m.type);});
 for(const n of G.nodes){if(!STAGES.includes(n.type)){nodes.push(n);continue;}const chain=[];let c=n;while(c&&STAGES.includes(c.type)&&chain.length<12){chain.unshift(c);const w=into.get(c.id+'|tab');c=w&&byId.get(w[0]);}
  const p={where:'',by:'',by2:'',aggs:[],a:'',b:'',min:0,sort:'',top:999,out:''};if(c)wires.push([c.id,'tab',n.id,'tab']);
  for(const s of chain){for(const k of KEEP[s.type])if(s.p[k]!==undefined)p[k]=s.p[k];const port=s.type==='pick'?'of':s.type==='div'?'add':null,w=port&&into.get(s.id+'|'+port);if(w)wires.push([w[0],w[1],n.id,port]);}
  nodes.push({...n,type:'sum',stage:n.type,p});}
 return{...G,nodes,wires,flat:true};}
// блоки цепочки от начала до n включительно
function chainOf(G,n){const r=[];let c=n;while(c&&STAGES.includes(c.type)&&r.length<12){r.unshift(c);c=source(G,c.id,'tab');}return r;}
// новый блок m ставится в цепочку блока n на своё место, даже если он должен стоять раньше
function insert(G,n,m){const chain=chainOf(G,n),later=chain.find(c=>RANK[c.type]>RANK[m.type]);
 const before=later?source(G,later.id,'tab'):n;if(before){G.wires=G.wires.filter(w=>!(w[2]===m.id&&w[3]==='tab'));G.wires.push([before.id,'tab',m.id,'tab']);}
 if(later){G.wires=G.wires.filter(w=>!(w[2]===later.id&&w[3]==='tab'));G.wires.push([m.id,'tab',later.id,'tab']);}}
// какие столбцы выйдут из блока
function outCols(G,n,deep){if(!n||(deep||0)>6)return[];if(STAGES.includes(n.type)){const F=flat(G);return outCols(F,F.nodes.find(m=>m.id===n.id),deep);}if(n.type==='table')return colsOf(G,n.id);if(n.type!=='sum')return[];const inp=outCols(G,source(G,n.id,'tab'),(deep||0)+1),r=[];
 // блок цепочки до «Подсчёта» ничего не склеивает: столбцы проходят насквозь
 if(n.stage&&!n.p.by&&!(n.p.aggs||[]).length)return n.p.a&&n.p.b?[...inp,'calc']:inp;
 for(const k of[n.p.by,n.p.by2])if(k&&inp.includes(k)&&!r.includes(k))r.push(k);if(r.includes('id')&&inp.includes('name'))r.push('name');
 for(const a of n.p.aggs||[])if(a.f&&(a.f==='count'||inp.includes(a.col))&&!r.includes(aggKey(a)))r.push(aggKey(a));
 if(n.p.a&&n.p.b)r.push('calc');return r;}
// столбцы второй сводки, которые можно взять в «свой столбец»
const addCols=(G,n)=>outCols(G,source(G,n.id,'add')).filter(k=>!KEYS.includes(k)&&k!=='name').map(k=>'2.'+k);
function insFor(G,n){if(STAGES.includes(n.type)){const r=[['tab','записи','tab']];if(n.type==='pick'&&String(n.p.where).startsWith('in:'))r.push(['of','список для отбора','sig']);if(n.type==='div')r.push(['add','вторая таблица (по желанию)','tab']);return r;}
 const r=[['tab','откуда строки','tab']];if(String(n.p.where).startsWith('in:'))r.push(['of','список для отбора','sig']);r.push(['add','вторая сводка (по желанию)','tab']);return r;}

const num=v=>typeof v==='number'?v:0;
function aggregate(rows,by,aggs){const groups=new Map();for(const o of rows){let key='';let skip=false;for(const k of by){if(o[k]===undefined){skip=true;break;}key+=o[k]+'|';}if(skip)continue;let g=groups.get(key);if(!g){g={n:0,o:{},acc:{}};for(const k of by)g.o[k]=o[k];if(by.includes('id')&&o.name!==undefined)g.o.name=o.name;groups.set(key,g);}g.n++;
  for(const a of aggs){if(a.f==='count')continue;const v=o[a.col];if(typeof v!=='number')continue;const k=aggKey(a),c=g.acc[k]||(g.acc[k]={s:0,n:0,max:-Infinity,last:null});c.s+=v;c.n++;if(v>c.max)c.max=v;c.last=v;}}
 return[...groups.values()].map(g=>{for(const a of aggs){const k=aggKey(a);if(a.f==='count'){g.o[k]=g.n;continue;}const c=g.acc[k];if(c)g.o[k]=a.f==='sum'?c.s:a.f==='max'?c.max:a.f==='last'?c.last:c.s/c.n;}return g.o;});}

// строки, которые даёт таблица или сводка для этого человека
function rowsOf(S,G,n,R,ctx,p,only){if(n.type==='table'){const t=S.tab&&S.tab[n.id];if(!t)return[];const word=t.cols.includes('word')&&(!only||only.word);
  let keys=Object.keys(t.m);if(only&&only.ids&&t.cols.includes('id'))keys=keys.filter(k=>k!=='_'&&only.ids.has(+k));return rawRows(S,t,keys,word);}
 const r=R&&R[n.id]&&R[n.id].out.tab;return r&&r.rows||[];}

const OWNFREE=w=>w!=='me:id'&&w!=='me:now';
const SPL=new Map(),split=s=>{let a=SPL.get(s);if(!a){if(SPL.size>6000)SPL.clear();SPL.set(s,a=String(s||'').split(' ').filter(Boolean));}return a;};
const CACHE=new WeakMap();
// «сколько раз какое слово» по всей таблице считается напрямую, без разворачивания каждой строки
function countWords(S,t){const c=new Map(),wi=t.cols.indexOf('word');for(const k in t.m)for(const r of t.m[k]){if(r[wi]===null)continue;for(const w of split(S.pw[r[wi]]||''))if(w)c.set(w,(c.get(w)||0)+1);}return[...c].map(([word,count])=>({word,count}));}
// промежуточный блок цепочки считается, только когда его таблицу кто-то смотрит: иначе игра тормозит
function lazyTab(o,id,make){let got=null;const calc=()=>{if(!got){const x={};make(x);got=x.tab||{rows:[],total:0};o.picked=x.picked;o.why=x.why;}return got;};o.tab={id,type:'tab',get rows(){return calc().rows;},get total(){return calc().total;}};}
function summary(S,G,n,I,o,ctx,p,R){const src=source(G,n.id,'tab');if(!src||!I.tab)return;
 const inCols=outCols(G,src),by=[n.p.by,n.p.by2].filter((k,i,a)=>k&&inCols.includes(k)&&a.indexOf(k)===i),aggs=(n.p.aggs||[]).filter(a=>a.f&&(a.f==='count'||inCols.includes(a.col)));
 const where=n.p.where||'',mineW=where==='me:id'||where==='me:now';let list=null;if(where.startsWith('in:')){const s=I.of,want={post:'post',id:'man',word:'word'}[where.slice(3)];if(!s){o.why='подключи список для отбора';return;}if(s.type!==want){o.why='на вход «список для отбора» нужны '+({post:'посты',man:'люди',word:'слова'}[want]);return;}list=new Set(s.values);}
 // то, что одинаково для всех людей, считаем один раз за ход
 const personal=!!where||src.type!=='table'||!!n.p.b&&n.p.b.startsWith('2.');const ck='s'+n.id;let rows=!personal&&ctx[ck];
 // общая сводка по всем строкам тяжёлая: пересчитываем её не чаще раза в секунду игры
 let shared=null;if(!personal&&!rows){let m=CACHE.get(S);if(!m)CACHE.set(S,m=new Map());const tb=S.tab&&S.tab[src.id],key=S.t+'|'+src.id+'|'+JSON.stringify(n.p)+'|'+(tb?tb.sig:'');const c=m.get(n.id);if(c&&c.key===key)rows=c.rows;else shared={m,key};}
 if(!rows){const needWord=n.stage&&!by.length&&!aggs.length&&inCols.includes('word')||by.includes('word')||where==='in:word'||aggs.some(a=>a.col==='word');const only={word:needWord};if(mineW)only.ids=new Set([p.i]);if(where==='in:id')only.ids=list;
  const quick=!where&&src.type==='table'&&by.length===1&&by[0]==='word'&&aggs.every(a=>a.f==='count')&&!!(S.tab&&S.tab[src.id]&&S.tab[src.id].cols.includes('word'));
  let raw=quick?[]:rowsOf(S,G,src,R,ctx,p,only);
  if(mineW){raw=raw.filter(r=>r.id===p.i);if(where==='me:now'){const now=(S.t%300)/75|0;raw=raw.filter(r=>r.tod===now);}}else if(list){const k=where.slice(3);raw=raw.filter(r=>list.has(r[k]));}
  if(!quick)o.picked=raw.length;
  rows=quick?countWords(S,S.tab[src.id]).map(r=>aggs.length?r:{word:r.word}):by.length||aggs.length?aggregate(raw,by,aggs):raw.map(r=>({...r}));
  const second=source(G,n.id,'add');let lookup=null,jk=null;if(second){const sc=outCols(G,second);jk=by.filter(k=>sc.includes(k));lookup=new Map();for(const r of rowsOf(S,G,second,R,ctx,p,{word:true}))lookup.set(jk.map(k=>r[k]).join('|'),r);}
  const get=(r,k)=>{if(k.startsWith('2.')){const x=lookup&&lookup.get(jk.map(z=>r[z]).join('|'));return x?x[k.slice(2)]:undefined;}return r[k];};
  if(n.p.a&&n.p.b)for(const r of rows){const a=get(r,n.p.a),b=get(r,n.p.b);if(typeof a==='number'&&typeof b==='number'&&b)r.calc=a/b;}
  if(+n.p.min>0){const c=aggs.some(a=>a.f==='count')?'count':null;if(c)rows=rows.filter(r=>r.count>=+n.p.min);}
  if(n.p.sort)rows=rows.filter(r=>r[n.p.sort]!==undefined).sort((a,b)=>num(b[n.p.sort])-num(a[n.p.sort])||(b.post||0)-(a.post||0)||(a.id||0)-(b.id||0));
  if(!personal)ctx[ck]=rows;}
 if(shared&&rows&&rows.length)shared.m.set(n.id,{key:shared.key,rows});
 // про других людей сводка не предлагает самого человека и то, что он уже видел
 const key=by.length?by[0]:n.p.out,others=OWNFREE(where)&&!!where;
 if(others){if(by[0]==='id')rows=rows.filter(r=>r.id!==p.i);if(by[0]==='post'){const seen=new Set(p.seen||[]),live=ctx.live||(ctx.live=new Set(ctx.all.map(x=>x.id)));rows=rows.filter(r=>!seen.has(r.post)&&live.has(r.post));}}
 const top=+n.p.top||999,full=rows.length;if(top<999)rows=rows.slice(0,top);o.tab={id:n.id,type:'tab',rows,total:full};
 const out=n.p.out;if(!out)return;const cols=outCols(G,n);
 if(out==='words'){if(!cols.includes('word'))return;const rank=n.p.sort||(cols.includes('calc')?'calc':'count'),W=rows.slice(0,25).map(r=>[r.word,r[rank]===undefined?1:r[rank]]);o.v={type:'post',values:postsByWords(ctx,W,60,new Set(p.seen||[])),words:W.slice(0,12).map(a=>a[0])};return;}
 if(!cols.includes(out))return;let values=rows.map(r=>r[out]).filter(v=>v!==undefined);if(n.stage&&['post','id','word','topic','city'].includes(out))values=[...new Set(values)];
 if(out==='post')o.v={type:'post',values};else if(out==='id')o.v={type:'man',values};else if(out==='word')o.v={type:'word',values};else if(out==='topic'||out==='city')o.v={type:out,values};else if(out==='name')o.v={type:'note',values:[],text:values.slice(0,5).join(', ')};
 else o.v={type:'num',values:values.length?[Math.round(values[0]*100)/100>=10?Math.round(values[0]):Math.round(values[0]*100)/100]:[]};}
// насколько слово характерно: доля у этих людей против доли у всех
const sumBase=b=>{let s=0;for(const k in b)s+=b[k];return s||1;};
function weights(mine,base,thr){const total=Object.values(mine).reduce((a,b)=>a+b,0)||1,bt=base?sumBase(base):0,r=[];for(const k in mine){const c=mine[k];if(c<2)continue;let w=c/total;if(base){w=(c/total)/((((base[k]||0)+3))/bt);w=Math.max(0,w-(thr||1.4))*Math.sqrt(c);}if(w>0)r.push([k,w]);}return r.sort((a,b)=>b[1]-a[1]);}
const seenOf=p=>new Set(p&&p.seen||[]);
// ищем только среди свежих: старые всё равно не пройдут дальше по блокам
function postsByWords(ctx,list,top,seen){const W=new Map(list),sc=[];for(const x of ctx.all.slice(0,170)){if(seen&&seen.has(x.id))continue;let s=0,hit=0;const ws=wordsOf(x);for(const k of ws){const w=W.get(k);if(w){s+=w;hit++;}}if(hit>=2)sc.push([s/Math.sqrt(ws.length+8),x.id]);}return sc.sort((a,b)=>b[0]-a[0]).slice(0,top).map(a=>a[1]);}

// слова людей и слова у всех из любой подходящей таблицы
function wordMaps(S,G,id,R,ctx,byPerson){const key='wm'+id+(byPerson?'p':'b');if(ctx[key])return ctx[key];
 // слова всех людей считаются не чаще раза в секунду игры
 let m0=CACHE.get(S);if(!m0)CACHE.set(S,m0=new Map());const stamp=S.t+'|'+(S.tab&&S.tab[id]?S.tab[id].sig:JSON.stringify((G.nodes.find(n=>n.id===id)||{}).p)),hit=m0.get(key);if(hit&&hit.stamp===stamp)return ctx[key]=hit.m;const n=G.nodes.find(n=>n.id===id);if(!n)return null;const cols=outCols(G,n);if(!cols.includes('word')||byPerson&&!cols.includes('id'))return null;
 const m={};if(n.type==='table'){const t=S.tab&&S.tab[id];if(t){const wi=t.cols.indexOf('word'),ii=t.cols.indexOf('id');for(const k in t.m)for(const r of t.m[k]){if(r[wi]===null)continue;const who=byPerson?r[ii]:null;if(byPerson&&who===null)continue;const into=byPerson?(m[who]||(m[who]={})):m;for(const w of split(S.pw[r[wi]]||''))if(w)into[w]=(into[w]||0)+1;}}}
 else for(const r of(R&&R[id]&&R[id].out.tab&&R[id].out.tab.rows)||[]){const c=r.count||1,into=byPerson?(m[r.id]||(m[r.id]={})):m;into[r.word]=(into[r.word]||0)+c;}
 if(Object.keys(m).length)m0.set(key,{stamp,m});return ctx[key]=m;}
// тема: от слова-зацепки находим людей, у кого оно характерно, и собираем слова, характерные для всей этой группы
function themeData(S,G,n,I,ctx,R){const key='th'+n.id;if(ctx[key])return ctx[key];const tm=I.tab&&wordMaps(S,G,I.tab.id,R,ctx,true);const d={words:[],aud:[],posts:[],ready:!!tm,m:tm};
 if(d.ready&&n.p.seed){const who=[];for(const k in tm){const c=tm[k][n.p.seed]||0;if(c<2)continue;let tot=0;for(const w in tm[k])tot+=tm[k][w];who.push([c/tot,+k]);}who.sort((a,b)=>b[0]-a[0]);d.aud=who.slice(0,10).map(a=>a[1]);
  const sum={},ppl={};for(const k of d.aud)for(const w in tm[k]){sum[w]=(sum[w]||0)+tm[k][w];ppl[w]=(ppl[w]||0)+1;}for(const w in sum)if(ppl[w]<Math.min(3,d.aud.length))delete sum[w];
  const cut=new Set(String(n.p.cut||'').split(',').filter(Boolean));// слово характерно, если у этой группы оно чаще, чем в лайках всех людей
  const everyone={};for(const k in tm)for(const z in tm[k])everyone[z]=(everyone[z]||0)+tm[k][z];const w=weights(sum,everyone,1.25).filter(a=>!cut.has(a[0]));if(!cut.has(n.p.seed)&&!w.slice(0,14).some(a=>a[0]===n.p.seed))w.unshift([n.p.seed,w[0]?w[0][1]:1]);d.words=w.slice(0,14);d.posts=postsByWords(ctx,d.words,60);}
 return ctx[key]=d;}
// слова, с которых можно начать тему: часто в лайках и редко у всех
function seeds(S,G,n,R){const ctx={},w=G.wires.find(w=>w[2]===n.id&&w[3]==='tab'),t=w&&wordMaps(S,G,w[0],R,ctx,true);if(!t)return[];const b={};for(const x of S.posts)for(const z of wordsOf(x))b[z]=(b[z]||0)+1;const sum={},ppl={};for(const k in t)for(const w in t[k])if(t[k][w]>=2){sum[w]=(sum[w]||0)+t[k][w];ppl[w]=(ppl[w]||0)+1;}for(const w in sum)if(ppl[w]<3||ppl[w]>30)delete sum[w];return weights(sum,b).filter(a=>!STOP.has(a[0])).slice(0,60).map(a=>a[0]);}
// служебные слова не предлагаются как зацепки; внутри темы мусор игрок выкидывает сам
const STOP=new Set('что это как все так уже она они его там тут где когда чтобы потом еще или для при без над под кто чем всех всем этом этот эта эти был была было были есть нет даже тоже только после перед почти снова долго опять сразу очень можно надо если оказа котор такой такая свой своя своей мне меня тебя нас вас них нее него который весь вся одно один одна две два три раз'.split(' ').map(w=>w.slice(0,5)));

// один блок прибора внутри общей схемы
function run(S,G,n,I,o,ctx,p,R){
 if(n.type==='table'){if(colsOf(G,n.id).length){tableData(S,G,n.id);o.tab={id:n.id,type:'tab'};}}
 else if(n.type==='sum')summary(S,G,n,I,o,ctx,p,R);
 else if(STAGES.includes(n.type)){const F=ctx.flat&&ctx.flat.of===G?ctx.flat.g:(ctx.flat={of:G,g:flat(G)}).g;const J={...I};for(const w of F.wires)if(w[2]===n.id&&w[3]!=='tab'){const r=R[w[0]];if(r&&r.out[w[1]])J[w[3]]=r.out[w[1]];}const v=F.nodes.find(m=>m.id===n.id);if(n.type==='give')summary(S,F,v,J,o,ctx,p,R);else if(J.tab)lazyTab(o,n.id,x=>summary(S,F,v,J,x,ctx,p,R));}
 else if(n.type==='theme'){const d=themeData(S,G,n,I,ctx,R);if(d.ready&&n.p.seed){const t=d.m[p.i]||{};const fits=d.aud.includes(p.i)||d.words.filter(a=>(t[a[0]]||0)>=2).length>=3;const sn=new Set(p.seen||[]);o.v={type:'post',values:fits?d.posts.filter(i=>!sn.has(i)):[],theme:true,fits};}}}
const API={STAGES,RANK,flat,chainOf,insert,EV,CMD,COL,SW,FN,WHERE,KEYS,TYPES,BLOCKS,NAMES,wordsOf,form,fullSec,eventsOf,colsFor,colsOf,outCols,addCols,insFor,label,aggKey,source,writers,tableData,rawRows,record,run,themeData,seeds};
if(typeof module!=='undefined')module.exports=API;else root.Tools=API;})(typeof window!=='undefined'?window:globalThis);
