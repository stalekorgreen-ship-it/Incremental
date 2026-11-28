const S=require('./sim.js');const M=(type,p)=>({type,p:Object.assign({},S.MODS[type].def,p)});
const len=k=>M('len',{k}),us=how=>M('usual',{how:how||'mean'}),dl=x=>M('drop',{dir:'more',x}),ds=x=>M('drop',{dir:'less',x});
let n=0,bad=0;const at=(k,c)=>{const r=S.run(S.waveData(k),c);return S.score(r.all,r.stages.at(-1)).pct;};
const t=(k,c,pass,name)=>{n++;const v=at(k,c),g=S.WAVES[k].goal;if((v>=g)!==pass){bad++;console.log('✗',name,'волна',k+1,v,'цель',g);}};
t(0,[],false,'голые секунды');t(0,[len(0)],true,'на длину');
t(1,[len(0)],false,'прошлая ломается');t(1,[len(0),us()],true,'обычное');
t(2,[len(0),us()],false,'прошлая ломается');t(2,[len(0),us(),dl(4)],false,'выбросить после сравнения');t(2,[dl(60),len(0),us()],true,'выбросить до');t(2,[len(0),us('median')],true,'другой путь: середина');
t(3,[dl(60),len(0),us()],false,'прошлая ломается');t(3,[len(0),us('median')],false,'одной серединой не спастись');t(3,[ds(.7),dl(60),len(0),us()],true,'без промоток');t(3,[ds(3),dl(60),len(0),us()],false,'порог слишком высокий');
t(4,[ds(.7),dl(60),len(0),us()],false,'прошлая ломается');t(4,[ds(.7),dl(60),len(6),us()],true,'запас слов');
for(const c of [[],[len(0)]]){const f=S.finalData(),r=S.run(f,c);n++;if(S.score(r.all,r.stages.at(-1)).pct>=93){bad++;console.log('✗ финал слишком лёгкий');}}
{const f=S.finalData(),r=S.run(f,[ds(.7),dl(60),len(8),us()]),g=S.guess(f,r.stages.at(-1)).reduce((a,b)=>a+b.hit,0),p=S.score(r.all,r.stages.at(-1)).pct;n++;if(p<93||g<22){bad++;console.log('✗ финал эталоном',p,g);}}
console.log(`проверок ${n}, ошибок ${bad}`);process.exit(bad?1:0);
