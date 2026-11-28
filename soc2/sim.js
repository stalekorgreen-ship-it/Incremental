// «Интерес без лайков»: люди листают ленту, сеть видит только секунды на экране. Все люди вымышленные.
(function(){
function rng(a){return ()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
const TOPICS={cat:['Коты',['Кот открыл холодильник','Три кота и одна коробка','Мой кот боится огурца','Рыжий спит на мониторе']],
 dacha:['Дача',['Кабачки опять победили','Чем спасти рассаду','Теплица из старых рам','Сосед и его колорадские жуки']],
 modem:['Железо',['Разгоняю старый процессор','Модем перестал пищать','Почему гудит блок питания','Собрал сеть из двух машин']],
 ball:['Футбол',['Судья не увидел очевидное','Двор на двор: разбор матча','Вратарь-герой пятницы','Кого брать в команду']],
 food:['Готовка',['Борщ без свёклы?','Пирог из того, что было','Как не переварить гречку','Бабушкин соус']],
 space:['Космос',['Что видно в бинокль','Метеорный поток в субботу','Почему Марс рыжий','Самодельный телескоп']]};
const T=Object.keys(TOPICS);
// speed — во сколько раз медленнее обычного; tea — как часто уходит от телефона; flick — как часто проматывает не глядя
const P=(name,col,o)=>Object.assign({name,col,speed:1,tea:0,flick:0},o||{});
const WAVES=[
 {id:'w1',title:'Длинные и короткие',goal:90,tools:['len'],
  story:'Лайков нет. Сеть видит одно: сколько секунд пост был на экране. Трое согласились заполнить анкету: зелёные точки — им правда было интересно, красные — нет. Сделай так, чтобы одна черта отделила зелёные от красных.',
  look:'Наведи на красную точку справа и на зелёную слева. Чем различаются эти посты?',
  hints:['Длинный пост висит на экране дольше, даже если он скучный.','Нужен модуль «Разделить на длину поста».'],
  people:[P('Аня','#e05080'),P('Боря','#4080e0',{speed:1.08}),P('Вера','#a060d0',{speed:.93})],short:0},
 {id:'w2',title:'Все читают по-разному',goal:90,tools:['len','usual'],
  story:'Пришли Зоя и Игорь. И прошлая цепочка сломалась.',look:'Посмотри на строки целиком: чьи точки все уехали вправо, а чьи влево?',
  hints:['Зоя читает медленно всё, Игорь быстро всё. Их секунды нельзя сравнивать напрямую.','Модуль «Сравнить с обычным этого человека».'],
  people:[P('Зоя','#e08020',{speed:2.7}),P('Игорь','#20a0a0',{speed:.42})],short:0},
 {id:'w3',title:'Чайник',goal:89,tools:['len','usual','drop'],
  story:'Гена и Даша иногда оставляют телефон на столе и уходят. Экран горит, секунды идут.',look:'Найди точки далеко справа и наведи. Потом посмотри, что стало с ОСТАЛЬНЫМИ точками этих людей.',
  hints:['Одно чаепитие в десять минут портит не только свою точку, но и «обычное» этого человека.','Выброси слишком долгие. Важно, где стоит этот модуль: до сравнения или после.','Другой путь: у «обычного» есть две настройки.'],
  people:[P('Гена','#808020',{tea:.16}),P('Даша','#c04040',{tea:.09})],short:0},
 {id:'w4',title:'Листают не глядя',goal:96,tools:['len','usual','drop'],
  story:'Лёша и Маша часто что-то ищут и проматывают пачку постов, не читая. Это не значит, что им скучно: они их даже не видели.',look:'Найди точки далеко слева. Есть ли среди них зелёные?',
  hints:['Промотка — это не мнение о посте. Такие замеры не должны никуда идти.','Нужен ещё один «Выбросить»: «короче чем». Подбери порог так, чтобы не выбросить честно скучные.'],
  people:[P('Лёша','#6060c0',{flick:.45}),P('Маша','#30a050',{flick:.38,speed:1.5})],short:0},
 {id:'w5',title:'Пост из трёх слов',goal:94,tools:['len','usual','drop'],
  story:'В ленте появились совсем короткие посты: «Смотрите, кот», «Опять дождь». Деление на длину сходит с ума.',look:'Где оказались скучные посты из трёх слов? Почему?',
  hints:['Даже на пустой пост человек тратит секунду-другую: заметить, понять, пролистнуть.','У «Разделить на длину» есть настройка «запас слов». Покрути её и смотри на точки.'],
  people:[],short:.35},
];
const NEWNAMES=['Катя','Олег','Рита','Тимур','Нина','Паша','Света','Юра','Лиза','Артём','Ира','Костя'];
const FINAL_TRAITS=[{},{speed:2.5},{speed:.45},{tea:.14},{flick:.28},{speed:1.6,tea:.1},{flick:.2,speed:.6},{},{speed:2,flick:.15},{tea:.12,speed:.7},{speed:1.2},{flick:.18,tea:.08}];
const FINAL=FINAL_TRAITS.map((o,i)=>P(NEWNAMES[i],['#e05080','#4080e0','#a060d0','#e08020','#20a0a0','#808020'][i%6],o));
function views(p,seed,n,shortShare){
 const R=rng(seed),gauss=()=>Math.sqrt(-2*Math.log(R()+1e-9))*Math.cos(6.2832*R());
 const mix=T.slice();for(let i=mix.length-1;i>0;i--){const j=Math.floor(R()*(i+1));[mix[i],mix[j]]=[mix[j],mix[i]];}
 const likes=mix.slice(0,2),out=[];
 for(let i=0;i<n;i++){
  const like=R()<.42,topic=like?likes[Math.floor(R()*2)]:mix[2+Math.floor(R()*4)];
  const short=R()<shortShare,words=short?2+Math.floor(R()*3):9+Math.floor(Math.pow(R(),1.4)*75);
  const noise=Math.exp(gauss()*.13);
  // секунды: сначала заметить пост, потом читать — интересное целиком, скучное по диагонали
  let sec=p.speed*(1.3+words*.34*(like?1:.22))*noise*(short&&like?1.9:1),what=like?'прочитано с интересом':'пробежал глазами и пролистнул',junk=null;
  if(R()<p.flick){sec=.15+R()*.45;junk='flick';what='проматывал в поисках другого и пост не видел';}
  else if(R()<p.tea){sec+=90+Math.pow(R(),2)*800;junk='tea';what='положил телефон и ушёл';}
  const ttl=TOPICS[topic][1];
  out.push({who:p.name,i,topic,like,words,sec:Math.round(sec*100)/100,junk,what,title:short?['Смотрите, '+TOPICS[topic][0].toLowerCase(),'Опять '+TOPICS[topic][0].toLowerCase(),TOPICS[topic][0]+'!'][i%3]:ttl[i%ttl.length]});
 }
 return {likes,list:out};
}
function waveData(k){const people=[],W=WAVES[k];for(let j=0;j<=k;j++)people.push(...WAVES[j].people);
 const short=W.short;return people.map((p,i)=>Object.assign({p},views(p,1000+i*77+k*5,34,short)));}
const finalData=()=>FINAL.map((p,i)=>Object.assign({p},views(p,9000+i*131,48,.2)));

// ---------- модули ----------
const MODS={
 len:{name:'Разделить на длину поста',c:'#1060a0',about:'секунды ÷ (слова + запас)',def:{k:0}},
 usual:{name:'Сравнить с обычным этого человека',c:'#7040a0',about:'во сколько раз больше его обычного',def:{how:'mean'}},
 drop:{name:'Выбросить замер',c:'#a03030',about:'не учитывать совсем',def:{dir:'more',x:1000}},
};
const median=a=>{const s=a.slice().sort((x,y)=>x-y),m=s.length>>1;return s.length%2?s[m]:(s[m-1]+s[m])/2;};
// прогон цепочки; возвращает значения после каждой ступени: stages[k][номер замера] = число или null (выброшен)
function run(data,chain){
 const all=data.flatMap(d=>d.list),who=all.map(v=>v.who);let cur=all.map(v=>v.sec);const stages=[cur.slice()];const dropAt=all.map(()=>-1);
 chain.forEach((m,s)=>{
  if(m.type==='len')cur=cur.map((x,i)=>x==null?null:x/Math.max(1,all[i].words+ +m.p.k));
  else if(m.type==='drop')cur=cur.map((x,i)=>{if(x==null)return null;if(m.p.dir==='more'?x>m.p.x:x<m.p.x){dropAt[i]=s;return null;}return x;});
  else if(m.type==='usual'){const g={};cur.forEach((x,i)=>{if(x!=null)(g[who[i]]=g[who[i]]||[]).push(x);});const u={};for(const k in g)u[k]=m.p.how==='median'?median(g[k]):g[k].reduce((a,b)=>a+b,0)/g[k].length;
   cur=cur.map((x,i)=>x==null?null:x/u[who[i]]);}
  stages.push(cur.slice());});
 return {all,stages,dropAt};
}
// одна черта на всех. Счёт — среднее из «сколько интересных справа» и «сколько скучных слева».
// Честный замер, который выбросили, — ошибка; мусор, который выбросили, не считается.
function score(all,vals){
 const items=[];let P=0,N=0,keptP=0;
 all.forEach((v,i)=>{const x=vals[i];if(x==null&&v.junk)return;v.like?P++:N++;if(x!=null){items.push([x,v.like]);if(v.like)keptP++;}});
 items.sort((a,b)=>a[0]-b[0]);
 let tp=keptP,tn=0,best=(tp/P+tn/N)/2,cut=items.length?items[0][0]*.9:1;
 for(let i=0;i<items.length;i++){items[i][1]?tp--:tn++;if(i+1<items.length&&items[i+1][0]===items[i][0])continue;const s=(tp/P+tn/N)/2;if(s>best){best=s;cut=i+1<items.length?Math.sqrt(items[i][0]*items[i+1][0]):items[i][0]*1.1;}}
 return {pct:Math.round(best*100),cut};
}
const wrong=(v,x,cut)=>x==null?!v.junk:(x>=cut)!==v.like;
// финал: по каким двум темам у человека значения выше
function guess(data,vals){let k=0;return data.map(d=>{const g={};d.list.forEach(()=>{});const mine=d.list.map(v=>({v,x:vals[k++]}));
 for(const {v,x} of mine)if(x!=null)(g[v.topic]=g[v.topic]||[]).push(x);
 // середина по теме с поправкой на малое число замеров
 const all=mine.filter(m=>m.x!=null).map(m=>m.x),base=all.reduce((a,b)=>a+b,0)/(all.length||1);
 const rank=Object.keys(g).map(t=>[t,(g[t].reduce((a,b)=>a+b,0)+base)/(g[t].length+1)]).sort((a,b)=>b[1]-a[1]).slice(0,2).map(r=>r[0]);
 return {name:d.p.name,col:d.p.col,guess:rank,truth:d.likes,hit:rank.filter(t=>d.likes.includes(t)).length};});}
const Sim={TOPICS,WAVES,MODS,waveData,finalData,run,score,wrong,guess};
if(typeof module!=='undefined')module.exports=Sim;else window.Sim=Sim;
})();
