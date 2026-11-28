// эталоны пяти испытаний с приборами: проходимо ли и не проходит ли пустяк
const M=require('./sim.js');
function scheme(){const G=M.start();const A=(type,p)=>{const id='n'+G.seq++;G.nodes.push({id,type,x:0,y:0,lv:+(process.env.LV||0),p:{...(M.B[type].p||{}),...p}});return id;};
 const W=(a,b,port,op)=>{const o=op||M.B[G.nodes.find(n=>n.id===a).type].outs[0][0];if(!M.connect(G,a,o,b,port))throw Error(`нет связи ${a}→${b}.${port}`);};
 const set=(id,p)=>Object.assign(G.nodes.find(n=>n.id===id).p,p);const drop=id=>{G.nodes=G.nodes.filter(n=>n.id!==id);G.wires=G.wires.filter(w=>w[0]!==id&&w[2]!==id);};return{G,A,W,set,drop};}
function run(S,G,max,label,each){const q=S.quest;let best=0,t=0,tr=[];for(;t<max&&S.quest===q;t++){M.step(S,G);if(t%60===59){const Q=M.QUESTS[q];tr.push(Q.checks(S,G).filter((c,i,a)=>a.length>1||1).map(c=>(c.label.match(/(?:: |сидят |верно[^:]*: )(\d+)/)||[])[1]).join('/'));}}console.log(label,'[пик '+Math.max(0,...tr.map(x=>+x.split('/')[0]||0))+']',S.quest>q?'ПРОЙДЕНО за '+t+' с':'не пройдено',tr.filter((_,i)=>i%2==1).join(' '));return S.quest>q;}
const clone=S=>JSON.parse(JSON.stringify(S));
function build(seed){const S=M.init(seed),B=scheme(),{A,W}=B;const all=A('all'),feed=A('feed');W(all,feed,'posts');for(let i=0;i<30&&S.quest===0;i++)M.step(S,B.G);if(S.quest!==1)throw Error('первый эфир не прошёл');return{S,B,all,feed};}
const quiet=process.argv[2]==='q';
for(const seed of [1,7,42]){console.log('— мир',seed);const{S,B,all,feed}=build(seed),{G,A,W,set,drop}=B;
 // 1. время захода
 const tm=A('timer',{on:'in',off:'out'}),tb=A('table',{row:'person',how:'new'}),tk=A('take',{fold:'last'}),sh=A('show');W(tm,tb,'rec');W(tb,tk,'tab');W(tk,sh,'v');
 for(const f of ['last','sum','count','max']){const C=clone(S);set(tk,{fold:f});run(C,JSON.parse(JSON.stringify(G)),400,' неверно: '+f);}
 set(tk,{fold:'avg'});if(!run(S,G,600,' среднее'))continue;
 // 2. что держит
 const tm2=A('timer',{on:'show',off:'hide'}),tp=A('table',{row:'pair',how:'last'}),tk2=A('take',{q:'mine',ord:'v',top:5});W(tm2,tp,'rec');W(tp,tk2,'tab');W(tk2,sh,'v');
 {const C=clone(S);run(C,JSON.parse(JSON.stringify(G)),600,' неверно: просто секунды');}
 set(tk2,{ord:'r'});if(!run(S,G,600,' доля досмотра'))continue;
 // 3. похожие
 const lk=A('event',{ev:'like'}),tl=A('table',{row:'pair',how:'add'}),mine=A('take',{q:'mine',top:999}),who=A('take',{q:'who',top:6}),th=A('take',{q:'theirs',top:40});W(lk,tl,'rec');W(tl,mine,'tab');W(tl,who,'tab');W(tl,th,'tab');W(mine,who,'of');W(who,th,'of');
 {const C=clone(S);run(C,JSON.parse(JSON.stringify(G)),600,' неверно: все посты подряд');}
 const mt=A('match'),ls=A('lists',{mode:'+'});W(all,mt,'posts');W(th,mt,'sig');W(mt,ls,'a','yes');W(all,ls,'b');W(ls,feed,'posts');
 if(!run(S,G,900,' похожие'))continue;
 // 4. слова
 const pw=A('table',{row:'pword',how:'add'}),base=A('table',{row:'word'}),sw=A('event',{ev:'show'});W(lk,pw,'rec');W(sw,base,'rec');const tw=A('take',{top:60});W(pw,tw,'tab');
 const mt2=A('match'),mix=A('lists',{mode:'+'});W(all,mt2,'posts');W(tw,mt2,'sig');W(mt2,mix,'a','yes');W(ls,mix,'b');W(mix,feed,'posts');
 {const C=clone(S);const H=JSON.parse(JSON.stringify(G));run(C,H,700,' без «делить на»');}
 W(base,tw,'base');if(!run(S,G,900,' слова с делением'))continue;
 // 5. темы: подбираем зацепки перебором, как делал бы человек
 const Q=M.QUESTS[S.quest],used=new Set(),topics=new Set(),th3=[];const list=M.Tl.seeds(S,G,(()=>{const id=A('theme');W(pw,id,'tab');W(base,id,'base');th3.push(id);return G.nodes.find(n=>n.id===id);})());
 console.log(' зацепки:',list.slice(0,24).map(k=>M.Tl.form(S,k)).join(' '));let tried=0,found=[];
 for(const seed2 of list){if(found.length===3)break;const id=th3[0];set(id,{seed:seed2,name:'т'});const i=Q.info(S,G,G.nodes.find(n=>n.id===id));tried++;if(i.n>=8&&i.pure>=.55&&!topics.has(i.topic)){topics.add(i.topic);found.push([seed2,i]);}}
 console.log(' без чистки слов: чистых тем',found.length,'из',tried,'зацепок',found.map(f=>M.Tl.form(S,f[0])+' '+M.TOPICS[f[1].topic]+' '+f[1].pure.toFixed(2)).join(', '));
 if(found.length===3){drop(th3[0]);let prev=mix;for(const[k]of found){const id=A('theme',{seed:k,name:'тема '+k});W(pw,id,'tab');W(base,id,'base');const m=A('match'),l=A('lists',{mode:'+'});W(all,m,'posts');W(id,m,'sig');W(m,l,'a','yes');W(prev,l,'b');prev=l;}W(prev,feed,'posts');run(S,G,500,' три темы');}
 console.log(' размер сохранения, КБ:',Math.round(JSON.stringify(S).length/1024));}
