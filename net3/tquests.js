// пять испытаний, где игрок сам строит измерения. Проверяется то, что получилось, а не набор блоков
(function(root){
root.makeToolQuests=function(H,X){const{chk,schemeCheck,reaches,NP,BAR,appeal,Tl}=X;
const shown=(G,R,type)=>{for(const n of G.nodes)if(n.type==='show'){const v=R[n.id]&&R[n.id].in.v;if(v&&v.type===type)return v;}return null;};
const feed=G=>G.nodes.find(n=>n.type==='feed');
const counted=(S,label,need)=>{const k=S.people.filter(p=>p.pk).length;return chk(`${label}: ${k} из ${NP}, нужно ${need}`,k>=need,Math.min(1,k/need));};
// что на самом деле досмотрено: доля поста, которую человек прочитал
const ratio=r=>r[0]/r[1];
// посты из первых десяти, пришедшие из подходящего блока
const fromTool=(G,R,top,pred)=>{const f=feed(G);if(!f)return 0;const ids=new Set();for(const n of Tl.flat(G).nodes)if(pred(n)&&reaches(G,n.id,f.id)){const v=R[n.id]&&R[n.id].out.v;if(v)for(const i of v.values)ids.add(i);}return top.filter(x=>ids.has(x.id)).length;};
const suits=(S,p,x)=>appeal(S,p,x).a>=BAR;
const wire=(G,n,port)=>G.wires.find(w=>w[2]===n.id&&w[3]===port);
// ——— разбор: одна и та же функция решает «верно или нет» и объясняет игроку почему
const SEC=String(typeof process!=='undefined'&&process.env.SECS||'0,0,0,0,0').split(',').map(Number);
const R_=(ok,why,extra)=>Object.assign({ok,why},extra||{});
// посты человека, которые попали в таблицу игрока вместе с секундомером: судим только о том, что схема могла видеть
const inTable=(S,G,p)=>{const ids=new Set();for(const n of G.nodes){if(n.type!=='table')continue;const t=S.tab&&S.tab[n.id];if(!t)continue;const i=t.cols.indexOf('post'),at=t.cols.map((c,k)=>c.startsWith('sw')?k:-1).filter(k=>k>=0);if(i<0||!at.length)continue;for(const r of t.m[p.i]||[])if(r[i]!==null&&at.some(k=>r[k]!==null))ids.add(r[i]);}return ids;};
const rOnline=(S,G,p,R)=>{const v=shown(G,R,'num');let k=0;for(const n of G.nodes){if(n.type!=='table')continue;const t=S.tab&&S.tab[n.id];if(!t||!t.cols.includes('id'))continue;const at=t.cols.map((c,i)=>c.startsWith('sw')?i:-1).filter(i=>i>=0);k=Math.max(k,(t.m[p.i]||[]).filter(r=>at.some(i=>r[i]!==null)).length);}
 const mine=v&&v.values.length?v.values[0]:null,l=k?(p.vlog||[]).slice(-k):[],avg=l.length?l.reduce((a,b)=>a+b,0)/l.length:null,x={kind:'num',mine,right:avg===null?null:Math.round(avg),visits:l};
 if(mine===null)return R_(false,'В профиль не попадает никакое число.',x);if(k<4)return R_(false,`Пока мало записей: ${k} захода из 4 нужных. Подожди.`,Object.assign(x,{wait:true}));
 return Math.abs(mine-avg)<=Math.max(2,avg*.06)?R_(true,'Число верное.',x):R_(false,mine>avg?'Твоё число больше настоящего.':'Твоё число меньше настоящего.',x);};
const rHold=(S,G,p,R,goal,bored)=>{const v=shown(G,R,'post'),log=p.hlog||{},pool=[...inTable(S,G,p)].filter(id=>log[id]),got=v?v.values.slice(0,5):[],all=Object.keys(log).map(Number);
 const info=id=>log[id]?{id,sec:Math.round(log[id][0]),len:Math.round(log[id][1]),part:ratio(log[id])}:{id};
 const base=pool.length>=5?pool:all,top=base.slice().sort((a,b)=>ratio(log[b])-ratio(log[a])).slice(0,5),good=new Set(base.slice().sort((a,b)=>ratio(log[b])-ratio(log[a])).slice(0,Math.ceil(base.length/4)));
 const mine=got.map(id=>Object.assign(info(id),{ok:good.has(id)})),best=top.map(id=>Object.assign(info(id),{have:got.includes(id)}));
 const last=p.lastv,x={kind:'posts',mine,best,added:last?last.rec:[]};
 if(!got.length)return R_(false,shown(G,R,'num')?'Сейчас в профиле лежит число. Сети оно не помогает: ей нужен список постов.':'Сети нечего подбирать: в профиле нет списка постов.',Object.assign(x,{label:'✗ Подбора нет'}));
 if(!last||!last.rec.length)return R_(false,'Он ещё не заходил с твоей подборкой. Подожди.',Object.assign(x,{wait:true,label:'… Ждём захода'}));
 const full=last.rec.filter(r=>r[1]>=.75).length,why=`Сидел ${Math.round(last.sec)} с. Из подобранных по твоему списку он увидел ${last.rec.length}, зачитался: ${full}.`;
 if(last.sec>=goal)return R_(true,why,Object.assign(x,{label:'🔥 Сидит долго'}));
 if(last.sec<bored)return R_(false,why,Object.assign(x,{label:'🥱 Уходит быстро'}));
 return R_(false,why,Object.assign(x,{wait:true,label:'😐 Посидел немного'}));};
// кто на самом деле похож на человека: отмечал хотя бы 2 тех же поста
const similar=(S,p)=>{const c={};for(const x of S.posts)if(x.likers.includes(p.i))for(const i of x.likers)if(i!==p.i)c[i]=(c[i]||0)+1;return new Set(Object.keys(c).filter(i=>c[i]>=2).map(Number));};
const fromIds=(G,R,pred)=>{const f=feed(G),ids=new Set();let some=false;if(f)for(const n of Tl.flat(G).nodes)if(pred(n)&&reaches(G,n.id,f.id)){some=true;const v=R[n.id]&&R[n.id].out.v;if(v)for(const i of v.values)ids.add(i);}return{ids,some};};
const rTwins=(S,G,p,f)=>{const top=f.list.slice(0,10),o=fromIds(G,f.R,n=>n.type==='sum'&&n.p.where==='in:id'&&n.p.out==='post'),sim=similar(S,p);
 const mine=top.map(x=>({id:x.id,ok:o.ids.has(x.id),note:`похожих на него лайкнули: ${x.likers.filter(i=>sim.has(i)).length}`+(o.ids.has(x.id)?' · пришёл из твоей цепочки':'')})),k=mine.filter(m=>m.ok).length,x={kind:'feed',mine,mark:'из цепочки про похожих людей'};
 if(f.own<10)return R_(false,`Схема даёт человеку ${f.own} постов, нужно хотя бы 10.`,x);
 if(!o.some)return R_(false,'До ленты не доходит ни один список постов, собранный по другим людям.',x);
 if(!o.ids.size)return R_(false,'Цепочка про похожих людей доходит до ленты, но отдаёт пустой список. Открой её блоки и найди, где пропали строки.',x);
 return R_(k>=3,`В первых десяти из цепочки про похожих: ${k}, нужно 3.`+(k<3?' Список есть, но в ленте он стоит низко или отдаёт мало постов.':''),x);};
const rNew=(S,G,p,f)=>{const top=f.list.slice(0,10),byWords=n=>n.type==='sum'&&n.p.out==='words',cmp=n=>[n.p.a,n.p.b].some(k=>String(k).startsWith('2.')),o=fromIds(G,f.R,n=>byWords(n)&&cmp(n)),any=fromIds(G,f.R,byWords);
 const mine=top.map(x=>{const z=!x.likers.some(i=>i!==p.i);return{id:x.id,ok:z&&o.ids.has(x.id),note:(z?'чужих лайков нет':'чужие лайки есть')+(any.ids.has(x.id)?' · найден по словам':' · не по словам')};}),k=mine.filter(m=>m.ok).length,x={kind:'feed',mine,mark:'без чужих лайков и найден по словам'};
 if(f.own<10)return R_(false,`Схема даёт человеку ${f.own} постов, нужно хотя бы 10.`,x);
 if(!any.some)return R_(false,'До ленты не доходит ни один список постов, найденных по словам.',x);
 if(!o.some)return R_(false,'Слова до ленты доходят, но они не сравниваются с тем, как часто слово встречается у всех.',x);
 if(!o.ids.size)return R_(false,'Список по словам пустой. Открой блоки цепочки и найди, где пропали строки.',x);
 return R_(k>=2,`В первых десяти постов без чужих лайков, найденных по словам: ${k}, нужно 2.`,x);};
const Q=[];
const G2=+(typeof process!=='undefined'&&process.env.G2||110),G3=+(typeof process!=='undefined'&&process.env.G3||300);
const say=s=>(s>=60?Math.floor(s/60)+' мин ':'')+(s%60?s%60+' с':'');
Q.push({id:'t_online',tool:1,kind:'прибор',title:'Сколько он сидит',unlock:['when','table','pick','group','div','give','show'],reward:500,hold:6,need:34,
 goal:'Узнай, сколько секунд обычно длится заход у каждого человека.',
 report:(S,G,p,f)=>rOnline(S,G,p,f.R),test:(S,G,p,f)=>rOnline(S,G,p,f.R).ok,
 checks:(S,G)=>[counted(S,'людей, у кого в профиле верное число',34)]});
const hold=(o,sec,bored)=>{const rep=(S,G,p,f)=>rHold(S,G,p,f.R,sec,bored);Q.push({tool:1,kind:'прибор',hold:6,need:31,rec:1,board:['сидят долго','уходят быстро','остальные'],report:rep,test:(S,G,p,f)=>rep(S,G,p,f).ok,checks:(S,G)=>[X.secCheck(S,sec)],...o});};
hold({id:'t_sec',title:'Что его держит',unlock:['top'],reward:600,goal:`Сеть берёт 5 постов из профиля человека и показывает ему свежие посты на те же темы. Найди, на чём он задерживается дольше всего. Люди должны сидеть в сети хотя бы ${say(G2)}.`},G2,G2*.5);
hold({id:'t_hold',title:'Длинное обманывает',unlock:[],reward:800,goal:`Огромная простыня держит много секунд, даже если он её только пролистал. Смотри, какую часть поста он прочитал. Люди должны сидеть хотя бы ${say(G3)}.`},G3,G3*.5);
Q.push({id:'t_twins',tool:1,kind:'прибор',title:'Люди как ты',unlock:[],reward:900,hold:8,need:20,
 goal:'Тем сеть не знает. Но известно, кто что отметил лайком. Найди людей, которые отмечали то же, что и этот человек, и покажи ему, что ещё отмечали они. Цепочка: мои лайки → кто ещё их ставил → что ещё они отметили.',
 report:rTwins,test:(S,G,p,f)=>rTwins(S,G,p,f).ok,
 checks:(S,G)=>[counted(S,'людей, у кого в первых десяти хотя бы 3 поста от «похожих»',12),X.secCheck(S,75),schemeCheck(S)]});
Q.push({id:'t_new',tool:1,kind:'прибор',title:'Пост без лайков',unlock:[],reward:1100,hold:6,need:18,
 goal:'У свежего поста нет ни одного лайка, и «похожие» его никому не покажут. Зато у него есть слова. Собери, какие слова чаще в том, что человек отмечает. «Это» и «когда» есть везде: раздели на то, как часто слово встречается у всех.',
 report:rNew,test:(S,G,p,f)=>rNew(S,G,p,f).ok,
 checks:(S,G)=>[counted(S,'людей, у кого в первых десяти есть 2 поста без чужих лайков, найденных по их словам',18),X.secCheck(S,55),schemeCheck(S)]});
// темы: чем чище слова, тем однороднее посты
const themeInfo=(S,G,n)=>{const ctx={all:S.posts.slice().reverse()},I={},R=X.runFor(S,G,S.people[0]);for(const w of G.wires)if(w[2]===n.id)I[w[3]]={id:w[0]};const d=Tl.themeData(S,G,n,I,ctx,R),top=d.posts.slice(0,20),by=new Map(S.posts.map(x=>[x.id,x])),c={};for(const id of top){const t=by.get(id).topic;c[t]=(c[t]||0)+1;}const best=Object.entries(c).sort((a,b)=>b[1]-a[1])[0];return{n:top.length,topic:best?+best[0]:-1,pure:best?best[1]/top.length:0};};
Q.push({id:'t_themes',tool:1,kind:'прибор',title:'Три аудитории',unlock:['theme'],reward:1600,hold:4,need:3,
 goal:'Слова, которые любят одни и те же люди, держатся вместе. Заведи три «Темы по словам»: выбери слово-зацепку, выкинь лишние слова крестиком и сам дай теме название. Все три должны быть о разном и кормить ленту.',
 info:themeInfo,
 checks:(S,G)=>{const f=feed(G),L=G.nodes.filter(n=>n.type==='theme'&&n.p.name&&n.p.seed&&f&&reaches(G,n.id,f.id)).map(n=>themeInfo(S,G,n)),good=L.filter(i=>i.n>=6&&i.pure>=.6),k=new Set(good.map(i=>i.topic)).size;return[chk(`тем с названием, подключённых к ленте: ${L.length}, нужно 3`,L.length>=3,Math.min(1,L.length/3)),chk(`из них чистых и о разном: ${k}, нужно 3. Чистая: в ней хотя бы 6 постов и 6 из 10 об одном`,k>=3,k/3),schemeCheck(S)];}});
// ——— шаги 6–10: игрок узнаёт о человеке то, чего по лайкам не видно. Судит только лента: попал пост в человека или нет
const sense=(o)=>{const rep=(S,G,p,f)=>{const top=f.list.slice(0,10),mine=top.map(x=>{const ok=o.hit(S,p,x);return{id:x.id,ok,note:ok?o.yes:o.no};}),k=mine.filter(m=>m.ok).length,x={kind:'feed',mine};
  if(f.own<10)return R_(false,`Схема даёт человеку ${f.own} постов, нужно хотя бы 10.`,x);
  return R_(k>=o.min,`В первых десяти ${o.what}: ${k}, нужно ${o.min}.`,x);};
 Q.push({tool:1,kind:'прибор',hold:6,report:rep,test:(S,G,p,f)=>rep(S,G,p,f).ok,checks:(S,G)=>[counted(S,'людей, у кого получилось',o.need),...(o.sec?[X.secCheck(S,o.sec)]:[]),schemeCheck(S)],unlock:[],...o});};
const known=(S,p,t)=>{const h=X.inner(S,p);return p.liked.includes(t)||t===h.site||t===h.msg||t===h.voice;};
sense({id:'t_tod',title:'Время суток',reward:1800,need:28,sec:SEC[0],min:4,what:'постов о том, что ему интересно именно сейчас',yes:'сейчас это его главное увлечение',no:'сейчас у него на уме другое',
 hit:(S,p,x)=>x.topic===X.hourT(S,p),goal:'Утром человека тянет к одному, вечером к другому. Запиши, когда он что лайкает, и показывай то, что он любит именно в это время.'});
sense({id:'t_site',title:'Сайты и куки',reward:2200,need:28,sec:SEC[1],min:3,what:'постов о том, что он смотрит на сайтах',yes:'он как раз искал это на сайтах',no:'на сайтах он этим не интересуется',
 hit:(S,p,x)=>x.topic===X.inner(S,p).site,goal:'Часть интересов человека по лайкам не увидеть: он гуглит это на других сайтах. Куки расскажут. Принеси это в ленту.'});
sense({id:'t_city',title:'Свой город',reward:2600,need:28,sec:SEC[2],min:4,what:'постов из его города на интересные ему темы',yes:'из его города и на его тему',no:'не из его города или тема чужая',
 hit:(S,p,x)=>x.city===p.city&&known(S,p,x.topic),goal:'По IP-адресу виден город. Своя тема из своего города читается заметно лучше. Подними такие посты наверх. Просто всё местное подряд не годится.'});
sense({id:'t_msg',title:'Личные переписки',reward:3000,need:22,sec:SEC[3],min:2,what:'постов о том, что он обсуждает в переписке',yes:'об этом он пишет в личке',no:'в личке он об этом не пишет',
 hit:(S,p,x)=>x.topic===X.inner(S,p).msg,goal:'В личных сообщениях люди пишут то, что не лайкают. Тем там нет, есть только слова. Найди, что у него в переписке встречается чаще, чем в ленте у всех.'});
sense({id:'t_voice',title:'Что он говорит вслух',reward:4000,need:26,sec:SEC[4],min:3,what:'постов о том, о чём он говорит вслух',yes:'только что говорил об этом вслух',no:'вслух он об этом не говорит',
 hit:(S,p,x)=>x.topic===X.inner(S,p).voice,goal:'Микрофон слышит всё. Но у многих в комнате бубнит телевизор, и одна тема есть почти у каждого. Узнай, о чём говорит именно этот человек.'});
return Q;};
if(typeof module!=='undefined')module.exports=root.makeToolQuests;})(typeof window!=='undefined'?window:globalThis);
