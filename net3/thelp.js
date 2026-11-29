// объяснения к пяти испытаниям с приборами: что нужно, какой шаг следующий и почему сейчас не выходит
(function(root){
const T={
t_online:{want:'Для каждого человека узнай, сколько секунд обычно длится его заход, и положи это число ему в профиль.',ex:'Пример: Аня заходила 4 раза и сидела 40, 10, 20 и 50 секунд. В её профиле должно стоять <b>30</b>: всего 120 секунд ÷ 4 захода.'},
t_sec:{want:'Положи в профиль каждому 5 постов. Сеть покажет ему свежие посты на те же темы. Люди должны сидеть в сети хотя бы 1 минуту 50 секунд.',ex:'Положишь то, что человека держит, и он зачитается. Положишь не то, и он быстро уйдёт.'},
t_hold:{want:'Теперь люди должны сидеть хотя бы 5 минут.',ex:'Пример: простыню он листал 60 секунд, а прочитал пятую часть. Короткий пост он читал 15 секунд и прочитал весь. Любит он второй.'},
t_twins:{want:'Покажи человеку посты, которые отметили лайком люди, похожие на него.',ex:'Пример: Аня лайкнула посты 1 и 2. Борис тоже лайкал 1 и 2, а ещё пост 7. Значит, пост <b>7</b> стоит показать Ане.'},
t_new:{want:'Показывай людям свежие посты, у которых ещё нет лайков. Угадывать их надо по словам.',ex:'Пример: Аня часто лайкает посты со словами «кот» и «корм». Новый пост с этими словами ей подойдёт, хотя его никто не лайкал. Слово «это» есть почти везде и ни о чём не говорит.'},
t_tod:{want:'Показывай человеку то, что он любит именно в это время суток.',ex:'Пример: утром Аня лайкает про спорт, вечером про еду. Вечером наверху должна быть еда.'},
t_site:{want:'Узнай по сайтам и кукам, чем человек интересуется, и покажи ему посты об этом.',ex:'Пример: Борис искал, где купить мяч. Пост с разбором мячей он прочитает целиком, хотя ничего такого не лайкал.'},
t_city:{want:'Посты из города человека на его темы подними наверх.',ex:'Пример: футбол Борису интересен. Футбол в его городе интересен сильнее. Чужая тема из его города не нужна.'},
t_msg:{want:'Узнай по личным сообщениям, о чём человек пишет, и покажи посты об этом.',ex:'В сообщениях нет тем, есть только слова. Слово, которое все пишут часто, ни о чём не говорит.'},
t_voice:{want:'Узнай по микрофону, о чём человек говорит, и покажи посты об этом.',ex:'Пример: «погоду из телевизора» слышно почти у всех. Это не интерес Ани. Интерес Ани то, что у неё слышно чаще, чем у остальных.'},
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
 const agg=(n,f,col)=>!!n&&(n.p.aggs||[]).some(a=>a.f===f&&(col===undefined||a.col===col));
 // цепочки: каждый блок, свёрнутый вместе со всеми блоками до него (Tl.flat)
 const NAMES_={pick:'Отбор',group:'Подсчёт',div:'Деление',top:'Верхушка',give:'Выдать'};
 const rootOf=(G,n)=>{let c=n;for(let i=0;c&&Tl.STAGES.includes(c.type)&&i<12;i++)c=from(G,c,'tab');return c;};
 // лучшая цепочка от таблицы t: чем дальше и чем вернее настроена, тем выше
 function pickChain(G,t,score){const F=Tl.flat(G),l=F.nodes.filter(n=>n.type==='sum'&&n.stage&&rootOf(G,G.nodes.find(m=>m.id===n.id))===t);return l.map(n=>[score(n)*100+Tl.RANK[n.stage],n]).sort((a,b)=>b[0]-a[0]).map(x=>x[1])[0]||null;}
 // шаг про один блок цепочки: подсказывает, какой блок поставить и куда
 function chainStep(G,t,k,type,text,ok,why){const real=k&&G.nodes.find(n=>n.id===k.id);let at=real;while(at&&at.type!==type&&Tl.STAGES.includes(at.type))at=from(G,at,'tab');if(at&&at.type!==type)at=null;
  const loose=G.nodes.find(n=>n.type===type&&!from(G,n,'tab'));
  const hint=at?'В обведённом блоке. '+why:loose?'Подключи этот блок: протяни оранжевый провод в его вход «записи».':real?`На обведённом блоке нажми «+ ${NAMES_[type]}»: блок сам встанет на своё место.`:`Нажми «+ ${NAMES_[type]}» под таблицей или возьми блок внизу и проведи в него оранжевый провод.`;
  return Object.assign(step(text,ok,hint,at||loose||real||t,at||loose||real?null:type),{next:!at&&!loose&&real?type:null});}
 const toShow=(G,k)=>k&&all(G,'show').find(n=>{const m=from(G,n,'v');return!!m&&m.id===k.id;});
 const showStep=(G,k,what)=>{const give=k&&G.nodes.find(n=>n.id===k.id);return Object.assign(step(`Покажи ${what} «В профиле человека»`,toShow(G,k),'На обведённом блоке «Выдать» нажми «+ показать в профиле».',toShow(G,k)||give,give?null:'show'),{next:!toShow(G,k)&&give?'@show':null});};
 const feed=G=>G.nodes.find(n=>n.type==='feed'),goes=(G,n)=>!!(feed(G)&&n&&M.reaches(G,n.id,feed(G).id));
 const feedStep=(G,k,text)=>step(text,goes(G,k),'«Все посты» → «Совпадение»: вход «с чем сравнить» от этого блока «Выдать». Выход «подходят» смешай с остальной лентой блоком «Списки».',k,'match');
 // самая частая тема человека → посты на неё → в ленту
 function topicHelp(G,ev,need,where,label){const s=[writeStep(G,ev,need)],w=written(G,ev,need),t=w&&w.t,k=t&&pickChain(G,t,n=>(n.p.where===where)*3+(n.p.by==='topic')+!!n.p.sort+(n.p.out==='topic'));
  s.push(chainStep(G,t,k,'pick',`«Отбор»: ${label}`,k&&k.p.where===where,`Выбери «${label}».`));
  s.push(chainStep(G,t,k,'group','«Подсчёт»: одна строка — одна тема, сколько раз',k&&k.p.by==='topic'&&agg(k,'count'),'«Одна строка — это»: одна тема. «+ посчитать»: сколько раз.'));
  s.push(chainStep(G,t,k,'top','«Верхушка»: наверх «сколько раз», оставить 1',k&&k.p.sort==='count'&&+k.p.top===1,'Наверх «сколько раз», одна строка.'));
  s.push(chainStep(G,t,k,'give','«Выдать»: темы',k&&k.p.out==='topic','Выбери «темы».'));
  s.push(feedStep(G,k,'Добавь эти посты в ленту: новые «Списки» в режиме «смешать» перед лентой'));return{steps:s,now:''};}
 const S_={
 t_online(S,G,p,R,who){const s=[eventStep(G,'in','start','Когда зашёл в сеть — запустить секундомер'),eventStep(G,'out','stop','Когда вышел из сети — остановить секундомер'),writeStep(G,'out',['id','sw1'])];
  const w=written(G,'out',['id','sw1']),t=w&&w.t,k=t&&pickChain(G,t,n=>(n.p.by==='id')+(agg(n,'sum','sw1'))+agg(n,'count')+!!n.p.where+!!n.p.a+!!n.p.out+(n.p.out==='calc'));
  s.push(chainStep(G,t,k,'pick','«Отбор»: оставить записи только этого человека',k&&k.p.where==='me:id','Выбери «только этого человека». Иначе отдано будет число про кого-то другого.'));
  s.push(chainStep(G,t,k,'group','«Подсчёт»: одна строка — один человек. Посчитать сумму секунд и сколько раз',k&&k.p.by==='id'&&agg(k,'sum','sw1')&&agg(k,'count'),k&&k.p.by!=='id'?'«Одна строка — это»: один человек. Тогда все заходы сольются.':'Через «+ посчитать» добавь «сумма» (секундомер 1) и «сколько раз».'));
  s.push(chainStep(G,t,k,'div','«Деление»: сумма секунд ÷ сколько раз',k&&(k.p.a==='sum:sw1'&&k.p.b==='count'||k.p.out==='avg:sw1'),'Слева сумма секунд, справа «сколько раз».'));
  const done=k&&(k.p.out==='calc'&&k.p.a==='sum:sw1'&&k.p.b==='count'||k.p.out==='avg:sw1');
  s.push(chainStep(G,t,k,'give','«Выдать»: отдать это число',done,!k?'':k.p.out==='sum:sw1'?'Сейчас отдаётся всё время вместе. Оно растёт с каждым заходом.':k.p.out==='count'?'Это число заходов, а не секунды.':'Выбери «число: своё (из «Деления»)».'));
  s.push(showStep(G,k,'число'));const tab=t&&S.tab&&S.tab[t.id],l=tab&&tab.m[p.i]||[],i=tab?tab.cols.indexOf('sw1'):-1,v=l.map(r=>r[i]).filter(x=>x!==null&&x!==undefined);
  s.push(step('Подожди, пока наберётся по 4 захода на человека',v.length>=4,`У выбранного человека записано ${v.length} из 4. Подожди или ускорь игру кнопкой «▶».`));
  let now='';if(v.length){const sh=toShow(G,k),out=sh&&R[sh.id]&&R[sh.id].in.v;now=`${who}: заходы ${v.slice(-6).join(', ')} с${v.length>6?' (и раньше ещё)':''}. Всего ${v.reduce((a,b)=>a+b,0)} ÷ ${v.length} = <b>${Math.round(v.reduce((a,b)=>a+b,0)/v.length)}</b>.${out&&out.values.length?` В профиле сейчас <b>${out.values[0]}</b>.`:''}`;}return{steps:s,now};},
 t_sec(S,G,p){const need=['id','post','sw1'];const s=[eventStep(G,'show','start','Когда увидел пост — запустить секундомер'),eventStep(G,'hide','stop','Когда пост ушёл с экрана — остановить секундомер'),writeStep(G,'hide',need)];
  const w=written(G,'hide',need),t=w&&w.t,k=t&&pickChain(G,t,n=>(n.p.where==='me:id')+(n.p.by==='post')+!!n.p.sort+(n.p.out==='post'));
  s.push(chainStep(G,t,k,'pick','«Отбор»: записи только этого человека',k&&k.p.where==='me:id','Выбери «только этого человека».'));
  s.push(chainStep(G,t,k,'group','«Подсчёт»: одна строка — один пост. Взять «последнее» от секундомера',k&&k.p.by==='post'&&(k.p.aggs||[]).some(a=>a.col==='sw1'),'«Одна строка — это»: один пост. Через «+ посчитать» добавь «последнее» от секундомера 1.'));
  s.push(chainStep(G,t,k,'top','«Верхушка»: наверх те, на ком дольше сидел, оставить 5',k&&/sw1$/.test(k.p.sort||'')&&+k.p.top===5,'Наверх те, у кого больше секунд. Сколько строк оставить: 5.'));
  s.push(chainStep(G,t,k,'give','«Выдать»: список постов',k&&k.p.out==='post'&&k.stage==='give','Выбери «список постов».'));
  s.push(showStep(G,k,'эти посты'));const hw=written(G,'hide',['post','sw1']),ht=hw&&S.tab&&S.tab[hw.t.id],pi=ht?ht.cols.indexOf('post'):-1,n=pi<0?0:new Set((ht.m[p.i]||[]).map(r=>r[pi]).filter(x=>x!==null)).size;s.push(step('Подожди, пока в таблице наберётся 20 постов этого человека',n>=20,`В таблице постов выбранного человека: ${n} из 20.`));return{steps:s,now:''};},
 t_hold(S,G,p){const need=['id','post','len','sw1'];const s=[eventStep(G,'show','start','Когда увидел пост — запустить секундомер'),eventStep(G,'hide','stop','Когда пост ушёл с экрана — остановить секундомер'),writeStep(G,'hide',need)];
  const len=a=>/:len$/.test(a||''),sw=a=>/:sw1$/.test(a||'');
  const w=written(G,'hide',need),t=w&&w.t,k=t&&pickChain(G,t,n=>(n.p.where==='me:id')+(n.p.by==='post')+!!n.p.a+!!n.p.sort+(n.p.out==='post'));
  s.push(chainStep(G,t,k,'pick','«Отбор»: записи только этого человека',k&&k.p.where==='me:id','Выбери «только этого человека».'));
  s.push(chainStep(G,t,k,'group','«Подсчёт»: одна строка — один пост. Взять «последнее» от секундомера и от длины поста',k&&k.p.by==='post'&&(k.p.aggs||[]).some(a=>a.col==='sw1')&&(k.p.aggs||[]).some(a=>a.col==='len'),'«Одна строка — это»: один пост. Через «+ посчитать» добавь два столбца «последнее».'));
  s.push(chainStep(G,t,k,'div','«Деление»: секунды на посте ÷ длину поста',k&&sw(k.p.a)&&len(k.p.b),'Слева секундомер, справа длина. Иначе длинный пост всегда впереди.'));
  s.push(chainStep(G,t,k,'top','«Верхушка»: наверх «своё», оставить 5',k&&k.p.sort==='calc'&&+k.p.top===5,'Наверх те, у кого больше «своё». Сколько строк оставить: 5.'));
  s.push(chainStep(G,t,k,'give','«Выдать»: список постов',k&&k.p.out==='post'&&k.stage==='give','Выбери «список постов».'));
  s.push(showStep(G,k,'эти посты'));const hw=written(G,'hide',['post','sw1']),ht=hw&&S.tab&&S.tab[hw.t.id],pi=ht?ht.cols.indexOf('post'):-1,n=pi<0?0:new Set((ht.m[p.i]||[]).map(r=>r[pi]).filter(x=>x!==null)).size;s.push(step('Подожди, пока в таблице наберётся 20 постов этого человека',n>=20,`В таблице постов выбранного человека: ${n} из 20.`));return{steps:s,now:''};},
 t_twins(S,G){const need=['id','post'];const s=[writeStep(G,'like',need)];const w=written(G,'like',need),t=w&&w.t;
  const F=Tl.flat(G),of=n=>{const m=n&&from(F,n,'of');return m&&m.id;};
  const mine=t&&pickChain(G,t,n=>(n.p.where==='me:id')*2+(n.p.by==='post')+(n.p.out==='post')*(n.p.where==='me:id'));
  const mineOk=mine&&mine.p.where==='me:id'&&mine.p.by==='post'&&mine.p.out==='post';
  const who=t&&pickChain(G,t,n=>(n.p.where==='in:post')*8+(n.p.by==='id')+agg(n,'count')+(n.p.sort==='count')+(n.p.out==='id'));
  const whoIs=who&&who.p.where==='in:post'?who:null;const th=t&&pickChain(G,t,n=>(n.p.where==='in:id')*8+(n.p.by==='post')+agg(n,'count')+(n.p.sort==='count')+(n.p.out==='post'));
  const thIs=th&&th.p.where==='in:id'?th:null;
  const whoOk=whoIs&&mineOk&&of(whoIs)===mine.id&&whoIs.p.by==='id'&&agg(whoIs,'count')&&whoIs.p.sort==='count'&&whoIs.p.out==='id';
  const thOk=thIs&&whoOk&&of(thIs)===whoIs.id&&thIs.p.by==='post'&&thIs.p.out==='post'&&agg(thIs,'count')&&thIs.p.sort==='count';
  const chain=(n,text,ok,why)=>{const real=n&&G.nodes.find(m=>m.id===n.id);return step(text,ok,why,real||t,real?null:'pick');};
  s.push(chain(mine,'Цепочка 1, мои лайки: Отбор (этот человек) → Подсчёт (один пост) → Выдать (список постов)',mineOk,'Собери эти три блока по очереди кнопками «Что дальше?».'));
  s.push(chain(whoIs,'Цепочка 2, похожие люди: Отбор (посты из цепочки 1) → Подсчёт (один человек, сколько раз) → Верхушка (наверх «сколько раз», 6) → Выдать (список людей)',whoOk,!whoIs?'От той же таблицы поставь ещё один «Отбор» и выбери «только посты из …».':mineOk&&of(whoIs)!==mine.id?'В «Отборе» выбери список из конца цепочки 1.':'Проверь по очереди все четыре блока цепочки.'));
  s.push(chain(thIs,'Цепочка 3, их лайки: Отбор (люди из цепочки 2) → Подсчёт (один пост, сколько раз) → Верхушка (наверх «сколько раз») → Выдать (список постов)',thOk,!thIs?'Ещё один «Отбор» от той же таблицы: «только людей из …».':whoOk&&of(thIs)!==whoIs.id?'В «Отборе» выбери список из конца цепочки 2.':'Проверь по очереди все блоки цепочки.'));
  s.push(feedStep(G,thIs,'Подними посты из цепочки 3 в ленту'));return{steps:s,now:''};},
 t_new(S,G){const s=[writeStep(G,'like',['id','word']),writeStep(G,'show',['word'])];const a=written(G,'like',['id','word']),b=written(G,'show',['word']);
  const same=a&&b&&a.t===b.t;s.push(step('Это две разные таблицы',a&&b&&!same,same?'Лайки и показы пишутся в одну таблицу и перемешиваются. Для показов заведи новую.':'Сначала нужны обе записи.',b&&b.w));
  const F=Tl.flat(G),base=b&&!same&&pickChain(G,b.t,n=>(n.p.by==='word')+agg(n,'count'));
  const baseOk=base&&base.p.by==='word'&&agg(base,'count')&&!base.p.where;
  s.push(chainStep(G,b&&b.t,base,'group','«Слова у всех»: от таблицы показов «Подсчёт» — одна строка одно слово, сколько раз',baseOk,'«Одна строка — это»: одно слово. «+ посчитать»: сколько раз. «Отбор» тут не нужен.'));
  const k=a&&!same&&pickChain(G,a.t,n=>(n.p.where==='me:id')+(n.p.by==='word')+agg(n,'count')+!!n.p.a+!!n.p.sort+(n.p.out==='words'));
  s.push(chainStep(G,a&&a.t,k,'pick','«Мои слова»: от таблицы лайков «Отбор» — этот человек',k&&k.p.where==='me:id','Выбери «только этого человека».'));
  s.push(chainStep(G,a&&a.t,k,'group','«Подсчёт»: одно слово, сколько раз',k&&k.p.by==='word'&&agg(k,'count'),'«Одна строка — это»: одно слово. «+ посчитать»: сколько раз.'));
  const add=k&&from(F,k,'add');
  s.push(chainStep(G,a&&a.t,k,'div','Отсеять общие слова: мои разы ÷ разы у всех',!!(k&&add&&base&&add.id===base.id&&k.p.a==='count'&&k.p.b==='2.count'),'Из «Подсчёта» слов у всех веди оранжевый провод во «вторую таблицу» этого блока. Слева «сколько раз», справа «из второй: сколько раз».'));
  s.push(chainStep(G,a&&a.t,k,'top','«Верхушка»: наверх «своё», оставить 20, убрать редкое (меньше 8)',k&&k.p.sort==='calc'&&+k.p.min>=5&&+k.p.top<999,'Настрой все три списка. Если редкие слова оставить, наверх вылезут случайные.'));
  s.push(chainStep(G,a&&a.t,k,'give','«Выдать»: посты, где есть эти слова',k&&k.p.out==='words','Выбери «посты, где есть эти слова».'));
  s.push(feedStep(G,k,'Подними найденные посты в ленту'));return{steps:s,now:''};},
 t_tod(S,G){const need=['id','topic','tod'];return topicHelp(G,'like',need,'me:now','этого человека, в это же время суток');},
 t_site(S,G){return topicHelp(G,'site',['id','topic'],'me:id','только этого человека');},
 t_city(S,G){const s=[writeStep(G,'in',['id','city'])],w=written(G,'in',['id','city']),t=w&&w.t,k=t&&pickChain(G,t,n=>(n.p.where==='me:id')+(n.p.by==='city')+(n.p.out==='city'));
  s.push(chainStep(G,t,k,'pick','«Отбор»: записи только этого человека',k&&k.p.where==='me:id','Выбери «только этого человека».'));
  s.push(chainStep(G,t,k,'group','«Подсчёт»: одна строка — один город',k&&k.p.by==='city','«Одна строка — это»: один город.'));
  s.push(chainStep(G,t,k,'give','«Выдать»: город',k&&k.p.out==='city','Выбери «город».'));
  const m=k&&all(G,'match').find(n=>{const v=from(G,n,'sig');return v&&v.id===k.id;}),base=m&&from(G,m,'posts'),first=m&&all(G,'lists',n=>n.p.mode==='>'&&(from(G,n,'a')||{}).id===m.id)[0];
  s.push(step('Новое «Совпадение»: сравни с городом НЕ все посты, а ту подборку, что сейчас идёт в ленту',m&&base&&base.type!=='all','Во вход «посты» веди провод из того блока, который сейчас подключён к ленте. Во вход «с чем сравнить» веди город.',m,m?null:'match'));
  s.push(step('«Списки», режим «подряд»: сначала подходящие из города, потом вся подборка',!!(first&&base&&(from(G,first,'b')||{}).id===base.id&&goes(G,first)),'Первый список: выход «подходят». Второй список: прежняя подборка. Выход «Списков» веди в ленту.',first,first?null:'lists'));
  return{steps:s,now:''};},
 t_msg(S,G){const s=[writeStep(G,'msg',['id','word'])],w=written(G,'msg',['id','word']),t=w&&w.t;
  const base=t&&pickChain(G,t,n=>(!n.p.where)*2+(n.p.by==='word')+agg(n,'count')-!!n.p.out*3),baseOk=!!(base&&base.p.by==='word'&&agg(base,'count')&&!base.p.where);
  s.push(chainStep(G,t,base,'group','«Слова у всех»: от таблицы сообщений «Подсчёт» — одно слово, сколько раз. Без «Отбора»',baseOk,'«Одна строка — это»: одно слово. «+ посчитать»: сколько раз.'));
  const k=t&&pickChain(G,t,n=>(n.p.where==='me:id')*3+(n.p.by==='word')+!!n.p.a+!!n.p.sort+(n.p.out==='words')),add=k&&from(Tl.flat(G),k,'add');
  s.push(chainStep(G,t,k,'pick','Вторая цепочка от той же таблицы: «Отбор» — этот человек',k&&k.p.where==='me:id','Выбери «только этого человека».'));
  s.push(chainStep(G,t,k,'group','«Подсчёт»: одно слово, сколько раз',k&&k.p.by==='word'&&agg(k,'count'),'«Одна строка — это»: одно слово. «+ посчитать»: сколько раз.'));
  s.push(chainStep(G,t,k,'div','«Деление»: мои разы ÷ разы у всех',!!(k&&add&&base&&add.id===base.id&&k.p.a==='count'&&k.p.b==='2.count'),'«Слова у всех» веди во «вторую таблицу». Слева «сколько раз», справа «из второй: сколько раз».'));
  s.push(chainStep(G,t,k,'top','«Верхушка»: наверх «своё», оставить 40, убрать редкое (меньше 8)',k&&k.p.sort==='calc'&&+k.p.min>=5&&+k.p.top>=20&&+k.p.top<999,'Настрой все три списка.'));
  s.push(chainStep(G,t,k,'give','«Выдать»: посты, где есть эти слова',k&&k.p.out==='words','Выбери «посты, где есть эти слова».'));
  s.push(feedStep(G,k,'Добавь найденные посты в ленту'));return{steps:s,now:''};},
 t_voice(S,G){const s=[writeStep(G,'say',['id','topic'])],w=written(G,'say',['id','topic']),t=w&&w.t;
  const base=t&&pickChain(G,t,n=>(!n.p.where)*2+(n.p.by==='topic')+agg(n,'count')-!!n.p.out*3),baseOk=!!(base&&base.p.by==='topic'&&agg(base,'count')&&!base.p.where);
  s.push(chainStep(G,t,base,'group','«Что слышно у всех»: «Подсчёт» — одна тема, сколько раз. Без «Отбора»',baseOk,'«Одна строка — это»: одна тема. «+ посчитать»: сколько раз.'));
  const k=t&&pickChain(G,t,n=>(n.p.where==='me:id')*3+(n.p.by==='topic')+!!n.p.a+!!n.p.sort+(n.p.out==='topic')),add=k&&from(Tl.flat(G),k,'add');
  s.push(chainStep(G,t,k,'pick','Вторая цепочка от той же таблицы: «Отбор» — этот человек',k&&k.p.where==='me:id','Выбери «только этого человека».'));
  s.push(chainStep(G,t,k,'group','«Подсчёт»: одна тема, сколько раз',k&&k.p.by==='topic'&&agg(k,'count'),'«Одна строка — это»: одна тема.'));
  s.push(chainStep(G,t,k,'div','«Деление»: мои разы ÷ разы у всех',!!(k&&add&&base&&add.id===base.id&&k.p.a==='count'&&k.p.b==='2.count'),'«Что слышно у всех» веди во «вторую таблицу». Слева «сколько раз», справа «из второй: сколько раз».'));
  s.push(chainStep(G,t,k,'top','«Верхушка»: наверх «своё», оставить 1',k&&k.p.sort==='calc'&&+k.p.top===1,'Наверх «своё», одна строка.'));
  s.push(chainStep(G,t,k,'give','«Выдать»: темы',k&&k.p.out==='topic','Выбери «темы».'));
  s.push(feedStep(G,k,'Добавь эти посты в ленту'));return{steps:s,now:''};},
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
