const S=require('./sim.js');const M=(type,p)=>({type,p:Object.assign({},S.MODS[type].def,p)});
const len=k=>M('len',{k}),us=how=>M('usual',{how:how||'mean'}),dl=x=>M('drop',{dir:'more',x}),ds=x=>M('drop',{dir:'less',x});
const C={raw:[],len:[len(0)],'len5':[len(5)],'len,usual':[len(0),us()],'usual':[us()],'long,len,usual':[dl(60),len(0),us()],'len,usual,dl4':[len(0),us(),dl(4)],'len,median':[len(0),us('median')],
'short,long,len,usual':[ds(.7),dl(60),len(0),us()],'short,len,med':[ds(.7),len(0),us('median')],'short,long,len4,usual':[ds(.7),dl(60),len(4),us()],'short,long,len12,usual':[ds(.7),dl(60),len(12),us()],'short,long,len40,usual':[ds(.7),dl(60),len(40),us()],'short,long,usual':[ds(.7),dl(60),us()]};
for(const [n,c] of Object.entries(C)){const row=S.WAVES.map((w,k)=>{const d=S.waveData(k),r=S.run(d,c);return S.score(r.all,r.stages.at(-1)).pct;});const f=S.finalData(),r=S.run(f,c),g=S.guess(f,r.stages.at(-1));console.log(n.padEnd(24),row.join(' '),'| финал',S.score(r.all,r.stages.at(-1)).pct,'темы',g.reduce((a,b)=>a+b.hit,0)+'/24');}
console.log('--- перебор порогов');
const at=(k,c)=>{const d=S.waveData(k),r=S.run(d,c);return S.score(r.all,r.stages.at(-1)).pct;};
console.log('w3 длиннее:',[10,20,30,45,60,90,150,300].map(x=>x+':'+at(2,[dl(x),len(0),us()])).join(' '));
console.log('w4 короче:',[.3,.5,.7,1,1.5,2,3,5].map(x=>x+':'+at(3,[ds(x),dl(60),len(0),us()])).join(' '));
console.log('w5 запас:',[0,1,2,3,4,6,8,12,20,30].map(x=>x+':'+at(4,[ds(.7),dl(60),len(x),us()])).join(' '));
