// окно карт: страна → город, поиск, карточка дома, линейка
(function(){
const M=window.VMap;
const C_={land:'#efeade',out:'#dfe6cf',water:'#a6c8e4',waterLine:'#7fabd0',park:'#c4dfa8',tree:'#8fbb74',hill:'#d9cfb2',block:'#d8d0c1',roof:['#cfc6b4','#c9c0b6','#d3c4b0','#c4c4bb'],roofLine:'#a79e8c',street:'#fff',case_:'#c3bba9',ave:'#ffe48a',aveCase:'#d9a93a',rail:'#4a4a52',air:'#dcdbe2',runway:'#77767f',text:'#454039',waterText:'#2f5f86',parkText:'#3d6b2c'};
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const km=m=>m<950?Math.round(m/10)*10+' м':(m/1000).toFixed(1).replace('.',',')+' км';
const mins=m=>m<60?Math.max(1,Math.round(m))+' мин':Math.floor(m/60)+' ч '+Math.round(m%60)+' мин';
function mount(root,startId){
 root.className='vmap';root.innerHTML=`<div class="vm-side"><h1><i></i>Карты Вальдии</h1><form class="vm-find"><input placeholder="улица 14, аптека, парк…" autocomplete="off"><button>Найти</button></form><div class="vm-tools"><button data-v="country">Вся страна</button><button data-v="ruler">📏 Линейка</button></div><select class="vm-city"></select><div class="vm-res"></div></div><div class="vm-map"><canvas></canvas><div class="vm-zoom"><button data-z="1.4">+</button><button data-z="0.714">−</button></div><div class="vm-card" hidden></div><div class="vm-scale"><span></span><u></u></div><div class="vm-hint"></div></div>`;
 const $=s=>root.querySelector(s),cv=$('canvas'),g=cv.getContext('2d'),box=$('.vm-map'),res=$('.vm-res'),card=$('.vm-card'),sel=$('.vm-city');
 let id=startId&&M.BYID[startId]?startId:null,C=null,view={x:500,y:350,z:1},mark=null,ruler=null,drag=null,W=0,H=0,raf=0,pin=[],touched=false;
 sel.innerHTML='<option value="">— страна Вальдия —</option>'+M.CITIES.map(c=>`<option value="${c.id}">${c.name}</option>`).join('');
 const sx=x=>(x-view.x)*view.z+W/2,sy=y=>(y-view.y)*view.z+H/2,wx=x=>(x-W/2)/view.z+view.x,wy=y=>(y-H/2)/view.z+view.y;
 function size(){const r={width:box.clientWidth,height:box.clientHeight},k=window.devicePixelRatio||1;if(!r.width)return false;W=r.width;H=r.height;cv.width=W*k;cv.height=H*k;cv.style.width=W+'px';cv.style.height=H+'px';g.setTransform(k,0,0,k,0,0);return true;}
 const redraw=()=>{if(!raf)raf=requestAnimationFrame(()=>{raf=0;draw();});};
 function open(next){id=next;C=id?M.city(id):null;sel.value=id||'';mark=null;ruler=ruler&&{pts:[]};card.hidden=true;$('.vm-find input').value='';
  if(!size())return;view=C?{x:C.center[0],y:C.center[1],z:Math.min(W,H)/(C.R*2.1)}:{x:500,y:350,z:Math.min(W/1040,H/740)};side();redraw();}
 function side(){if(!C){res.innerHTML='<p>15 крупных городов. Нажмите на город.</p>'+[...M.CITIES].sort((a,b)=>b.pop-a.pop).map(c=>`<button data-city="${c.id}"><b>${c.name}</b><small>${c.pop} тыс.${c.air?' · ✈':''}${c.note?' · '+c.note:''}</small></button>`).join('');return;}
  res.innerHTML=`<p><b>${esc(C.name)}</b>, ${C.pop} тыс. жителей.<br>Улиц: ${new Set(C.streets.map(s=>s.name)).size}. Районы:</p>`+C.districts.map((d,i)=>`<button data-go="${i}">${esc(d.name)}</button>`).join('')+(C.airport?`<p><button data-air="1">✈ ${esc(C.airport.name)}</button></p>`:'');}
 function focus(x,y,z){view.x=x;view.y=y;if(z)view.z=Math.max(view.z,z);redraw();}
 // ——— рисование
 const path=(p,close)=>{g.beginPath();p.forEach((q,i)=>i?g.lineTo(sx(q[0]),sy(q[1])):g.moveTo(sx(q[0]),sy(q[1])));if(close)g.closePath();};
 const poly=(p,fill,stroke,w=1)=>{path(p,true);g.fillStyle=fill;g.fill();if(stroke){g.strokeStyle=stroke;g.lineWidth=w;g.stroke();}};
 const line=(p,color,w,dash)=>{path(p);g.strokeStyle=color;g.lineWidth=w;g.lineJoin='round';g.lineCap=dash?'butt':'round';g.setLineDash(dash||[]);g.stroke();g.setLineDash([]);};
 let busy=[];
 function label(t,x,y,{size=11,color=C_.text,bold=false,italic=false,ang=0,force=false}={}){g.font=`${italic?'italic ':''}${bold?'bold ':''}${size}px Tahoma,"Segoe UI",sans-serif`;const w=g.measureText(t).width,hw=Math.abs(Math.cos(ang))*w/2+Math.abs(Math.sin(ang))*size/2+2,hh=Math.abs(Math.sin(ang))*w/2+Math.abs(Math.cos(ang))*size/2+1,b=[x-hw,y-hh,x+hw,y+hh];
  if(!force&&busy.some(o=>o[0]<b[2]&&o[2]>b[0]&&o[1]<b[3]&&o[3]>b[1]))return false;busy.push(b);g.save();g.translate(x,y);g.rotate(ang);g.textAlign='center';g.textBaseline='middle';g.lineWidth=3;g.strokeStyle='rgba(255,255,255,.9)';g.lineJoin='round';g.strokeText(t,0,0);g.fillStyle=color;g.fillText(t,0,0);g.restore();return true;}
 const rail=(l,w)=>{line(l,C_.rail,w);line(l,'#fff',Math.max(1,w-2),[7,7]);};
 function drawCountry(){g.fillStyle=C_.water;g.fillRect(0,0,W,H);poly(M.COAST,'#eae6d2',C_.waterLine,2);const z=view.z;
  for(const[x,y,rr]of[[760,470,90],[880,330,75],[830,600,70],[690,500,50],[720,260,45]]){g.fillStyle='rgba(176,160,116,.35)';g.beginPath();g.arc(sx(x),sy(y),rr*z,0,7);g.fill();for(let i=0;i<14;i++){const a=i*2.39,d=rr*.8*Math.sqrt((i+.5)/14),px=sx(x+Math.cos(a)*d),py=sy(y+Math.sin(a)*d);g.fillStyle='#b4a579';g.beginPath();g.moveTo(px-9*z,py+5*z);g.lineTo(px,py-8*z);g.lineTo(px+9*z,py+5*z);g.fill();}}
  for(const[x,y,rr]of[[420,250,55],[620,150,65],[420,500,55],[260,330,45]]){g.fillStyle='rgba(143,187,116,.4)';g.beginPath();g.ellipse(sx(x),sy(y),rr*z*1.3,rr*z*.8,.4,0,7);g.fill();}
  for(const r of[[[880,300],[760,330],[640,300],[560,360],[500,335],[410,390],[300,470],[180,500],[135,470]],[[600,170],[560,195],[470,170],[390,200],[330,245],[240,200],[140,185]],[[830,560],[700,560],[560,610],[420,590],[300,560],[190,600]]]){line(r,C_.waterLine,4);line(r,C_.water,2);}
  for(const[a,b]of M.ROADS){const p=M.BYID[a],q=M.BYID[b];line([[p.x,p.y],[(p.x+q.x)/2+(q.y-p.y)*.09,(p.y+q.y)/2-(q.x-p.x)*.09],[q.x,q.y]],C_.aveCase,4);line([[p.x,p.y],[(p.x+q.x)/2+(q.y-p.y)*.09,(p.y+q.y)/2-(q.x-p.x)*.09],[q.x,q.y]],C_.ave,2);}
  for(const[a,b]of M.RAIL){const p=M.BYID[a],q=M.BYID[b];rail([[p.x,p.y],[q.x,q.y]],4);}
  for(const[a,b]of M.FLIGHTS){const p=M.BYID[a],q=M.BYID[b];g.beginPath();g.moveTo(sx(p.x),sy(p.y));g.quadraticCurveTo(sx((p.x+q.x)/2),sy((p.y+q.y)/2-Math.abs(q.x-p.x)*.18-20),sx(q.x),sy(q.y));g.strokeStyle='rgba(60,80,150,.45)';g.lineWidth=1.3;g.setLineDash([4,5]);g.stroke();g.setLineDash([]);}
  label('Холодное море',sx(60),sy(60),{italic:true,color:C_.waterText,size:14});label('Ясный залив',sx(70),sy(520),{italic:true,color:C_.waterText,size:13});label('В А Л Ь Д И Я',sx(455),sy(645),{bold:true,size:Math.max(14,22*z),color:'#8d8468'});label('Каменный хребет',sx(840),sy(430),{italic:true,color:'#7a6c42'});
  for(const c of[...M.CITIES].sort((a,b)=>b.pop-a.pop)){const rr=3+Math.sqrt(c.pop)/6;g.beginPath();g.arc(sx(c.x),sy(c.y),rr,0,7);g.fillStyle=c.note?'#c0392b':'#fff';g.fill();g.lineWidth=2;g.strokeStyle='#333';g.stroke();label((c.air?'✈ ':'')+c.name,sx(c.x),sy(c.y)+rr+10,{bold:c.pop>400,size:c.pop>400?13:11,force:true});}
  scale(0);}
 function scale(z){const el=$('.vm-scale');if(!z){el.style.display='none';return;}el.style.display='';let m=50;for(const v of[50,100,200,500,1000,2000])if(v*z<=130)m=v;el.querySelector('span').textContent=km(m);el.querySelector('u').style.width=m*z+'px';}
 function draw(){if(!W&&!size())return;busy=[];g.clearRect(0,0,W,H);if(!C){drawCountry();return;}const z=view.z,x0=wx(-60),x1=wx(W+60),y0=wy(-60),y1=wy(H+60),seen=(x,y,m=0)=>x>x0-m&&x<x1+m&&y>y0-m&&y<y1+m;
  g.fillStyle=C_.out;g.fillRect(0,0,W,H);poly(C.border,C_.land);
  for(const h of C.hills){for(let k=3;k>0;k--){g.beginPath();g.arc(sx(h.x),sy(h.y),h.rad*z*k/3,0,7);g.fillStyle='rgba(168,146,96,.16)';g.fill();}if(seen(h.x,h.y))label('▲ гора '+['Лысая','Крутая','Сторожевая','Дальняя','Синяя'][C.hills.indexOf(h)],sx(h.x),sy(h.y),{italic:true,color:'#7a6c42'});}
  for(const p of C.parks){poly(p.poly,C_.park,C_.tree,1);if(z>.25){g.fillStyle=C_.tree;const rr=Math.max(1.2,5*z);for(let i=0;i<p.rad/4;i++){const a=i*2.39996,d=p.rad*.92*Math.sqrt((i+.5)/(p.rad/4)),x=p.x+Math.cos(a)*d,y=p.y+Math.sin(a)*d;if(seen(x,y)&&M.inPoly(x,y,p.poly)){g.beginPath();g.arc(sx(x),sy(y),rr,0,7);g.fill();}}}}
  for(const w of C.water)poly(w.poly,C_.water,C_.waterLine,2);
  for(const v of C.rivers){line(v.line,C_.waterLine,v.w*z+2);line(v.line,C_.water,Math.max(1,v.w*z));}
  if(C.airport){const a=C.airport;poly(a.area,C_.air,'#b4b2bf');for(const t of a.taxi)line(t,'#9c9ba5',Math.max(1,22*z));for(const rw of a.runways){line(rw,C_.runway,Math.max(2,55*z),[]);line(rw,'#fff',Math.max(.6,3*z),[Math.max(3,40*z),Math.max(3,30*z)]);}poly(a.apron,'#bcbbc4');poly(a.terminal,'#b58fb0','#7d5c79');if(z>.28){g.font=`${Math.max(9,60*z)}px sans-serif`;g.textAlign='center';g.textBaseline='middle';g.fillStyle='#333';for(const p of a.planes)g.fillText('✈',sx(p[0]),sy(p[1]));}}
  // улицы: сначала все обводки, потом заливки
  const vis=C.streets.filter(s=>s.line.some(p=>seen(p[0],p[1],600))),sw=s=>Math.max(s.w===2?2.2:.7,(s.w===2?26:13)*z);
  for(const s of vis)if(z>.14||s.w===2)line(s.line,s.w===2?C_.aveCase:C_.case_,sw(s)+2);
  for(const s of vis)if(s.w===1)line(s.line,C_.street,sw(s));for(const s of vis)if(s.w===2)line(s.line,C_.ave,sw(s));
  if(z>.33){for(const h of C.houses){if(!seen(h.x,h.y))continue;g.save();g.translate(sx(h.x),sy(h.y));g.rotate(h.a);g.fillStyle=C_.roof[(h.n+h.fl)%4];g.fillRect(-h.w*z/2,-h.h*z/2,h.w*z,h.h*z);if(z>.7){g.strokeStyle=C_.roofLine;g.lineWidth=1;g.strokeRect(-h.w*z/2,-h.h*z/2,h.w*z,h.h*z);}g.restore();}}
  else if(z>.14){g.fillStyle=C_.block;for(const h of C.houses)if(seen(h.x,h.y))g.fillRect(sx(h.x)-1,sy(h.y)-1,2,2);}
  // мосты там, где проспект идёт над рекой
  for(const v of C.rivers)for(const s of C.roads){for(let i=1;i<s.line.length;i++){const m=[(s.line[i][0]+s.line[i-1][0])/2,(s.line[i][1]+s.line[i-1][1])/2];if(M.lineDist(m[0],m[1],v.line)<v.w/2+60){line([s.line[i-1],s.line[i]],'#8d7a55',sw(s)+4);line([s.line[i-1],s.line[i]],C_.ave,sw(s));}}}
  for(const l of C.yards)rail(l,Math.max(1.5,7*z));for(const l of C.rails)rail(l.line,Math.max(3,11*z));
  // подписи по важности
  if(z<.5)for(const d of C.districts)label(d.name.toUpperCase(),sx(d.x),sy(d.y),{bold:true,size:z>.2?13:11,color:'#6a6152'});
  for(const v of C.rivers)for(const k of[.3,.5,.7]){const q=M.along(v.line,M.lineLen(v.line)*k);if(seen(q.x,q.y))label(v.name,sx(q.x),sy(q.y),{italic:true,color:C_.waterText,ang:upright(q.ang)});}
  for(const w of C.water){const p=w.cx!==undefined?[w.cx,w.cy]:C.hillsx||[C.meta,0];if(w.cx!==undefined)label(w.name,sx(w.cx),sy(w.cy),{italic:true,color:C_.waterText,size:13});else label(w.name,sx(C.sea==='w'?-C.R*.85:0),sy(C.sea==='w'?0:-C.R*.85),{italic:true,color:C_.waterText,size:14});}
  const station=C.pois.filter(p=>p.type==='station'||p.type==='airport');for(const p of station)if(seen(p.x,p.y)){icon(p);label(p.name,sx(p.x),sy(p.y)+16,{bold:true,size:11,color:'#3a2f66'});}
  if(z>.55)for(const p of C.pois)if(p.st&&seen(p.x,p.y)){icon(p);if(z>.95)label(p.name,sx(p.x),sy(p.y)+14,{size:10,color:'#6b3a1f'});}
  for(const p of C.parks)if(z>.18&&seen(p.x,p.y,p.rad))label(p.name,sx(p.x),sy(p.y),{color:C_.parkText,italic:true});
  const named=new Map();for(const s of vis){if(s.w!==2&&z<.4)continue;if(s.w===2&&z<.12)continue;const L=M.lineLen(s.line);for(const k of[.5,.2,.8]){const q=M.along(s.line,L*k),X=sx(q.x),Y=sy(q.y);if(X<0||X>W||Y<0||Y>H)continue;const prev=named.get(s.name)||[];if(prev.some(o=>Math.hypot(o[0]-X,o[1]-Y)<320))continue;g.font='11px Tahoma,sans-serif';if(g.measureText(s.name).width>L*z*1.05)break;if(label(s.name,X,Y,{size:z>1?12:10.5,ang:upright(q.ang),bold:s.w===2})){prev.push([X,Y]);named.set(s.name,prev);}}}
  if(z>1.1){g.fillStyle='#5d564a';g.font='9px Tahoma,sans-serif';g.textAlign='center';g.textBaseline='middle';for(const h of C.houses)if(!h.poi&&h.poi!==0&&seen(h.x,h.y))g.fillText(h.n,sx(h.x),sy(h.y));}
  if(ruler&&ruler.pts.length){line(ruler.pts,'#c0261a',2.5,[7,5]);for(const p of ruler.pts){g.beginPath();g.arc(sx(p[0]),sy(p[1]),4,0,7);g.fillStyle='#fff';g.fill();g.strokeStyle='#c0261a';g.lineWidth=2;g.stroke();}}
  if(mark){const X=sx(mark.x),Y=sy(mark.y);g.beginPath();g.moveTo(X,Y);g.bezierCurveTo(X-16,Y-18,X-11,Y-36,X,Y-36);g.bezierCurveTo(X+11,Y-36,X+16,Y-18,X,Y);g.fillStyle='#d8362a';g.fill();g.strokeStyle='#7c140c';g.lineWidth=1.5;g.stroke();g.beginPath();g.arc(X,Y-24,5,0,7);g.fillStyle='#fff';g.fill();}
  scale(z);}
 const upright=a=>a>1.5708?a-3.1416:a<-1.5708?a+3.1416:a;
 const PCOL={school:'#b07d2a',hospital:'#c0392b',clinic:'#c0392b',pharmacy:'#1f8a4c',post:'#2a5db0',police:'#1d3a6b',library:'#7a4a9b',cafe:'#c46a1c',shop:'#2a7f9b',market:'#8a6a1c',cinema:'#9b2a6a',hotel:'#4a5aa0',bank:'#2f6b3a',sport:'#3a8a3a',netcafe:'#0a6a8a',theatre:'#8a2a4a',photo:'#555',repair:'#6a5a4a',station:'#3a2f66',airport:'#3a2f66'};
 function icon(p){const X=sx(p.x),Y=sy(p.y);g.beginPath();g.arc(X,Y,8,0,7);g.fillStyle=PCOL[p.type];g.fill();g.strokeStyle='#fff';g.lineWidth=1.5;g.stroke();g.fillStyle='#fff';g.font='10px sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(M.POI[p.type][0],X,Y+.5);busy.push([X-8,Y-8,X+8,Y+8]);}
 // ——— действия
 function showCard(html){card.innerHTML='<button data-x="1">×</button>'+html;card.hidden=false;}
 function houseCard(h){const p=h.poi!==undefined?C.pois[h.poi]:null;showCard(`<b>${esc(h.st)}, ${h.n}</b><br>${esc(C.name)}, район «${esc(C.districtAt(h.x,h.y))}»<br>${p?`<span class="vm-poi">${M.POI[p.type][0]} ${esc(p.name)}</span><br>`:''}Этажей: ${h.fl}<br><small>До вокзала ${km(Math.hypot(h.x-C.station[0],h.y-C.station[1]))} по прямой</small>`);}
 function rulerInfo(){const el=$('.vm-hint');if(!ruler){el.textContent='';return;}const d=M.lineLen(ruler.pts);el.textContent=ruler.pts.length<2?'Линейка: нажимайте на карту, чтобы ставить точки.':`${km(d)} · пешком ${mins(d/80)} · на машине ${mins(d/450)}`;}
 function click(X,Y){const x=wx(X),y=wy(Y);if(!C){const c=M.CITIES.find(c=>Math.hypot(sx(c.x)-X,sy(c.y)-Y)<20);if(c)open(c.id);return;}
  if(ruler){ruler.pts.push([x,y]);rulerInfo();redraw();return;}
  const pr=view.z>.55?C.pois.find(p=>Math.hypot(sx(p.x)-X,sy(p.y)-Y)<10):null;let best=null,bd=Math.max(12,10/view.z);for(const h of C.houses){const d=Math.hypot(h.x-(pr?pr.x:x),h.y-(pr?pr.y:y));if(d<bd){bd=d;best=h;}}
  if(best&&view.z>.33){mark={x:best.x,y:best.y};houseCard(best);}else{const s=C.pois.find(p=>Math.hypot(sx(p.x)-X,sy(p.y)-Y)<12);if(s){mark={x:s.x,y:s.y};showCard(`<b>${esc(s.name)}</b>`);}else{mark=null;card.hidden=true;}}redraw();}
 function zoom(k,X=W/2,Y=H/2){const x=wx(X),y=wy(Y),lim=C?[Math.min(W,H)/(C.R*4),3.2]:[.5,3];view.z=Math.max(lim[0],Math.min(lim[1],view.z*k));view.x=x-(X-W/2)/view.z;view.y=y-(Y-H/2)/view.z;redraw();}
 const rel=e=>{const r=cv.getBoundingClientRect();return[e.clientX-r.left,e.clientY-r.top];};
 cv.onpointerdown=e=>{touched=true;const[X,Y]=rel(e);drag={X,Y,x:view.x,y:view.y,moved:false};cv.setPointerCapture(e.pointerId);};
 cv.onpointermove=e=>{if(!drag)return;const[X,Y]=rel(e);if(Math.hypot(X-drag.X,Y-drag.Y)>4)drag.moved=true;if(drag.moved){view.x=drag.x-(X-drag.X)/view.z;view.y=drag.y-(Y-drag.Y)/view.z;redraw();}};
 cv.onpointerup=e=>{if(drag&&!drag.moved)click(...rel(e));drag=null;};
 cv.addEventListener('wheel',e=>{touched=true;e.preventDefault();zoom(e.deltaY<0?1.18:1/1.18,...rel(e));},{passive:false});
 root.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;touched=true;const d=b.dataset;if(d.z)zoom(+d.z);if(d.x){card.hidden=true;mark=null;redraw();}if(d.v==='country')open(null);if(d.v==='ruler'){ruler=ruler?null:{pts:[]};b.classList.toggle('down',!!ruler);card.hidden=true;rulerInfo();redraw();}if(d.city)open(d.city);
  if(d.go!==undefined){const z=C.districts[+d.go];focus(z.x,z.y,.55);}if(d.air)focus(...C.airport.gate,.3);if(d.hit!==undefined){const h=pin[+d.hit];mark={x:h.x,y:h.y};focus(h.x,h.y,h.kind==='улица'?.75:h.kind==='район'?.55:1.3);if(h.kind==='дом'){const hs=C.houses.find(o=>o.x===h.x&&o.y===h.y);if(hs)houseCard(hs);}else showCard(`<b>${esc(h.name)}</b>${h.sub?'<br>'+esc(h.sub):''}`);}});
 sel.onchange=()=>open(sel.value||null);
 root.querySelector('.vm-find').addEventListener('submit',e=>{e.preventDefault();e.stopPropagation();const q=e.target.querySelector('input').value.trim();if(!q){side();return;}
  if(!C){const n=M.norm(q),c=M.CITIES.find(c=>M.norm(c.name).includes(n));if(c)open(c.id);else res.innerHTML='<p>Сначала выберите город. В поиске по стране есть только города.</p>';return;}
  pin=M.find(id,q);res.innerHTML=pin.length?pin.map((h,i)=>`<button data-hit="${i}"><b>${esc(h.name)}</b><small>${esc(h.kind)}${h.sub?' · '+esc(h.sub):''}</small></button>`).join(''):'<p>Ничего не найдено.</p>';});
 const ro=new ResizeObserver(()=>{if(!root.isConnected){ro.disconnect();return;}const had=W;if(size()){if(!had||!touched)open(id);else redraw();}});ro.observe(box);
 open(id);root.vmap={open,focus,zoom,get view(){return view;},redraw:draw};return root.vmap;}
window.VMapUI={mount};
})();
