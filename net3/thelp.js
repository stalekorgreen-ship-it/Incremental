// объяснения к пяти испытаниям с приборами: что нужно, какой шаг следующий и почему сейчас не выходит
(function(root){
const T={
t_online:{want:'Для каждого человека узнай, сколько секунд обычно длится его заход, и положи это число ему в профиль.',ex:'Пример: Аня заходила 4 раза и сидела 40, 10, 20 и 50 секунд. В её профиле должно стоять <b>30</b>: (40+10+20+50) ÷ 4.'},
t_hold:{want:'Положи в профиль каждого 5 постов, которые он дочитал лучше всего.',ex:'Пример: на длинном посте (70 с на чтение) Аня провела 35 с, это <b>половина</b>. На коротком (32 с) провела 30 с, это <b>почти весь</b>. Короткий ей интереснее, хотя секунд меньше.'},
t_twins:{want:'Покажи человеку посты, которые отметили лайком люди, похожие на него.',ex:'Пример: Аня лайкнула посты 1 и 2. Борис тоже лайкал 1 и 2, а ещё пост 7. Значит, пост <b>7</b> стоит показать Ане.'},
t_new:{want:'Показывай людям свежие посты, у которых ещё нет лайков. Угадывать их надо по словам.',ex:'Пример: Аня часто лайкает посты со словами «кот» и «корм». Новый пост с этими словами ей подойдёт, хотя его никто не лайкал. Слово «это» есть почти везде и ни о чём не говорит.'},
t_themes:{want:'Собери три темы: три набора слов о трёх разных вещах. Каждой дай название и подключи к ленте.',ex:'Пример: выбираешь зацепку «кот». Рядом появляются «корм», «лоток», «хвост». Лишнее слово убираешь нажатием и называешь тему «Кошатники».'}};
const NAME={in:'человек зашёл',show:'пост появился',hide:'пост ушёл',like:'поставил лайк',out:'человек вышел'};
function make(M){
 const wires=(G,id,port)=>G.wires.filter(w=>w[2]===id&&(!port||w[3]===port));
 const from=(G,n,port)=>{const w=wires(G,n.id,port)[0];return w&&G.nodes.find(m=>m.id===w[0]);};
 const all=(G,type,f=()=>true)=>G.nodes.filter(n=>n.type===type&&f(n));
 const step=(text,ok,why,node,dock)=>({text,ok:!!ok,why,node:node&&node.id,dock});
 // секундомер или событие, а за ним таблица с нужной строкой
 const chain=(G,src,row)=>{for(const t of all(G,'table',t=>t.p.row===row)){const a=from(G,t,'rec');if(a&&src(a))return t;}return null;};
 const timer=(on,off)=>a=>a.type==='timer'&&a.p.on===on&&a.p.off===off,event=ev=>a=>a.type==='event'&&a.p.ev===ev;
 function timerStep(G,on,off,what){const ok=all(G,'timer',timer(on,off))[0],any=all(G,'timer').find(n=>!(n.p.on==='in'&&n.p.off==='out'))||all(G,'timer')[0];
  return step(`Поставь «Секундомер»: запустить «${NAME[on]}», остановить «${NAME[off]}»`,ok,!any?'Возьми «Секундомер» в нижней панели.':`Сейчас он мерит не ${what}.`,ok||any,'timer');}
 function tableStep(G,src,row,rowName,feeder){const t=chain(G,src,row),free=all(G,'table').find(n=>!n.p.row||!from(G,n,'rec'));
  return step(`Веди его в «Таблицу», строка «${rowName}»`,t,free?(!free.p.row?'У таблицы не выбрано, что считать строкой.':`Таблица пустая: протяни в неё зелёный провод от блока «${feeder}».`):'Нужна «Таблица»: зелёный провод в неё, строка выбрана.',t||free,'table');}
 const S_={
 t_online(S,G,p,R,who){const s=[timerStep(G,'in','out','весь заход'),tableStep(G,timer('in','out'),'person','человек','Секундомер')];const t=chain(G,timer('in','out'),'person');
  s.push(step('Таблица должна помнить все заходы, а не один',t&&t.p.how==='new',!t?'':t.p.how==='last'?'Сейчас каждый новый заход стирает прошлый. Из одного числа среднее не посчитать. Смотри «Пришло новое».':'Сейчас заходы складываются в одно число: это всё время вместе, а не обычный заход. Смотри «Пришло новое».',t));
  const k=t&&all(G,'take').find(n=>from(G,n,'tab')===t),any=k||all(G,'take')[0];const f=k&&k.p.fold;
  s.push(step('Достань из этой таблицы обычную длину захода («Взять из таблицы»)',f==='avg',!k?'Возьми «Взять из таблицы» и проведи в него оранжевый провод.':!f?'Выбери, как свернуть записи в одно число.':{last:'«Последнее» показывает только прошлый заход: он бывает и 5 с, и 100 с.',sum:'«Сумма» показывает всё время вместе. Оно растёт с каждым заходом.',count:'Это число заходов, а не секунды.',max:'Это самый долгий заход, а обычный короче.'}[f],any,'take'));
  const sh=all(G,'show').find(n=>from(G,n,'v')===k&&k);s.push(step('Покажи число «В профиль человека»',sh,'Проведи провод от «Взять» в блок «В профиль человека».',sh||all(G,'show')[0],'show'));
  const l=(t&&S.tab&&S.tab[t.id]&&S.tab[t.id].m[p.i])||[],n=Array.isArray(l)?l.length:0;s.push(step('Подожди, пока наберётся по 4 захода на человека',n>=4,`У выбранного человека записано ${n} из 4. Подожди или ускорь игру кнопкой «▶».`));
  let now='';if(t&&t.p.how==='new'&&n){const avg=Math.round(l.reduce((a,b)=>a+b,0)/n),v=sh&&R[sh.id]&&R[sh.id].in.v;now=`${who}: заходы ${l.slice(-6).join(', ')} с. Среднее здесь <b>${avg}</b>.${v&&v.values.length?` В профиле сейчас <b>${v.values[0]}</b>.`:''}`;}return{steps:s,now};},
 t_hold(S,G,p){const s=[timerStep(G,'show','hide','время на одном посте'),tableStep(G,timer('show','hide'),'pair','человек и пост','Секундомер')];const t=chain(G,timer('show','hide'),'pair');
  s.push(step('Если пост показали ещё раз, секунды не должны складываться',t&&t.p.how==='last','Выбери «Пришло новое: заменить». Иначе пост, показанный дважды, получит двойные секунды.',t));
  const k=t&&all(G,'take',n=>n.p.q==='mine'&&from(G,n,'tab')===t&&(n.p.ord==='r'||all(G,'show').some(h=>from(G,h,'v')===n)))[0]||t&&all(G,'take',n=>from(G,n,'tab')===t)[0];
  s.push(step('Возьми из неё посты этого человека',k&&k.p.q==='mine','Нужен «Взять из таблицы» от этой таблицы, «Что взять: посты из моих строк».',k,'take'));
  s.push(step('Наверху должны быть дочитанные, а не просто долгие',k&&k.p.ord==='r','Сейчас наверху посты, где больше секунд, а это в основном длинные. Вспомни пример: 35 с из 70 хуже, чем 30 с из 32. Смотри «Сначала».',k));
  s.push(step('Возьми 5 лучших',k&&+k.p.top===5,'В профиле должно быть ровно 5 постов.',k));
  const sh=k&&all(G,'show').find(n=>from(G,n,'v')===k);s.push(step('Покажи их «В профиль человека»',sh,'Проведи провод от этого «Взять» в «В профиль». Старый провод заменится сам.',sh||all(G,'show')[0],'show'));
  const n=Object.keys(p.hlog||{}).length;s.push(step('Подожди, пока человек увидит хотя бы 20 постов',n>=20,`Выбранный человек видел ${n} из 20.`));return{steps:s,now:''};},
 t_twins(S,G){const f=G.nodes.find(n=>n.type==='feed'),goes=n=>f&&n&&M.reaches(G,n.id,f.id);const t=chain(G,event('like'),'pair');
  const mine=t&&all(G,'take',n=>n.p.q==='mine'&&from(G,n,'tab')===t)[0];const who=t&&all(G,'take',n=>n.p.q==='who'&&from(G,n,'tab')===t)[0];const th=t&&all(G,'take',n=>n.p.q==='theirs'&&from(G,n,'tab')===t)[0];
  const ev=all(G,'event',n=>n.p.ev==='like')[0];
  return{now:'',steps:[step('Поставь «Событие телефона»: «поставил лайк»',ev,'Это новый блок в нижней панели.',ev||all(G,'event')[0],'event'),tableStep(G,event('like'),'pair','человек и пост','Событие телефона'),
   step('«Взять» №1: мои лайки',mine,'Новый «Взять» от этой таблицы: «посты из моих строк», взять «все».',mine||t,'take'),
   step('«Взять» №2: кто ещё лайкал эти посты',who&&from(G,who,'of')===mine&&mine,'Ещё один «Взять»: «кто отмечал эти посты». На вход «о ком / о чём» веди «Взять» №1.',who,'take'),
   step('«Взять» №3: что ещё лайкали эти люди',th&&from(G,th,'of')===who&&who,'Третий «Взять»: «что ещё отмечали эти люди». На вход «о ком / о чём» веди «Взять» №2.',th,'take'),
   step('Подними эти посты в ленту',goes(th),'«Все посты» → «Совпадение» (сравнить с «Взять» №3). Выход «подходят» смешай с остальной лентой блоком «Списки».',th,'match')]};},
 t_new(S,G){const f=G.nodes.find(n=>n.type==='feed'),goes=n=>f&&n&&M.reaches(G,n.id,f.id);const pw=chain(G,event('like'),'pword'),base=chain(G,event('show'),'word');
  const k=pw&&all(G,'take',n=>from(G,n,'tab')===pw)[0];
  return{now:'',steps:[step('Таблица «человек и слово»: какие слова он лайкает',pw,'Новая «Таблица», в неё провод от события «поставил лайк», строка «человек и слово».',all(G,'table',n=>!n.p.row)[0],'table'),
   step('Таблица «слово (у всех вместе)»: какие слова вообще бывают',base,'Нужно второе «Событие»: «пост появился». От него провод в новую «Таблицу» со строкой «слово (у всех вместе)».',all(G,'table',n=>!n.p.row)[0],'table'),
   step('«Взять» из таблицы «человек и слово»',k,'Он найдёт свежие посты с этими словами.',k,'take'),
   step('Отсей слова, которые есть у всех',k&&from(G,k,'base')===base&&base,'Посмотри на слова под блоком: там «это», «что». Вторую таблицу веди во вход «делить на слова у всех».',k),
   step('Подними найденные посты в ленту',goes(k),'Так же, как раньше: «Совпадение», потом «Списки» в режиме «смешать».',k,'match')]};},
 t_themes(S,G){const f=G.nodes.find(n=>n.type==='feed'),goes=n=>f&&M.reaches(G,n.id,f.id),L=all(G,'theme'),info=M.QUESTS.find(q=>q.id==='t_themes').info;
  const ready=L.filter(n=>n.p.seed&&n.p.name&&goes(n)),res=ready.map(n=>({n,i:info(S,G,n)})),good=res.filter(r=>r.i.n>=8&&r.i.pure>=.5),kinds=new Set(good.map(r=>r.i.topic)).size,bad=res.find(r=>!good.includes(r));
  return{now:res.map(r=>`«${String(r.n.p.name).replace(/</g,'')}»: из ${r.i.n} постов об одном ${Math.round(r.i.pure*r.i.n)} ${r.i.n>=8&&r.i.pure>=.5?'✓':'✗'}`).join('<br>'),steps:[
   step('Поставь «Тему по словам» и дай ей обе таблицы слов',L.some(n=>from(G,n,'tab')&&from(G,n,'base')),'Слова людей идут в верхний вход, слова у всех в нижний.',L[0],'theme'),
   step('Выбери слово-зацепку и придумай название',L.some(n=>n.p.seed&&n.p.name),'Если список зацепок пуст, записей ещё мало: подожди.',L[0]),
   step('Подключи тему к ленте',ready.length>=1,'Тема → «Совпадение» → «Списки» → лента.',L[0],'match'),
   step('Сделай три темы',ready.length>=3,`Готово ${ready.length} из 3.`,null,'theme'),
   step('Все три должны быть чистыми и о разном',kinds>=3,bad?`В теме «${bad.n.p.name}» посты о разном: убери чужие слова крестиком или смени зацепку.`:'Две темы об одном и том же: смени зацепку у одной.',bad&&bad.n)]};}};
 return(id,S,G,p,R,who)=>S_[id]?S_[id](S,G,p,R,who):null;}
const API={T,make};if(typeof module!=='undefined')module.exports=API;else root.THelp=API;})(typeof window!=='undefined'?window:globalThis);
