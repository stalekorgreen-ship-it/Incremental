// объяснения к пяти испытаниям с приборами: что нужно, какой шаг следующий и почему сейчас не выходит
(function(root){
const T={
t_online:{want:'Для каждого человека узнай, сколько секунд обычно длится его заход, и положи это число ему в профиль.',ex:'Пример: Аня заходила 4 раза и сидела 40, 10, 20 и 50 секунд. В её профиле должно стоять <b>30</b>: всего 120 секунд ÷ 4 захода.'},
t_hold:{want:'Положи в профиль каждого 5 постов, которые он дочитал лучше всего.',ex:'Пример: на длинном посте (70 с на чтение) Аня провела 35 с, это <b>половина</b>. На коротком (32 с) провела 30 с, это <b>почти весь</b>. Короткий ей интереснее, хотя секунд меньше.'},
t_twins:{want:'Покажи человеку посты, которые отметили лайком люди, похожие на него.',ex:'Пример: Аня лайкнула посты 1 и 2. Борис тоже лайкал 1 и 2, а ещё пост 7. Значит, пост <b>7</b> стоит показать Ане.'},
t_new:{want:'Показывай людям свежие посты, у которых ещё нет лайков. Угадывать их надо по словам.',ex:'Пример: Аня часто лайкает посты со словами «кот» и «корм». Новый пост с этими словами ей подойдёт, хотя его никто не лайкал. Слово «это» есть почти везде и ни о чём не говорит.'},
t_themes:{want:'Собери три темы: три набора слов о трёх разных вещах. Каждой дай название и подключи к ленте.',ex:'Пример: выбираешь зацепку «кот». Рядом появляются «корм», «лоток», «хвост». Лишнее слово убираешь нажатием и называешь тему «Кошатники».'}};
const NAME={in:'человек зашёл',show:'пост появился',hide:'пост ушёл',like:'поставил лайк',out:'человек вышел'};
function make(M){const Tl=M.Tl;
 const all=(G,type,f=()=>true)=>G.nodes.filter(n=>n.type===type&&f(n));
 const step=(text,ok,why,node,dock)=>({text,ok:!!ok,why,node:node&&node.id,dock});
 const from=(G,n,port)=>n&&Tl.source(G,n.id,port);
 const cmds=n=>n.p.cmds||[];
 const whens=(G,ev)=>all(G,'when',n=>n.p.ev===ev);
 const has=(G,ev,c,n)=>whens(G,ev).find(w=>cmds(w).some(x=>x.c===c&&(n===undefined||(x.n||1)===n)));
 // таблица, в строку которой при этом действии пишутся все нужные столбцы
 function written(G,ev,need){for(const w of whens(G,ev))for(const c of cmds(w))if(c.c==='write'&&need.every(k=>(c.cols||[]).includes(k))&&G.nodes.some(n=>n.id===c.t))return{w,c,t:G.nodes.find(n=>n.id===c.t)};return null;}
 const lacking=(G,ev,need)=>{let best=null;for(const w of whens(G,ev))for(const c of cmds(w))if(c.c==='write'){const miss=need.filter(k=>!(c.cols||[]).includes(k));if(!best||miss.length<best.miss.length)best={w,miss};}return best;};
 function writeStep(G,ev,need){const ok=written(G,ev,need),l=lacking(G,ev,need),w=ok?ok.w:l?l.w:whens(G,ev)[0];const names=need.map(k=>k==='sw1'?'секундомер':Tl.COL[k]).join(', ');
  return step(`«Когда: ${Tl.EV[ev]}» — команда «записать строку»: ${names}`,ok,!w?'Нужен блок «Когда» с этим действием.':!l?'Добавь команду «записать строку в», выбери таблицу (или новую).':`В строке не хватает: ${l.miss.map(k=>k==='sw1'?'секундомера':Tl.COL[k]).join(', ')}. Добавь через «+ столбец».`,w||all(G,'when',n=>!n.p.ev)[0],w?null:'when');}
 function eventStep(G,ev,cmd,text){const ok=has(G,ev,cmd,undefined),w=whens(G,ev)[0]||all(G,'when',n=>!n.p.ev)[0];return step(text,ok,!whens(G,ev).length?`Возьми «Когда пользователь…» в нижней панели и выбери «${Tl.EV[ev]}».`:`В списке команд этого блока добавь «${Tl.CMD[cmd]}».`,ok||w,w?null:'when');}
 const sumsOf=(G,t)=>all(G,'sum',n=>from(G,n,'tab')===t);
 const pickSum=(G,t,score)=>{const l=sumsOf(G,t);return l.sort((a,b)=>score(b)-score(a))[0]||null;};
 const agg=(n,f,col)=>!!n&&(n.p.aggs||[]).some(a=>a.f===f&&(col===undefined||a.col===col));
 const sumStep=(text,ok,why,k,G)=>step(text,ok,k?why:'Возьми «Сводку» и протяни оранжевый провод из таблицы во вход «откуда строки».',k||all(G,'sum',n=>!from(G,n,'tab'))[0],k?null:'sum');
 const toShow=(G,k)=>k&&all(G,'show').find(n=>from(G,n,'v')===k);
 const showStep=(G,k,what)=>step(`Покажи ${what} «В профиль человека»`,toShow(G,k),'Проведи провод из «что выдать» в блок «В профиль человека».',toShow(G,k)||all(G,'show')[0],all(G,'show').length?null:'show');
 const feed=G=>G.nodes.find(n=>n.type==='feed'),goes=(G,n)=>!!(feed(G)&&n&&M.reaches(G,n.id,feed(G).id));
 const feedStep=(G,k,text)=>step(text,goes(G,k),'«Все посты» → «Совпадение»: вход «с чем сравнить» от этой сводки. Выход «подходят» смешай с остальной лентой блоком «Списки».',k,'match');
 const S_={
 t_online(S,G,p,R,who){const s=[eventStep(G,'in','start','Когда зашёл в сеть — запустить секундомер'),eventStep(G,'out','stop','Когда вышел из сети — остановить секундомер'),writeStep(G,'out',['id','sw1'])];
  const w=written(G,'out',['id','sw1']),t=w&&w.t,k=t&&pickSum(G,t,n=>(n.p.by==='id')+(agg(n,'sum','sw1'))+agg(n,'count')+!!n.p.where+(n.p.out==='calc'));
  s.push(sumStep('«Сводка»: считать только этого человека; одна строка — один человек',k&&k.p.where==='me:id'&&k.p.by==='id',k&&k.p.where!=='me:id'?'В пункте 1 выбери «только этого человека». Иначе отдано будет число про кого-то другого.':'пункт 2: ID человека. Тогда все заходы сольются в одну строку.',k,G));
  s.push(sumStep('Посчитать два столбца: сумму секунд и сколько раз',agg(k,'sum','sw1')&&agg(k,'count'),'Через «+ столбец» добавь «сумма» (секундомер 1) и «сколько раз».',k,G));
  const done=k&&(k.p.out==='calc'&&k.p.a==='sum:sw1'&&k.p.b==='count'||k.p.out==='avg:sw1');
  s.push(sumStep('Свой столбец: сумма ÷ сколько раз. Его и отдать дальше',done,!k?'':k.p.out==='sum:sw1'?'Сейчас отдаётся всё время вместе. Оно растёт с каждым заходом.':k.p.out==='count'?'Это число заходов, а не секунды.':!(k.p.a==='sum:sw1'&&k.p.b==='count')?'В «Свой столбец» поставь: слева сумму, справа «сколько раз».':'В пункт 4 выбери свой столбец.',k,G));
  s.push(showStep(G,k,'число'));const tab=t&&S.tab&&S.tab[t.id],l=tab&&tab.m[p.i]||[],i=tab?tab.cols.indexOf('sw1'):-1,v=l.map(r=>r[i]).filter(x=>x!==null&&x!==undefined);
  s.push(step('Подожди, пока наберётся по 4 захода на человека',v.length>=4,`У выбранного человека записано ${v.length} из 4. Подожди или ускорь игру кнопкой «▶».`));
  let now='';if(v.length){const sh=toShow(G,k),out=sh&&R[sh.id]&&R[sh.id].in.v;now=`${who}: заходы ${v.slice(-6).join(', ')} с${v.length>6?' (и раньше ещё)':''}. Всего ${v.reduce((a,b)=>a+b,0)} ÷ ${v.length} = <b>${Math.round(v.reduce((a,b)=>a+b,0)/v.length)}</b>.${out&&out.values.length?` В профиле сейчас <b>${out.values[0]}</b>.`:''}`;}return{steps:s,now};},
 t_hold(S,G,p){const need=['id','post','len','sw1'];const s=[eventStep(G,'show','start','Когда увидел пост — запустить секундомер'),eventStep(G,'hide','stop','Когда пост ушёл с экрана — остановить секундомер'),writeStep(G,'hide',need)];
  const w=written(G,'hide',need),t=w&&w.t,k=t&&pickSum(G,t,n=>(n.p.where==='me:id')+(n.p.by==='post')+!!n.p.a+(n.p.out==='post'));
  s.push(sumStep('«Сводка»: строки этого человека, объединить по посту',k&&k.p.where==='me:id'&&k.p.by==='post','Пункт 1: «только этого человека». Пункт 2: «один пост».',k,G));
  const len=a=>/:len$/.test(a||''),sw=a=>/:sw1$/.test(a||'');
  s.push(sumStep('Узнать долю: секунды на посте ÷ длину поста',k&&k.p.out&&sw(k.p.a)&&len(k.p.b),'Посчитай два столбца: «последнее» от секундомера и «последнее» от длины поста. В «Свой столбец» раздели первое на второе. Длинный пост иначе всегда впереди.',k,G));
  s.push(sumStep('Лучшие сверху, оставить 5, выдать посты',k&&k.p.sort==='calc'&&+k.p.top===5&&k.p.out==='post','Открой «ещё»: сортировка — свой столбец, оставить 5. Пункт 4: список постов.',k,G));
  s.push(showStep(G,k,'эти посты'));const n=Object.keys(p.hlog||{}).length;s.push(step('Подожди, пока человек увидит хотя бы 20 постов',n>=20,`Выбранный человек видел ${n} из 20.`));return{steps:s,now:''};},
 t_twins(S,G){const need=['id','post'];const s=[writeStep(G,'like',need)];const w=written(G,'like',need),t=w&&w.t;
  const mine=t&&pickSum(G,t,n=>(n.p.where==='me:id')*2+(n.p.by==='post'));
  const who=t&&all(G,'sum',n=>from(G,n,'tab')===t&&n.p.where==='in:post')[0];const th=t&&all(G,'sum',n=>from(G,n,'tab')===t&&n.p.where==='in:id')[0];
  const mineOk=mine&&mine.p.where==='me:id'&&mine.p.by==='post'&&mine.p.out==='post';
  s.push(sumStep('Сводка №1, мои лайки: только этого человека; одна строка — один пост; отдать список постов',mineOk,'Настрой пункты 1, 2 и 4.',mine,G));
  const whoOk=who&&from(G,who,'of')===mine&&who.p.by==='id'&&agg(who,'count')&&who.p.sort==='count'&&who.p.out==='id';
  s.push(step('Сводка №2, похожие люди: только посты из сводки №1; одна строка — один человек; сколько раз; большее наверх; отдать список людей',whoOk,!who?'Ещё одна «Сводка» от той же таблицы: в пункте 1 выбери «только посты из» сводки №1.':from(G,who,'of')!==mine?'В пункте 1 выбери список из «что выдать» сводки №1.':'Пункт 2: один человек. Пункт 3: «сколько раз». В «ещё»: сначала где он больше, оставить 6, выдать людей.',who,who?null:'sum'));
  const thOk=th&&from(G,th,'of')===who&&th.p.by==='post'&&th.p.out==='post'&&agg(th,'count')&&th.p.sort==='count';
  s.push(step('Сводка №3, их лайки: только людей из сводки №2; одна строка — один пост; сколько раз; большее наверх; отдать список постов',thOk,!th?'Третья «Сводка»: в пункте 1 выбери «только людей из» сводки №2.':from(G,th,'of')!==who?'В пункте 1 выбери список из сводки №2.':'Пункт 2: один пост. Пункт 3: «сколько раз». В «ещё»: сначала где больше, выдать посты.',th,th?null:'sum'));
  s.push(feedStep(G,th,'Подними посты из сводки №3 в ленту'));return{steps:s,now:''};},
 t_new(S,G){const s=[writeStep(G,'like',['id','word']),writeStep(G,'show',['word'])];const a=written(G,'like',['id','word']),b=written(G,'show',['word']);
  const same=a&&b&&a.t===b.t;s.push(step('Это две разные таблицы',a&&b&&!same,same?'Лайки и показы пишутся в одну таблицу и перемешиваются. Для показов заведи новую.':'Сначала нужны обе записи.',b&&b.w));
  const base=b&&!same&&pickSum(G,b.t,n=>(n.p.by==='word')+agg(n,'count'));
  s.push(sumStep('Сводка «слова у всех»: из таблицы показов, по слову, сколько раз',base&&base.p.by==='word'&&agg(base,'count')&&!base.p.where,'Все строки, объединить по слову, столбец «сколько раз».',base,G));
  const k=a&&!same&&pickSum(G,a.t,n=>(n.p.where==='me:id')+(n.p.by==='word')+(n.p.out==='words'));
  s.push(sumStep('Сводка «мои слова»: из таблицы лайков, только этого человека, по слову, сколько раз',k&&k.p.where==='me:id'&&k.p.by==='word'&&agg(k,'count'),'Пункт 1: «только этого человека». Пункт 2: по слову. Столбец «сколько раз».',k,G));
  s.push(sumStep('Отсей слова, которые есть у всех: мои разы ÷ разы у всех',k&&from(G,k,'add')===base&&base&&k.p.a==='count'&&k.p.b==='2.count'&&k.p.sort==='calc','Из сводки «слова у всех» веди провод «итоговая таблица» во вход «вторая сводка». Свой столбец: «сколько раз» ÷ «из второй: сколько раз». Сначала где он больше.',k,G));
  s.push(sumStep('Убери случайные слова и выдай «посты, где есть эти слова»',k&&+k.p.min>=2&&+k.p.top<999&&k.p.out==='words','Открой «ещё»: убрать редкое не меньше 2, оставить 20. Пункт 4: посты, где есть эти слова.',k,G));
  s.push(feedStep(G,k,'Подними найденные посты в ленту'));return{steps:s,now:''};},
 t_themes(S,G,p,R){const L=all(G,'theme'),info=M.QUESTS.find(q=>q.id==='t_themes').info;
  const ready=L.filter(n=>n.p.seed&&n.p.name&&goes(G,n)),res=ready.map(n=>({n,i:info(S,G,n)})),good=res.filter(r=>r.i.n>=6&&r.i.pure>=.6),kinds=new Set(good.map(r=>r.i.topic)).size,bad=res.find(r=>!good.includes(r));
  return{now:res.map(r=>`«${String(r.n.p.name).replace(/</g,'')}»: из ${r.i.n} постов об одном ${Math.round(r.i.pure*r.i.n)} ${r.i.n>=6&&r.i.pure>=.6?'✓':'✗'}`).join('<br>'),steps:[
   step('Поставь «Тему по словам» и подключи таблицу лайков',L.some(n=>from(G,n,'tab')),'Ей нужна таблица, где есть ID и слово: твоя таблица лайков.',L[0],L.length?null:'theme'),
   step('Выбери слово-зацепку и придумай название',L.some(n=>n.p.seed&&n.p.name),'Если список зацепок пуст, строк ещё мало: подожди.',L[0]),
   step('Подключи тему к ленте',ready.length>=1,'Тема → «Совпадение» → «Списки» → лента.',L[0],'match'),
   step('Сделай три темы',ready.length>=3,`Готово ${ready.length} из 3.`,null,'theme'),
   step('Все три должны быть чистыми и о разном',kinds>=3,bad?`В теме «${String(bad.n.p.name).replace(/</g,'')}» посты о разном: убери чужие слова крестиком или смени зацепку.`:'Две темы об одном и том же: смени зацепку у одной.',bad&&bad.n)]};}};
 return(id,S,G,p,R,who)=>S_[id]?S_[id](S,G,p,R,who):null;}
const API={T,make};if(typeof module!=='undefined')module.exports=API;else root.THelp=API;})(typeof window!=='undefined'?window:globalThis);
