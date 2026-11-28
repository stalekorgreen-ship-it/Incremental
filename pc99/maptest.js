// проверки карт: 15 городов, постоянство, адреса, ничего в воде
const M=require('./maps.js');let bad=0;const ok=(c,t)=>{if(!c){bad++;console.log('НЕТ:',t);}};
ok(M.CITIES.length===15,'городов 15');
let sum='';
for(const c of M.CITIES){const C=M.city(c.id);const wet=(x,y)=>C.water.some(w=>M.inPoly(x,y,w.poly));
 ok(C.houses.length>3000,c.name+': мало домов');
 const seen=new Set();let dup=0;for(const h of C.houses){const k=h.st+'|'+h.n;if(seen.has(k))dup++;seen.add(k);}ok(!dup,c.name+': повторные адреса '+dup);
 ok(C.houses.every(h=>!wet(h.x,h.y)),c.name+': дома в воде');
 ok(C.pois.filter(p=>p.st).every(p=>M.address(c.id,p.st,p.n)),c.name+': у места нет адреса');
 const wetRail=C.rails.reduce((a,l)=>a+l.line.filter(p=>wet(p[0],p[1])).length,0);ok(wetRail<=1,c.name+': пути в воде '+wetRail);
 ok(['Центр','Заречный','Сортировка','Южный'].every(d=>C.districts.some(x=>x.name===d)),c.name+': нет четырёх районов игры');
 ok(!c.air===!C.airport,c.name+': аэропорт');
 const h=C.houses[1234];ok(M.find(c.id,h.st+' '+h.n).some(r=>r.x===h.x),c.name+': поиск адреса');
 sum+=C.houses.length+','+C.streets.length+';';}
let H=0;for(const ch of sum)H=(Math.imul(H,31)+ch.charCodeAt(0))>>>0;
console.log('отпечаток карт',H,'(если изменился, поменялись и адреса)');console.log(bad?'ПРОБЛЕМ '+bad:'все проверки карт прошли');process.exit(bad?1:0);
