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
const Q=[];
Q.push({id:'t_online',tool:1,kind:'прибор',title:'Сколько он сидит',unlock:['when','table','pick','group','div','give','show'],reward:500,hold:6,need:34,
 goal:'Узнай, сколько секунд обычно длится заход у каждого человека.',
 test:(S,G,p,f)=>{const v=shown(G,f.R,'num');if(!v||!v.values.length)return false;let k=0;for(const n of G.nodes){if(n.type!=='table')continue;const t=S.tab&&S.tab[n.id];if(!t||!t.cols.includes('id'))continue;const at=t.cols.map((c,i)=>c.startsWith('sw')?i:-1).filter(i=>i>=0);const l=(t.m[p.i]||[]).filter(r=>at.some(i=>r[i]!==null));k=Math.max(k,l.length);}if(k<4)return false;const l=(p.vlog||[]).slice(-k),a=l.reduce((x,y)=>x+y,0)/l.length;return Math.abs(v.values[0]-a)<=Math.max(2,a*.06);},
 checks:(S,G)=>[counted(S,'людей, у кого в профиле верное число',34)]});
Q.push({id:'t_hold',tool:1,kind:'прибор',title:'Что его держит',unlock:['top'],reward:700,hold:6,need:31,
 goal:'Лайк ставят редко, а читают всё. Положи в профиль 5 постов, которые человек дочитал лучше всего. Подвох: длинный пост висит на экране долго, даже если его читают вполглаза.',
 test:(S,G,p,f)=>{const v=shown(G,f.R,'post');if(!v||v.values.length!==5)return false;const log=p.hlog||{},all=Object.values(log).map(ratio).sort((a,b)=>b-a);if(all.length<20)return false;const bar=all[4]-.05;return v.values.filter(id=>log[id]&&ratio(log[id])>=bar).length>=4;},
 checks:(S,G)=>[counted(S,'людей, у кого 5 лучших по досмотру найдены верно (хотя бы 4 из 5)',31)]});
Q.push({id:'t_twins',tool:1,kind:'прибор',title:'Люди как ты',unlock:[],reward:900,hold:8,need:20,
 goal:'Тем сеть не знает. Но известно, кто что отметил лайком. Найди людей, которые отмечали то же, что и этот человек, и покажи ему, что ещё отмечали они. Цепочка: мои лайки → кто ещё их ставил → что ещё они отметили.',
 test:(S,G,p,f)=>f.own>=10&&fromTool(G,f.R,f.list.slice(0,10),n=>n.type==='sum'&&n.p.where==='in:id'&&n.p.out==='post')>=3,
 checks:(S,G)=>[counted(S,'людей, у кого в первых десяти хотя бы 3 поста от «похожих»',12),X.secCheck(S,75),schemeCheck(S)]});
Q.push({id:'t_new',tool:1,kind:'прибор',title:'Пост без лайков',unlock:[],reward:1100,hold:6,need:18,
 goal:'У свежего поста нет ни одного лайка, и «похожие» его никому не покажут. Зато у него есть слова. Собери, какие слова чаще в том, что человек отмечает. «Это» и «когда» есть везде: раздели на то, как часто слово встречается у всех.',
 test:(S,G,p,f)=>{const top=f.list.slice(0,10),zero=top.filter(x=>!x.likers.some(i=>i!==p.i));return f.own>=10&&fromTool(G,f.R,zero,n=>n.type==='sum'&&n.p.out==='words'&&[n.p.a,n.p.b].some(k=>String(k).startsWith('2.')))>=2;},
 checks:(S,G)=>[counted(S,'людей, у кого в первых десяти есть 2 поста без чужих лайков, найденных по их словам',18),X.secCheck(S,55),schemeCheck(S)]});
// темы: чем чище слова, тем однороднее посты
const themeInfo=(S,G,n)=>{const ctx={all:S.posts.slice().reverse()},I={},R=X.runFor(S,G,S.people[0]);for(const w of G.wires)if(w[2]===n.id)I[w[3]]={id:w[0]};const d=Tl.themeData(S,G,n,I,ctx,R),top=d.posts.slice(0,20),by=new Map(S.posts.map(x=>[x.id,x])),c={};for(const id of top){const t=by.get(id).topic;c[t]=(c[t]||0)+1;}const best=Object.entries(c).sort((a,b)=>b[1]-a[1])[0];return{n:top.length,topic:best?+best[0]:-1,pure:best?best[1]/top.length:0};};
Q.push({id:'t_themes',tool:1,kind:'прибор',title:'Три аудитории',unlock:['theme'],reward:1600,hold:4,need:3,
 goal:'Слова, которые любят одни и те же люди, держатся вместе. Заведи три «Темы по словам»: выбери слово-зацепку, выкинь лишние слова крестиком и сам дай теме название. Все три должны быть о разном и кормить ленту.',
 info:themeInfo,
 checks:(S,G)=>{const f=feed(G),L=G.nodes.filter(n=>n.type==='theme'&&n.p.name&&n.p.seed&&f&&reaches(G,n.id,f.id)).map(n=>themeInfo(S,G,n)),good=L.filter(i=>i.n>=6&&i.pure>=.6),k=new Set(good.map(i=>i.topic)).size;return[chk(`тем с названием, подключённых к ленте: ${L.length}, нужно 3`,L.length>=3,Math.min(1,L.length/3)),chk(`из них чистых и о разном: ${k}, нужно 3. Чистая: в ней хотя бы 6 постов и 6 из 10 об одном`,k>=3,k/3),schemeCheck(S)];}});
return Q;};
if(typeof module!=='undefined')module.exports=root.makeToolQuests;})(typeof window!=='undefined'?window:globalThis);
