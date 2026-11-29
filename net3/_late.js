// эталоны пяти испытаний с приборами: проходимо ли и не проходит ли пустяк
const M=require(process.cwd()+'/sim.js');
function scheme(){const G=M.start();const A=(type,p)=>{const id='n'+G.seq++;G.nodes.push({id,type,x:0,y:0,lv:+(process.env.LV||0),p:{...(M.B[type].p||{}),...p}});return id;};
 const W=(a,b,port,op)=>{const ty=G.nodes.find(n=>n.id===a).type,o=op||(ty==='sum'?(port==='tab'||port==='add'||port==='base'?'tab':'v'):M.B[ty].outs[0][0]);if(!M.connect(G,a,o,b,port))throw Error(`нет связи ${a}→${b}.${port}`);};
 const set=(id,p)=>Object.assign(G.nodes.find(n=>n.id===id).p,p);const drop=id=>{G.nodes=G.nodes.filter(n=>n.id!==id);G.wires=G.wires.filter(w=>w[0]!==id&&w[2]!==id);};return{G,A,W,set,drop};}
function run(S,G,max,label,each){const q=S.quest;let best=0,t=0,tr=[];for(;t<max&&S.quest===q;t++){M.step(S,G);if(t%60===59){const Q=M.QUESTS[q];tr.push(Q.checks(S,G).filter((c,i,a)=>a.length>1||1).map(c=>(c.label.match(/(?:: |сидят |верно[^:]*: )(\d+)/)||[])[1]).join('/'));}}console.log(label,'[пик '+Math.max(0,...tr.map(x=>+x.split('/')[0]||0))+']',S.quest>q?'ПРОЙДЕНО за '+t+' с':'не пройдено',tr.filter((_,i)=>i%2==1).join(' '));return S.quest>q;}
const clone=S=>JSON.parse(JSON.stringify(S));
function build(seed){const S=M.init(seed),B=scheme(),{A,W}=B;const all=A('all'),feed=A('feed');W(all,feed,'posts');for(let i=0;i<30&&S.quest===0;i++)M.step(S,B.G);if(S.quest!==1)throw Error('первый эфир не прошёл');return{S,B,all,feed};}
const quiet=process.argv[2]==='q';
const wr=(tid,...cols)=>({c:'write',t:tid,cols}),start={c:'start',n:1},stop={c:'stop',n:1};
const ag=(f,col)=>({f,col});
for(const seed of [7]){console.log('— мир',seed);const{S,B,all,feed}=build(seed),{G,A,W,set,drop}=B;
 // 1. время захода: секунды пишем в таблицу, среднее = сумма ÷ сколько раз
 const t1=A('table',{num:1}),win=A('when',{ev:'in',cmds:[start]}),wout=A('when',{ev:'out',cmds:[stop,wr(t1,'id','name','sw1')]});
 const s1=A('sum',{where:'me:id',by:'id',aggs:[ag('sum','sw1'),ag('count')],out:'sum:sw1'}),sh=A('show');W(t1,s1,'tab');W(s1,sh,'v','v');
 for(const o of ['sum:sw1','count']){const C=clone(S);set(s1,{out:o});run(C,JSON.parse(JSON.stringify(G)),400,' неверно: '+o);}
 set(s1,{a:'sum:sw1',b:'count',out:'calc'});if(!run(S,G,600,' сумма ÷ сколько раз'))continue;
 // 2. что держит
 for(let i=0;i<900;i++){const q=S.quest;M.step(S,G);S.quest=q;}
 const t2=A('table',{num:2});A('when',{ev:'show',cmds:[start]});A('when',{ev:'hide',cmds:[stop,wr(t2,'id','post','len','sw1')]});
 const s2=A('sum',{where:'me:id',by:'post',aggs:[ag('last','sw1'),ag('last','len')],sort:'last:sw1',top:5,out:'post'});W(t2,s2,'tab');W(s2,sh,'v','v');
 {const C=clone(S);run(C,JSON.parse(JSON.stringify(G)),600,' неверно: просто секунды');}
 const snap0=JSON.stringify(S);for(const[name,cfg]of[['верно',{a:'last:sw1',b:'last:len',sort:'calc'}],['секунды',{sort:'last:sw1'}],['короткие наверх',{a:'last:sw1',b:'last:len',sort:'last:len'}],['сколько раз',{sort:'last:len',top:5}]]){const C=JSON.parse(snap0),H=JSON.parse(JSON.stringify(G));Object.assign(H.nodes.find(n=>n.id===s2).p,cfg);const out=[];for(let m=1;m<=10;m++){for(let i=0;i<60;i++){M.step(C,H);C.quest=2;C.hold=0;}const res={};for(const[nm,th]of[['4из5 .05',[4,.05]],['4из5 .02',[4,.02]],['4из5 0',[4,0]],['5из5 .02',[5,.02]]]){let k=0;for(const p of C.people){const R=M.runFor(C,H,p,M.ctxOf(C));let v;for(const n of H.nodes)if(n.type==='show'){v=R[n.id]&&R[n.id].in.v;}const log=p.hlog||{},T=H.nodes.find(n=>n.type==='table'&&n.p.num===2)||H.nodes.filter(n=>n.type==='table')[1],t=C.tab[T.id];if(!t)continue;const pi=t.cols.indexOf('post'),ids=[...new Set((t.m[p.i]||[]).map(r=>r[pi]))].filter(i=>log[i]);if(ids.length<20||!v||v.values.length!==5)continue;const bar=ids.map(i=>log[i][0]/log[i][1]).sort((a,b)=>b-a)[4]-th[1];if(v.values.filter(i=>log[i]&&log[i][0]/log[i][1]>=bar).length>=th[0])k++;}res[nm]=k;}out.push(Object.values(res).join('/'));}console.log(name,'(пороги .05 / .02 / 0 / 5из5)',out.join('  '));}process.exit(0);
 // 3. похожие
 const t3=A('table',{num:3});A('when',{ev:'like',cmds:[wr(t3,'id','post','word')]});
 const mine=A('sum',{where:'me:id',by:'post',aggs:[ag('count')],out:'post'}),who=A('sum',{where:'in:post',by:'id',aggs:[ag('count')],sort:'count',top:6,out:'id'}),th=A('sum',{where:'in:id',by:'post',aggs:[ag('count')],sort:'count',top:40,out:'post'});
 W(t3,mine,'tab');W(t3,who,'tab');W(t3,th,'tab');W(mine,who,'of','v');W(who,th,'of','v');
 {const C=clone(S);run(C,JSON.parse(JSON.stringify(G)),600,' неверно: все посты подряд');}
 const mt=A('match'),ls=A('lists',{mode:'+'});W(all,mt,'posts');W(th,mt,'sig','v');W(mt,ls,'a','yes');W(all,ls,'b');W(ls,feed,'posts');
 if(!run(S,G,900,' похожие'))continue;
 // 4. слова
 const t4=A('table',{num:4});A('when',{ev:'show',cmds:[wr(t4,'word')]});
 const base=A('sum',{by:'word',aggs:[ag('count')]}),tw=A('sum',{where:'me:id',by:'word',aggs:[ag('count')],min:2,sort:'count',top:20,out:'words'});W(t4,base,'tab');W(t3,tw,'tab');
 const mt2=A('match'),mix=A('lists',{mode:'+'});W(all,mt2,'posts');W(tw,mt2,'sig','v');W(mt2,mix,'a','yes');W(ls,mix,'b');W(mix,feed,'posts');
 {const C=clone(S);run(C,JSON.parse(JSON.stringify(G)),700,' неверно: без деления на всех');}
 W(base,tw,'add');set(tw,{a:'count',b:'2.count',sort:'calc'});let T0=Date.now(),t00=S.t;if(!run(S,G,900,' слова с делением'))continue;
 console.log(' мс на секунду игры:',Math.round((Date.now()-T0)/(S.t-t00)));
 // 5. темы: подбираем зацепки перебором, как делал бы человек
 const Q=M.QUESTS[S.quest],topics=new Set(),id=A('theme');W(t3,id,'tab');const nodeOf=i=>G.nodes.find(n=>n.id===i);const list=M.Tl.seeds(S,G,nodeOf(id),M.runFor(S,G,S.people[0]));
 console.log(' зацепки:',list.slice(0,24).map(k=>M.Tl.form(S,k)).join(' '));let tried=0,found=[];
 for(const seed2 of list){if(found.length===3)break;set(id,{seed:seed2,name:'т'});const i=Q.info(S,G,nodeOf(id));tried++;if(i.n>=8&&i.pure>=.6&&!topics.has(i.topic)){topics.add(i.topic);found.push([seed2,i]);}}
 console.log(' без чистки слов: чистых тем',found.length,'из',tried);
 if(found.length===3){drop(id);let prev=mix;for(const[k]of found){const x=A('theme',{seed:k,name:'тема '+k});W(t3,x,'tab');const m=A('match'),l=A('lists',{mode:'+'});W(all,m,'posts');W(x,m,'sig');W(m,l,'a','yes');W(prev,l,'b');prev=l;}W(prev,feed,'posts');run(S,G,500,' три темы');}
 console.log(' размер сохранения, КБ:',Math.round(JSON.stringify(S).length/1024));
 if(process.env.LONG){const t0=Date.now();for(let i=0;i<60;i++){M.step(S,G);M.QUESTS.find(q=>q.id==="t_themes").checks(S,G);}console.log(" мс на секунду с темами:",Math.round((Date.now()-t0)/60));}
 if(process.env.LONG){for(let k=0;k<4;k++){for(let i=0;i<500;i++)M.step(S,G);const sz=o=>Math.round(JSON.stringify(o||0).length/1024);console.log(' +'+500*(k+1)+' с: всего',sz(S),Object.entries(S).map(([a,v])=>[a,sz(v)]).filter(a=>a[1]>30).join(' '),'| таблицы',Object.values(S.tab).map(t=>t.cols.join('.')+':'+sz(t)).join(' '));}process.exit(0);}}
