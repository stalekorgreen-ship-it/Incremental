// Карты Вальдии: страна и 15 городов. Всё строится из постоянных зёрен: один и тот же код даёт одни и те же улицы и адреса.
// Координаты города — метры от центра, x вправо, y вниз. Все названия вымышленные.
(function(root){
const rng=seed=>{let a=seed>>>0;return()=>{a=(a+0x6D2B79F5)>>>0;let t=a;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return((t^(t>>>14))>>>0)/4294967296;};};
// страна: поле 1000×700
const CITIES=[
 {id:'valdograd',name:'Вальдоград',pop:1400,x:500,y:330,seed:11,river:1,air:'Центральный',note:'столица'},
 {id:'ozersk',name:'Озёрск-Новый',pop:420,x:330,y:240,seed:23,lake:1,river:1,air:'Озёрный',game:0},
 {id:'belogorye',name:'Белогорье',pop:260,x:700,y:470,seed:37,hills:1,river:1,game:1},
 {id:'port',name:'Ясный Порт',pop:610,x:150,y:420,seed:41,sea:'w',air:'Приморский',game:2},
 {id:'brod',name:'Каменный Брод',pop:190,x:560,y:190,seed:53,river:2,game:3},
 {id:'prichal',name:'Северный Причал',pop:330,x:250,y:95,seed:61,sea:'n',air:'Северный'},
 {id:'yar',name:'Рыжий Яр',pop:150,x:760,y:150,seed:71,river:1},
 {id:'medno',name:'Медногорье',pop:480,x:860,y:340,seed:83,hills:1,air:'Горный'},
 {id:'lipa',name:'Липовый Стан',pop:120,x:390,y:420,seed:97},
 {id:'zaton',name:'Сосновый Затон',pop:140,x:620,y:90,seed:101,lake:1},
 {id:'kluchi',name:'Верхние Ключи',pop:95,x:840,y:580,seed:113,hills:1},
 {id:'uzel',name:'Степной Узел',pop:540,x:540,y:520,seed:127,air:'Степной',junction:1},
 {id:'zavod',name:'Тихая Заводь',pop:80,x:300,y:560,seed:131,river:1},
 {id:'gorki',name:'Лисьи Горки',pop:210,x:700,y:290,seed:139,hills:1},
 {id:'stvor',name:'Дальний Створ',pop:370,x:150,y:250,seed:149,sea:'w',air:'Западный'}];
const BYID=Object.fromEntries(CITIES.map(c=>[c.id,c]));
const RAIL=[['valdograd','ozersk'],['valdograd','brod'],['valdograd','uzel'],['valdograd','gorki'],['ozersk','prichal'],['ozersk','stvor'],['stvor','port'],['port','zavod'],['zavod','uzel'],['uzel','belogorye'],['belogorye','kluchi'],['gorki','medno'],['gorki','yar'],['yar','zaton'],['zaton','brod'],['lipa','valdograd'],['lipa','port'],['medno','belogorye']];
const ROADS=[...RAIL,['valdograd','yar'],['prichal','zaton'],['lipa','uzel'],['ozersk','brod'],['stvor','prichal'],['kluchi','medno']];
const COAST=[[2600,-900],[2600,1700],[185,1700],[185,700],[205,640],[150,590],[160,520],[105,470],[135,420],[90,360],[128,300],[110,250],[140,190],[105,140],[170,100],[250,80],[310,45],[400,62],[470,25],[485,-900]];
const FLIGHTS=CITIES.filter(c=>c.air&&c.id!=='valdograd').map(c=>['valdograd',c.id]).concat([['port','prichal'],['medno','uzel']]);

const NAMES=('Садовая|Лесная|Полевая|Школьная|Заводская|Речная|Луговая|Молодёжная|Центральная|Советская|Новая|Зелёная|Набережная|Вокзальная|Почтовая|Рабочая|Парковая|Солнечная|Мирная|Южная|Северная|Восточная|Западная|Первомайская|Строителей|Энтузиастов|Космонавтов|Горная|Озёрная|Берёзовая|Сосновая|Кленовая|Липовая|Рябиновая|Вишнёвая|Яблоневая|Каштановая|Тополиная|Цветочная|Мельничная|Кузнечная|Гончарная|Ткацкая|Литейная|Слесарная|Столярная|Пекарская|Аптечная|Банковская|Торговая|Ярмарочная|Соборная|Базарная|Пожарная|Телеграфная|Типографская|Фабричная|Депутатская|Учительская|Студенческая|Пионерская|Спортивная|Театральная|Музейная|Библиотечная|Больничная|Санаторная|Дачная|Огородная|Овражная|Холмистая|Каменная|Песчаная|Глинистая|Родниковая|Ключевая|Ручейная|Прудовая|Болотная|Камышовая|Ивовая|Ольховая|Дубовая|Еловая|Кедровая|Ясеневая|Осиновая|Малиновая|Смородиновая|Черёмуховая|Сиреневая|Васильковая|Ромашковая|Полынная|Клеверная|Звёздная|Лунная|Радужная|Туманная|Ветреная|Снежная|Весенняя|Летняя|Осенняя|Зимняя|Утренняя|Вечерняя|Рассветная|Дальняя|Ближняя|Крайняя|Верхняя|Нижняя|Средняя|Старая|Широкая|Узкая|Прямая|Кривая|Тихая|Светлая|Ясная|Красная|Синяя|Белая|Рыжая|Золотая|Серебряная|Медная|Стальная|Железнодорожная|Машинистов|Путейцев|Связистов|Монтажников|Нефтяников|Шахтёров|Лётчиков|Моряков|Рыбаков|Пограничников|Геологов|Химиков|Физиков|Врачей|Поэтов|Художников|Композиторов|Садоводов|Пчеловодов|Мичурина|Ломоносова|Менделеева|Попова|Жуковского|Циолковского|Павлова|Сеченова|Пирогова|Лобачевского|Кулибина|Ползунова|Яблочкова|Вавилова|Тимирязева|Докучаева|Обручева|Пржевальского|Крузенштерна|Беринга').split('|');
const AVE=['проспект Победы','проспект Мира','Главный проспект','проспект Труда','Заречный проспект','Вокзальный проспект','проспект Науки','Южное шоссе','Северное шоссе','Объездное шоссе','Аэропортовское шоссе','проспект Связи'];
const DISTRICT_NAMES=['Центр','Заречный','Сортировка','Южный','Северный','Фабричный','Лесной','Новостройки','Старый город','Восточный','Вокзальный','Университетский'];
const CAFE=['Ромашка','Уют','Минутка','Встреча','Лакомка','Огонёк','Причал','Берёзка','Сказка','Вечер','Дружба','Парус'];
const POI={school:['🏫','Школа'],hospital:['🏥','Больница'],clinic:['⚕','Поликлиника'],pharmacy:['✚','Аптека'],post:['✉','Почта'],police:['★','Отделение милиции'],library:['📖','Библиотека'],cafe:['☕','Кафе'],shop:['🛒','Магазин'],market:['⚖','Рынок'],cinema:['🎞','Кинотеатр'],hotel:['🛏','Гостиница'],bank:['₽','Сберкасса'],sport:['⚽','Спортзал'],netcafe:['🖥','Интернет-клуб'],theatre:['🎭','Театр'],photo:['📷','Фотоателье'],repair:['🔧','Ремонт техники'],station:['🚉','Вокзал'],airport:['✈','Аэропорт']};

const len=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
const lineLen=p=>{let s=0;for(let i=1;i<p.length;i++)s+=len(p[i-1],p[i]);return s;};
function along(p,d){for(let i=1;i<p.length;i++){const l=len(p[i-1],p[i]);if(d<=l||i===p.length-1){const k=l?Math.min(1,d/l):0,a=p[i-1],b=p[i];return{x:a[0]+(b[0]-a[0])*k,y:a[1]+(b[1]-a[1])*k,ang:Math.atan2(b[1]-a[1],b[0]-a[0])};}d-=l;}}
function segDist(x,y,a,b){const dx=b[0]-a[0],dy=b[1]-a[1],l=dx*dx+dy*dy,t=l?Math.max(0,Math.min(1,((x-a[0])*dx+(y-a[1])*dy)/l)):0;return Math.hypot(x-a[0]-t*dx,y-a[1]-t*dy);}
const lineDist=(x,y,p)=>{let m=1e9;for(let i=1;i<p.length;i++)m=Math.min(m,segDist(x,y,p[i-1],p[i]));return m;};
function inPoly(x,y,p){let c=false;for(let i=0,j=p.length-1;i<p.length;j=i++){const a=p[i],b=p[j];if((a[1]>y)!==(b[1]>y)&&x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0])c=!c;}return c;}
function blob(r,cx,cy,rad,n=18,wob=.28){const p=[],ph=r()*6.28,ph2=r()*6.28;for(let i=0;i<n;i++){const a=i/n*6.2832,k=1+wob*.6*Math.sin(a*2+ph)+wob*.4*Math.sin(a*5+ph2)+(r()-.5)*wob*.35;p.push([cx+Math.cos(a)*rad*k,cy+Math.sin(a)*rad*k]);}return p;}
function wander(r,from,to,steps,amp){const p=[],dx=to[0]-from[0],dy=to[1]-from[1],L=Math.hypot(dx,dy)||1,nx=-dy/L,ny=dx/L,ph=r()*6.28,f=1+r()*1.6;for(let i=0;i<=steps;i++){const t=i/steps,o=Math.sin(t*6.28*f+ph)*amp*Math.sin(Math.PI*Math.min(1,t*1.4+.15))+(r()-.5)*amp*.25;p.push([from[0]+dx*t+nx*o,from[1]+dy*t+ny*o]);}return p;}

const cache={};
function city(id){if(cache[id])return cache[id];const meta=BYID[id];if(!meta)return null;const r=rng(meta.seed*7919),R=Math.round(1300+Math.sqrt(meta.pop)*95),C={...meta,R,water:[],rivers:[],parks:[],hills:[],rails:[],yards:[],streets:[],houses:[],pois:[],districts:[],airport:null,roads:[]};
 const edge=(a,k=1.5)=>[Math.cos(a)*R*k,Math.sin(a)*R*k];
 C.border=blob(r,0,0,R,26,.22);
 // вода
 let lakeA=null;
 if(meta.sea){const west=meta.sea==='w',off=R*.5,pts=[];for(let i=0;i<=24;i++){const t=-1.7+i/24*3.4,w=Math.sin(i*.9+r())*R*.045+(r()-.5)*R*.04;pts.push(west?[-off+w,t*R]:[t*R,-off+w]);}pts.push(west?[-R*2,R*1.7]:[R*1.7,-R*2],west?[-R*2,-R*1.7]:[-R*1.7,-R*2]);C.water.push({name:meta.name==='Ясный Порт'?'Ясный залив':'Холодное море',poly:pts});}
 if(meta.lake){const a=r()*6.28;lakeA=a;const cx=Math.cos(a)*R*.56,cy=Math.sin(a)*R*.56;C.water.push({name:id==='ozersk'?'озеро Зеркальное':'озеро Круглое',poly:blob(r,cx,cy,R*.24,22,.3),cx,cy});}
 if(meta.river){const a=meta.sea?(meta.sea==='w'?0:1.57):r()*3.14,off=(.14+r()*.14)*R*(r()<.5?1:-1),n=[-Math.sin(a)*off,Math.cos(a)*off],from=edge(a+3.1416,1.55),to=edge(a,1.55);from[0]+=n[0];from[1]+=n[1];to[0]+=n[0];to[1]+=n[1];
  C.rivers.push({name:['река Светлая','река Каменка','река Ольшанка','река Быстрая'][meta.seed%4],line:wander(r,from,to,46,R*.11),w:meta.river===2?70:Math.round(70+r()*110),ang:a,off:n});}
 const wet=(x,y,m=0)=>C.water.some(w=>inPoly(x,y,w.poly)||(m&&lineDist(x,y,[...w.poly,w.poly[0]])<m))||C.rivers.some(v=>lineDist(x,y,v.line)<v.w/2+m);
 const dry=(x,y,tries=40)=>{let k=0,px=x,py=y;while(wet(px,py,90)&&k<tries){k++;const a=k*2.4,d=60*k;px=x+Math.cos(a)*d;py=y+Math.sin(a)*d;}return[px,py];};
 // центр
 const center=dry(0,0);C.center=center;
 // железная дорога: через город мимо центра
 const ra=(lakeA!==null?lakeA+1.5708:C.rivers[0]?C.rivers[0].ang+1.15+r()*.4:meta.sea?(meta.sea==='w'?1.5:0.08):r()*3.14),sd=lakeA!==null?lakeA+3.1416:ra+1.57,st=dry(center[0]+Math.cos(sd)*520,center[1]+Math.sin(sd)*520);
 const rend=s=>{const a=ra+(s<0?3.1416:0)+(r()-.5)*.35;let p=[st[0]+Math.cos(a)*R*1.7,st[1]+Math.sin(a)*R*1.7];return p;};
 const A=rend(-1),B=rend(1),main=[...wander(r,A,st,18,R*.04).slice(0,-1),...wander(r,st,B,18,R*.04)];C.rails.push({line:main,name:'главный путь'});C.station=st;
 if(meta.junction||meta.pop>350){const a=ra+1.2+r()*.5;C.rails.push({line:wander(r,st,[st[0]+Math.cos(a)*R*1.7,st[1]+Math.sin(a)*R*1.7],22,R*.05),name:'боковая ветка'});}
 const stand=p=>C.water.some(w=>inPoly(p[0],p[1],w.poly)),ashore=l=>{let c=l.length;for(let i=0;i<l.length;i++)if(stand(l[i])){c=i;break;}return l.slice(0,c);};
 if(C.water.length){const mid=main.reduce((b,p,i)=>len(p,st)<len(main[b],st)?i:b,0),head=ashore(main.slice(0,mid+1).reverse()).reverse(),tail=ashore(main.slice(mid));main.length=0;main.push(...head.slice(0,-1),...tail);C.rails.forEach(l=>{if(l.name==='боковая ветка'){let cut=ashore(l.line);if(cut.length<12){const q=l.line.map(p=>[2*st[0]-p[0],2*st[1]-p[1]]);cut=ashore(q);}l.line=cut;}});C.rails=C.rails.filter(l=>l.line.length>1);}
 // сортировочная станция вдоль главного пути
 let yp=null;for(const k of[.74,.26,.8,.2,.68,.32,.62,.38]){const q=along(main,lineLen(main)*k);if(!wet(q.x,q.y,220)&&Math.hypot(q.x,q.y)<R*.95){yp=q;break;}}if(!yp)yp=along(main,lineLen(main)*.7);
 for(let i=-4;i<=4;i++){if(!i)continue;const o=i*17,l=330-Math.abs(i)*38,ux=Math.cos(yp.ang),uy=Math.sin(yp.ang),px=yp.x-uy*o,py=yp.y+ux*o;C.yards.push([[px-ux*l,py-uy*l],[px+ux*l,py+uy*l]]);}C.yard=[yp.x,yp.y];
 // аэропорт за городом, подальше от воды
 if(meta.air){let best=null;for(let k=0;k<40;k++){const a=r()*6.28,p=[Math.cos(a)*R*1.28,Math.sin(a)*R*1.28],rw=r()*3.14;let ok=true;for(let t=.1;t<1;t+=.05){const x=center[0]+(p[0]-center[0])*t,y=center[1]+(p[1]-center[1])*t;if(C.water.some(w=>inPoly(x,y,w.poly)))ok=false;}for(let t=-1;t<=1;t+=.1){const x=p[0]+Math.cos(rw)*1000*t,y=p[1]+Math.sin(rw)*1000*t;if(wet(x,y,260)||C.rails.some(l=>lineDist(x,y,l.line)<330)){ok=false;break;}}if(ok){best={p,rw};break;}}if(!best)best={p:[R*1.45,-R*1.1],rw:.4};
  const{p,rw}=best,u=[Math.cos(rw),Math.sin(rw)],v=[-u[1],u[0]],side=(v[0]*-p[0]+v[1]*-p[1])>0?1:-1,at=(a,b)=>[p[0]+u[0]*a+v[0]*b*side,p[1]+u[1]*a+v[1]*b*side];
  C.airport={name:'Аэропорт «'+meta.air+'»',code:('В'+meta.air.slice(0,2)).toUpperCase(),area:[at(-1150,-200),at(1150,-200),at(1150,560),at(-1150,560)],runways:[[at(-1000,0),at(1000,0)],...(meta.pop>900?[[at(-900,-120),at(900,-120)]]:[])],taxi:[[at(-800,0),at(-500,150),at(500,150),at(800,0)]],apron:[at(-420,150),at(420,150),at(420,300),at(-420,300)],terminal:[at(-200,330),at(200,330),at(200,420),at(-200,420)],planes:[at(-300,225),at(-100,225),at(100,225),at(300,225)],gate:at(0,470),ang:rw};
  C.roads.push({name:'Аэропортовское шоссе',line:wander(r,center,C.airport.gate,24,R*.035),w:2});}
 const inAir=(x,y)=>C.airport&&inPoly(x,y,C.airport.area);
 // районы
 const nd=Math.max(4,Math.min(11,Math.round(3+Math.sqrt(meta.pop)/4)));
 const place=(name,x,y)=>{const p=dry(x,y);C.districts.push({name,x:p[0],y:p[1]});};
 place('Центр',center[0],center[1]);
 if(C.rivers[0]){const v=C.rivers[0],m=along(v.line,lineLen(v.line)/2),s=Math.sign(-Math.sin(m.ang)*(center[0]-m.x)+Math.cos(m.ang)*(center[1]-m.y))||1;place('Заречный',m.x+Math.sin(m.ang)*s*R*.36,m.y-Math.cos(m.ang)*s*R*.36);}else place('Заречный',-st[0]*.9+R*.35,-st[1]*.9-R*.2);
 place('Сортировка',yp.x+Math.sin(yp.ang)*260,yp.y-Math.cos(yp.ang)*260);{let bx=0,by=R*.62,bd=-1;for(let k=0;k<9;k++){const x=(k-4)*R*.16,y=R*(meta.sea==='n'?.74:.62),m=Math.min(...C.districts.map(z=>Math.hypot(z.x-x,z.y-y)))-Math.abs(x)*.2;if(m>bd&&!wet(x,y,120)){bd=m;bx=x;by=y;}}place('Южный',bx,by);}
 for(let i=4;i<nd;i++){let bp=null,bd=-1;for(let k=0;k<30;k++){const a=r()*6.28,d=R*(.35+r()*.48),x=Math.cos(a)*d,y=Math.sin(a)*d;if(wet(x,y,150))continue;const m=Math.min(...C.districts.map(z=>Math.hypot(z.x-x,z.y-y)));if(m>bd){bd=m;bp=[x,y];}}if(bp)place(DISTRICT_NAMES[i],bp[0],bp[1]);}
 const districtAt=(x,y)=>{let b=0,m=1e12;C.districts.forEach((d,i)=>{const v=(d.x-x)**2+(d.y-y)**2;if(v<m){m=v;b=i;}});return b;};C.districtAt=(x,y)=>C.districts[districtAt(x,y)].name;
 // парки и холмы
 const parkNames=['парк «Юность»','Центральный парк','сквер Строителей','Берёзовая роща','парк Победы','Ботанический сад','сквер у фонтана','Сосновый бор','Лесопарк','сквер Учителей','Яблоневый сад','парк Железнодорожников'];
 const np=4+Math.round(Math.sqrt(meta.pop)/5);
 for(let i=0,k=0;i<np&&k<200;k++){const a=r()*6.28,d=i?R*(.18+r()*.75):230,x=center[0]*(i?0:1)+Math.cos(a)*d,y=center[1]*(i?0:1)+Math.sin(a)*d,big=r()<.16,rad=big?R*(.1+r()*.07):90+r()*150;if(wet(x,y,rad*.7)||inAir(x,y)||lineDist(x,y,main)<rad+80||Math.hypot(x-yp.x,y-yp.y)<rad+420||C.parks.some(q=>Math.hypot(q.x-x,q.y-y)<rad+q.rad+60))continue;C.parks.push({name:parkNames[i%parkNames.length]+(i>=parkNames.length?' II':''),x,y,rad,poly:blob(r,x,y,rad,14,.24)});i++;}
 if(meta.hills)for(let i=0;i<5;i++){const a=r()*6.28,d=R*(.95+r()*.5),x=Math.cos(a)*d,y=Math.sin(a)*d;if(!wet(x,y,200)&&!inAir(x,y))C.hills.push({x,y,rad:R*(.14+r()*.16)});}
 const inPark=(x,y)=>C.parks.some(q=>Math.hypot(q.x-x,q.y-y)<q.rad*1.45&&inPoly(x,y,q.poly));
 const inYard=(x,y)=>C.yards.some(l=>lineDist(x,y,l)<45);
 // проспекты
 const pool=NAMES.slice();for(let i=pool.length-1;i>0;i--){const j=r()*(i+1)|0;[pool[i],pool[j]]=[pool[j],pool[i]];}
 // названия, которые уже есть на сайтах, обязаны быть на карте
 if(id==='ozersk'){pool.splice(pool.indexOf('Типографская'),1);pool.unshift('Типографская');}
 const na=4+Math.min(4,meta.pop/150|0),a0=r()*6.28;for(let i=0;i<na;i++){const a=a0+i/na*6.283+(r()-.5)*.35,end=[Math.cos(a)*R*1.3,Math.sin(a)*R*1.3];const line=wander(r,center,end,26,R*.05);let cut=line.length;for(let k=1;k<line.length;k++){const[x,y]=line[k];if(C.water.some(w=>inPoly(x,y,w.poly))){cut=k;break;}}if(cut>5)C.roads.push({name:AVE[i],line:line.slice(0,cut),w:2});}
 if(meta.pop>250){const ring=[];for(let i=0;i<=44;i++){const a=i/44*6.2832,x=Math.cos(a)*R*.55,y=Math.sin(a)*R*.55;ring.push([x,y]);}let part=[],parts=[];for(const q of ring){if(C.water.some(w=>inPoly(q[0],q[1],w.poly))||inAir(q[0],q[1])){if(part.length>3)parts.push(part);part=[];}else part.push(q);}if(part.length>3)parts.push(part);parts.forEach(l=>C.roads.push({name:'Кольцевая улица',line:l,w:2}));}
 if(C.airport)C.roads=C.roads.map(a=>{if(a.name==='Аэропортовское шоссе')return a;let c=a.line.findIndex(p=>inAir(p[0],p[1]));return c<0?a:{...a,line:a.line.slice(0,c)};}).filter(a=>a.line.length>4);
 C.roads.forEach(a=>C.streets.push({name:a.name,line:a.line,w:2}));
 // сетка улиц: у каждого района свой угол и шаг
 let ni=0;const nextName=()=>{const n=pool[ni%pool.length],k=ni/pool.length|0;ni++;const t=/(ая|яя)$/.test(n)?n+' улица':'улица '+n;return k?(k===1?'Малая ':'2-я ')+t:t;};
 C.districts.forEach((d,di)=>{const ang=di===0?r()*.5:r()*1.57,gap=di===0?135:150+r()*70,gap2=gap*(1.15+r()*.5);
  for(const[axis,g]of[[ang,gap],[ang+1.5708,gap2]]){const u=[Math.cos(axis),Math.sin(axis)],v=[-u[1],u[0]],span=R*1.25,base=d.x*v[0]+d.y*v[1];
   for(let o=base-Math.ceil(span/g)*g;o<=base+span;o+=g){let run=[];const flush=()=>{if(run.length>6){const line=[run[0],run[run.length>>1],run[run.length-1]];C.streets.push({name:null,line,w:1,district:d.name});}run=[];};
    const mid=d.x*u[0]+d.y*u[1];for(let s=mid-span;s<=mid+span;s+=30){const x=u[0]*s+v[0]*o,y=u[1]*s+v[1]*o;if(inPoly(x,y,C.border)&&districtAt(x,y)===di&&!wet(x,y,30)&&!inPark(x,y)&&!inAir(x,y)&&!inYard(x,y))run.push([x,y]);else flush();}flush();}}});
 // имена раздаются от центра к краю: в центре самые «городские»
 C.streets.filter(s=>!s.name).sort((a,b)=>Math.hypot(...a.line[1])-Math.hypot(...b.line[1])).forEach(s=>s.name=nextName());
 // дома по обеим сторонам улиц; номера: нечётные слева, чётные справа
 const cell=60,grid=new Map(),key=(x,y)=>(x/cell|0)+':'+(y/cell|0);
 const free=(x,y,rad)=>{for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)for(const h of grid.get(key(x+i*cell,y+j*cell))||[])if(Math.hypot(h.x-x,h.y-y)<rad)return false;return true;};
 const sgrid=new Map();C.streets.forEach((s,si)=>{const L=lineLen(s.line);for(let d=0;d<=L;d+=40){const q=along(s.line,d),k=key(q.x,q.y);(sgrid.get(k)||sgrid.set(k,[]).get(k)).push(si);}});
 const nearOther=(x,y,si)=>{for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)for(const t of sgrid.get(key(x+i*cell,y+j*cell))||[])if(t!==si&&lineDist(x,y,C.streets[t].line)<(C.streets[t].w===2?27:19))return true;return false;};
 const used={};C.streets.forEach((s,si)=>{const L=lineLen(s.line),num=used[s.name]||(used[s.name]=[1,2]),center_=Math.hypot(s.line[0][0],s.line[0][1])<R*.4;
  for(let d=22;d<L-12;d+=34){const q=along(s.line,d),nx=-Math.sin(q.ang),ny=Math.cos(q.ang);for(const side of[0,1]){const off=(s.w===2?34:25)*(side?1:-1),x=q.x+nx*off,y=q.y+ny*off;if(wet(x,y,14)||inPark(x,y)||inAir(x,y)||inYard(x,y)||nearOther(x,y,si)||!free(x,y,23)||C.rails.some(l=>lineDist(x,y,l.line)<28))continue;
    const private_=Math.hypot(x,y)>R*.68,h={x,y,a:q.ang,w:private_?12+r()*8:18+r()*12,h:private_?10+r()*5:12+r()*7,st:s.name,n:num[side],fl:private_?1+(r()*2|0):center_?3+(r()*6|0):5+(r()*8|0)};num[side]+=2;C.houses.push(h);const k=key(x,y);(grid.get(k)||grid.set(k,[]).get(k)).push(h);}}});
 // учреждения стоят в домах, поэтому у каждого есть адрес
 const taken=new Set(),pick=(test)=>{for(let k=0;k<400;k++){const i=r()*C.houses.length|0,h=C.houses[i];if(!taken.has(i)&&test(h)){taken.add(i);return h;}}return null;};
 const add=(type,name,h)=>{if(!h)return;h.poi=C.pois.length;C.pois.push({type,name,x:h.x,y:h.y,st:h.st,n:h.n});};
 const per={school:35,hospital:200,clinic:110,pharmacy:30,post:70,police:90,library:100,cafe:22,shop:18,market:180,cinema:150,hotel:90,bank:60,sport:80,netcafe:130,theatre:300,photo:140,repair:90};
 let sch=1,pol=1,clin=1;for(const[type,every]of Object.entries(per)){const k=Math.max(1,Math.min(40,Math.round(meta.pop/every)));for(let i=0;i<k;i++){const central=['theatre','hotel','cinema','bank'].includes(type)&&i<2,h=pick(h=>!central||Math.hypot(h.x-center[0],h.y-center[1])<R*.3);
   const name=type==='school'?'Школа № '+sch++:type==='police'?'Отделение милиции № '+pol++:type==='clinic'?'Поликлиника № '+clin++:type==='cafe'?'Кафе «'+CAFE[(i+meta.seed)%CAFE.length]+'»':type==='post'?'Почта, отделение '+(100000+meta.seed*100+i):POI[type][1];add(type,name,h);}}
 C.pois.push({type:'station',name:'Вокзал «'+meta.name+'-Пассажирский»',x:st[0],y:st[1]});C.pois.push({type:'station',name:'Станция «'+meta.name+'-Сортировочная»',x:yp.x,y:yp.y});
 if(C.airport){const t=C.airport.terminal;C.pois.push({type:'airport',name:C.airport.name,x:(t[0][0]+t[2][0])/2,y:(t[0][1]+t[2][1])/2});}
 return cache[id]=C;}

const norm=s=>String(s).toLowerCase().replace(/ё/g,'е').replace(/[«»".,]/g,' ').replace(/\b(ул|улица|д|дом)\b/g,' ').replace(/\s+/g,' ').trim();
const houseAddr=(C,h)=>h.st+', '+h.n;
// точка по адресу
function address(id,street,n){const C=city(id);return C&&C.houses.find(h=>norm(h.st)===norm(street)&&h.n===+n)||null;}
// поиск: «садовая 14», «аптека», «парк»
function find(id,q,limit=30){const C=city(id),s=norm(q);if(!C||!s)return[];const m=s.match(/^(.*?)\s+(\d+)$/),out=[];
 if(m){for(const h of C.houses){if(h.n===+m[2]&&norm(h.st).includes(m[1]))out.push({kind:'дом',name:houseAddr(C,h),x:h.x,y:h.y});if(out.length>=limit)return out;}if(out.length)return out;}
 for(const p of C.pois)if(norm(p.name+' '+POI[p.type][1]).includes(s))out.push({kind:POI[p.type][1],name:p.name,sub:p.st?p.st+', '+p.n:'',x:p.x,y:p.y});
 for(const d of C.districts)if(norm(d.name).includes(s))out.push({kind:'район',name:d.name,x:d.x,y:d.y});
 for(const p of C.parks)if(norm(p.name).includes(s))out.push({kind:'парк',name:p.name,x:p.x,y:p.y});
 for(const w of [...C.water,...C.rivers])if(norm(w.name).includes(s)){const q_=w.line?w.line[w.line.length>>1]:[w.cx||w.poly[12][0],w.cy||w.poly[12][1]];out.push({kind:'вода',name:w.name,x:q_[0],y:q_[1]});}
 const seen=new Set();for(const st of C.streets)if(!seen.has(st.name)&&norm(st.name).includes(s)){seen.add(st.name);const a=along(st.line,lineLen(st.line)/2);out.push({kind:'улица',name:st.name,sub:st.district||'',x:a.x,y:a.y,street:st.name});}
 return out.slice(0,limit);}
const API={CITIES,BYID,RAIL,ROADS,FLIGHTS,COAST,POI,city,find,address,houseAddr,norm,along,lineLen,lineDist,inPoly};
if(typeof module!=='undefined')module.exports=API;else root.VMap=API;})(typeof window!=='undefined'?window:globalThis);
