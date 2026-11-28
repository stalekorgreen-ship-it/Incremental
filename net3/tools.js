// Приборы: игрок сам измеряет и хранит. Готовы только события телефона.
// Секундомер и «Событие» дают записи, «Таблица» их хранит, «Взять из таблицы» достаёт, «Тема» собирает слова аудитории.
(function(root){
const EV={in:'человек зашёл',show:'пост появился',hide:'пост ушёл',like:'поставил лайк',out:'человек вышел'};
const ROW={person:'человек',pair:'человек и пост',pword:'человек и слово',word:'слово (у всех вместе)'};
const FOLD={sum:'сумма',avg:'среднее',count:'сколько записей',max:'самое большое',last:'последнее'};
const TYPES=['timer','event','table','take','theme','show'];
const BLOCKS={
 timer:{title:'Секундомер',ins:[],outs:[['rec','замеры','rec']],p:{on:'',off:''}},
 event:{title:'Событие телефона',ins:[],outs:[['rec','отметки','rec']],p:{ev:''}},
 table:{title:'Таблица',ins:[['rec','что записывать','rec']],outs:[['tab','таблица','tab']],p:{row:'',how:'add'}},
 take:{title:'Взять из таблицы',ins:[],outs:[['v','что взял','sig']],p:{fold:'',q:'mine',ord:'v',top:5}},
 theme:{title:'Тема по словам',ins:[['tab','слова людей','tab'],['base','слова у всех','tab']],outs:[['v','посты темы','sig']],p:{name:'',seed:'',cut:''}},
 show:{title:'В профиль человека',ins:[['v','что показать','sig']],outs:[],p:{}}};

// ——— слова поста: первые пять букв, чтобы «кот» и «кота» были рядом по возможности
const forms={};
function wordsOf(x){if(x.ws)return x.ws;const seen={},r=[];for(const w of String(x.text).toLowerCase().replace(/ё/g,'е').match(/[а-я]+/g)||[]){if(w.length<3)continue;const k=w.slice(0,5);if(!seen[k]){seen[k]=1;r.push(k);if(!forms[k]||w.length<forms[k].length)forms[k]=w;}}return x.ws=r;}
const form=(S,k)=>(S.forms&&S.forms[k])||forms[k]||k;
const fullSec=x=>30+x.dur*.3;           // сколько секунд занимает пост, если прочитать целиком
const rowSec=r=>fullSec(r.x)*r.w+3;

// ——— события одного захода по порядку
function eventsOf(v){let t=0;const E=[{e:'in',t:0}];for(const r of v.rows){E.push({e:'show',t,x:r.x});const d=rowSec(r);if(r.w>(API.LIKE||.62))E.push({e:'like',t:t+d*.8,x:r.x});t+=d;E.push({e:'hide',t,x:r.x});}E.push({e:'out',t:v.sec});return E;}
// секундомер запускается своим событием и останавливается своим; что получится при странной паре, то и получится
function timerRecs(n,E){if(!n.p.on||!n.p.off)return[];const out=[];let t0=null,x=null;for(const ev of E){if(t0!==null&&ev.e===n.p.off){out.push({v:Math.round(ev.t-t0),x:x||(ev.e==='hide'?ev.x:null)});t0=null;x=null;}if(ev.e===n.p.on&&t0===null){t0=ev.t;x=ev.x||null;}}return out;}
const eventRecs=(n,E)=>E.filter(e=>e.e===n.p.ev).map(e=>({v:1,x:e.x||null}));

function tabOf(S,n){S.tab=S.tab||{};const sig=n.p.row+'/'+n.p.how;let t=S.tab[n.id];if(!t||t.sig!==sig)t=S.tab[n.id]={sig,row:n.p.row,m:{},n:0,rec:null};return t;}
const put=(old,v,how,cap)=>how==='new'?[...(old||[]),v].slice(-cap):how==='add'?(old||0)+v:v;
function write(S,t,how,person,rec,secs){if(t.rec===null)t.rec=secs?'sec':'one';const x=rec.x;
 if(t.row==='person'){t.m[person]=put(t.m[person],rec.v,how,12);t.n++;return;}
 if(!x)return;
 if(t.row==='pair'){const m=t.m[person]||(t.m[person]={});const o=m[x.id];const val=put(o&&o[0],rec.v,how,6);delete m[x.id];m[x.id]=[val,Math.round(fullSec(x))];const k=Object.keys(m);if(k.length>140)delete m[k[0]];t.n++;return;}
 S.forms=S.forms||{};for(const w of wordsOf(x)){if(!S.forms[w])S.forms[w]=forms[w];
  if(t.row==='word'){t.m[w]=(t.m[w]||0)+1;}else{const m=t.m[person]||(t.m[person]={});m[w]=(m[w]||0)+1;const k=Object.keys(m);if(k.length>700)for(const z of k)if(m[z]<2)delete m[z];}}
 t.n++;}
// заход прошёл: раздаём события секундомерам, а их замеры таблицам
function record(S,G,p,v){p.vlog=[...(p.vlog||[]),Math.round(v.sec)].slice(-12);const src=G.nodes.filter(n=>n.type==='timer'||n.type==='event');if(!src.length)return;const E=eventsOf(v);
 for(const a of src){const recs=a.type==='timer'?timerRecs(a,E):eventRecs(a,E);if(!recs.length)continue;for(const w of G.wires)if(w[0]===a.id){const n=G.nodes.find(m=>m.id===w[2]);if(!n||n.type!=='table'||!n.p.row)continue;let t=tabOf(S,n);const from=a.type+':'+JSON.stringify(a.p);if(t.from&&t.from!==from){delete S.tab[n.id];t=tabOf(S,n);}t.from=from;for(const r of recs)write(S,t,n.p.how,p.i,r,a.type==='timer');}}}

const numOf=v=>Array.isArray(v)?v.reduce((a,b)=>a+b,0):v;
function foldOf(list,f){if(!list.length)return null;return f==='sum'?list.reduce((a,b)=>a+b,0):f==='avg'?list.reduce((a,b)=>a+b,0)/list.length:f==='count'?list.length:f==='max'?Math.max(...list):list[list.length-1];}
const liveMap=ctx=>ctx.live||(ctx.live=new Map(ctx.all.map(x=>[x.id,x])));
const sumBase=(b)=>{let s=0;for(const k in b)s+=b[k];return s||1;};
// насколько слово характерно: доля у этих людей против доли у всех
function weights(mine,base){const total=Object.values(mine).reduce((a,b)=>a+b,0)||1,bt=base?sumBase(base):0,r=[];for(const k in mine){const c=mine[k];if(c<2)continue;let w=c/total;if(base){w=(c/total)/((((base[k]||0)+3))/bt);w=Math.max(0,w-1.4)*Math.sqrt(c);}if(w>0)r.push([k,w]);}return r.sort((a,b)=>b[1]-a[1]);}
const seenOf=p=>new Set(p&&p.seen||[]);
function postsByWords(ctx,list,top,seen){const W=new Map(list),sc=[];for(const x of ctx.all){if(seen&&seen.has(x.id))continue;let s=0,hit=0;const ws=wordsOf(x);for(const k of ws){const w=W.get(k);if(w){s+=w;hit++;}}if(hit>=2)sc.push([s/Math.sqrt(ws.length+8),x.id]);}return sc.sort((a,b)=>b[0]-a[0]).slice(0,top).map(a=>a[1]);}

// что берёт блок: смотрит, какая таблица подключена
function take(S,G,n,I,ctx,p){const t=I.tab&&S.tab&&S.tab[I.tab.id];if(!t)return null;
 if(t.row==='person'){if(!n.p.fold)return null;const v=t.m[p.i];const list=v===undefined?[]:Array.isArray(v)?v:[v];const r=foldOf(list,n.p.fold);return{type:'num',values:r===null?[]:[Math.round(r)]};}
 if(t.row==='word')return{type:'note',values:[],text:'Эта таблица годится как «делить на» во втором входе'};
 if(t.row==='pword'){const mine=t.m[p.i]||{};const base=I.base&&S.tab[I.base.id];const w=weights(mine,base&&base.row==='word'?base.m:null).slice(0,25);return{type:'post',values:postsByWords(ctx,w,+n.p.top||20,seenOf(p)),words:w.slice(0,12).map(a=>a[0]),total:w.length};}
 const live=liveMap(ctx),q=n.p.q;
 if(q==='mine'){let r=Object.entries(t.m[p.i]||{}).map(([id,[v,len]])=>({id:+id,s:numOf(v)/(n.p.ord==='r'?len:1)}));r.sort((a,b)=>b.s-a.s||b.id-a.id);return{type:'post',values:r.slice(0,+n.p.top||999).map(a=>a.id),rows:r.slice(0,6)};}
 const inp=I.of;if(!inp)return null;
 if(q==='who'){if(inp.type!=='post')return{type:'note',values:[],text:'на вход «о ком/о чём» нужны посты'};const set=new Set(inp.values),r=[];for(const k in t.m){if(+k===p.i)continue;let c=0;for(const id in t.m[k])if(set.has(+id))c++;if(c)r.push([c,+k]);}r.sort((a,b)=>b[0]-a[0]||a[1]-b[1]);return{type:'man',values:r.slice(0,+n.p.top||999).map(a=>a[1]),score:r.map(a=>a[0])};}
 if(inp.type!=='man')return{type:'note',values:[],text:'на вход «о ком/о чём» нужны люди'};const cnt=new Map(),own=t.m[p.i]||{},seen=seenOf(p);for(const k of inp.values)for(const id in t.m[k]||{})if(!own[id]&&!seen.has(+id)&&live.has(+id))cnt.set(+id,(cnt.get(+id)||0)+1);
 return{type:'post',values:[...cnt].sort((a,b)=>b[1]-a[1]||b[0]-a[0]).slice(0,+n.p.top||999).map(a=>a[0])};}

// тема: от слова-зацепки находим людей, у кого оно характерно, и собираем слова, характерные для всей этой группы
function themeData(S,n,I,ctx){const key='th'+n.id;if(ctx[key])return ctx[key];const t=I.tab&&S.tab&&S.tab[I.tab.id],b=I.base&&S.tab&&S.tab[I.base.id];const d={words:[],aud:[],posts:[],ready:!!(t&&t.row==='pword'&&b&&b.row==='word')};
 if(d.ready&&n.p.seed){const who=[];for(const k in t.m){const c=t.m[k][n.p.seed]||0;if(c<2)continue;let tot=0;for(const w in t.m[k])tot+=t.m[k][w];who.push([c/tot,+k]);}who.sort((a,b)=>b[0]-a[0]);d.aud=who.slice(0,10).map(a=>a[1]);
  const sum={},ppl={};for(const k of d.aud)for(const w in t.m[k]){sum[w]=(sum[w]||0)+t.m[k][w];ppl[w]=(ppl[w]||0)+1;}for(const w in sum)if(ppl[w]<Math.min(3,d.aud.length))delete sum[w];
  const cut=new Set(String(n.p.cut||'').split(',').filter(Boolean));const w=weights(sum,b.m).filter(a=>!cut.has(a[0]));if(!cut.has(n.p.seed)&&!w.slice(0,14).some(a=>a[0]===n.p.seed))w.unshift([n.p.seed,w[0]?w[0][1]:1]);d.words=w.slice(0,14);d.posts=postsByWords(ctx,d.words,60);}
 return ctx[key]=d;}
// слова, с которых можно начать тему: часто в лайках и редко у всех
function seeds(S,G,n){const ref=port=>{const w=G.wires.find(w=>w[2]===n.id&&w[3]===port);return w&&S.tab&&S.tab[w[0]];};const t=ref('tab'),b=ref('base');if(!t||t.row!=='pword'||!b||b.row!=='word')return[];const sum={},ppl={};for(const k in t.m)for(const w in t.m[k])if(t.m[k][w]>=2){sum[w]=(sum[w]||0)+t.m[k][w];ppl[w]=(ppl[w]||0)+1;}for(const w in sum)if(ppl[w]<3||ppl[w]>30)delete sum[w];return weights(sum,b.m).filter(a=>!STOP.has(a[0])).slice(0,60).map(a=>a[0]);}
// служебные слова не предлагаются как зацепки; внутри темы мусор игрок выкидывает сам
const STOP=new Set('что это как все так уже она они его там тут где когда чтобы потом еще или для при без над под кто чем всех всем этом этот эта эти был была было были есть нет даже тоже только после перед почти снова долго опять сразу очень можно надо если оказа котор такой такая свой своя своей мне меня тебя нас вас них нее него который весь вся одно один одна две два три раз'.split(' ').map(w=>w.slice(0,5)));

// один блок прибора внутри общей схемы
function run(S,G,n,I,o,ctx,p){
 if(n.type==='table'){if(n.p.row){tabOf(S,n);o.tab={id:n.id,type:'tab'};}}
 else if(n.type==='take'){const r=take(S,G,n,I,ctx,p);if(r)o.v=r;}
 else if(n.type==='theme'){const d=themeData(S,n,I,ctx);if(d.ready&&n.p.seed){const t=S.tab[I.tab.id].m[p.i]||{};const fits=d.aud.includes(p.i)||d.words.filter(a=>(t[a[0]]||0)>=2).length>=3;const sn=seenOf(p);o.v={type:'post',values:fits?d.posts.filter(i=>!sn.has(i)):[],theme:true,fits};}}}
const API={EV,ROW,FOLD,TYPES,BLOCKS,wordsOf,form,fullSec,eventsOf,timerRecs,record,take,run,themeData,seeds,tabOf};
if(typeof module!=='undefined')module.exports=API;else root.Tools=API;})(typeof window!=='undefined'?window:globalThis);
