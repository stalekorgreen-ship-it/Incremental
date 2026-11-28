# проходит эфир и пять испытаний с приборами только нажатиями; снимки в /tmp/tools_*.png
from playwright.sync_api import sync_playwright
import os
url='file://'+os.path.abspath('out/index.html')
with sync_playwright() as p:
    b=p.chromium.launch();pg=b.new_page(viewport={'width':1440,'height':900});errs=[];pg.on('pageerror',lambda e:errs.append(str(e)));pg.on('console',lambda m:m.type=='error' and errs.append(m.text))
    pg.goto(url);pg.wait_for_timeout(1200)
    ev=pg.evaluate
    def clean():
        for sel in ['#rate button','#win button']:
            pass
        ev("()=>{for(const s of ['#rate','#party','.party','#toasts'])document.querySelectorAll(s).forEach(e=>{e.classList.remove('on');if(e.id==='toasts')e.innerHTML=''})}")
    def tidy(): clean();pg.click('#zoom [data-z="tidy"]');pg.wait_for_timeout(150)
    def add(t,**cfg):
        clean();pg.click(f'#dock [data-add="{t}"]');pg.wait_for_timeout(80)
        nid=ev('__game.G.nodes[__game.G.nodes.length-1].id');tidy()
        for k,v in cfg.items(): setv(nid,k,v)
        return nid
    def setv(nid,k,v):
        clean()
        if k=='mode': pg.click(f'.node[data-id="{nid}"] [data-mode="{v}"]')
        else: pg.select_option(f'.node[data-id="{nid}"] select[data-set="{k}"]',str(v))
        pg.wait_for_timeout(80)
    def wire(a,b_,port,op=None):
        tidy()
        o=f'.node[data-id="{a}"] .port.out'+(f'[data-port="{op}"]' if op else '')+' b'
        pg.click(o);pg.click(f'.node[data-id="{b_}"] .port.in[data-port="{port}"] b');pg.wait_for_timeout(80)
        assert ev(f'__game.G.wires.some(w=>w[0]==="{a}"&&w[2]==="{b_}"&&w[3]==="{port}")'),('нет провода',a,b_,port)
    def delete(nid): tidy();pg.click(f'.node[data-id="{nid}"] [data-act="del"]')
    def until(q,max_=1500,label=''):
        t=0
        left=None
        while ev('__game.S.quest')<q and t<max_:
            x=ev("[...document.querySelectorAll('#q-b .steps li:not(.ok)')].map(e=>e.firstChild.textContent)")
            left=x;ev('__game.run(5)');t+=5
        if left is not None and q>1: print('  перед победой не отмечено:',left)
        ok=ev('__game.S.quest')>=q;
        # объяснения: сколько шагов не отмечено выполненными в конце задания
        if not ok: print('  объяснение:',ev("(document.querySelector('#q-b .steps li.cur')||{}).innerText"))
        print(label,'ПРОЙДЕНО' if ok else 'НЕ ПРОЙДЕНО',t,'с игры');pg.wait_for_timeout(300);return ok
    def shot(n): tidy();pg.wait_for_timeout(400);pg.screenshot(path=f'/tmp/tools_{n}.png')
    hidden=ev("[...document.querySelectorAll('#dock button[hidden]')].length");print('скрытых приборов в начале',hidden)
    al=add('all');fd=add('feed');wire(al,fd,'posts');until(1,200,'эфир')
    tm=add('timer',on='in',off='out');tb=add('table',row='person');wire(tm,tb,'rec');setv(tb,'how','new');tk=add('take');wire(tb,tk,'tab');setv(tk,'fold','avg');sh=add('show');wire(tk,sh,'v')
    ev('__game.run(25)');shot('1a');until(2,600,'1 сколько сидит');shot(1)
    t2=add('timer',on='show',off='hide');tp=add('table',row='pair');setv(tp,'how','last');wire(t2,tp,'rec');k2=add('take');wire(tp,k2,'tab');setv(k2,'ord','r');setv(k2,'top',5);wire(k2,sh,'v')
    until(3,900,'2 что держит');shot(2)
    lk=add('event',ev='like');tl=add('table',row='pair');setv(tl,'how','add');wire(lk,tl,'rec')
    mine=add('take');wire(tl,mine,'tab');setv(mine,'top',999);who=add('take');wire(tl,who,'tab');setv(who,'q','who');setv(who,'top',6);wire(mine,who,'of');th=add('take');wire(tl,th,'tab');setv(th,'q','theirs');setv(th,'top',40);wire(who,th,'of')
    mt=add('match');wire(al,mt,'posts');wire(th,mt,'sig');ls=add('lists',mode='+');wire(mt,ls,'a','yes');wire(al,ls,'b');wire(ls,fd,'posts')
    until(4,2000,'3 люди как ты');shot(3)
    pw=add('table',row='pword');setv(pw,'how','add') if pg.locator(f'.node[data-id="{pw}"] select[data-set="how"]').count() else None;wire(lk,pw,'rec')
    se=add('event',ev='show');base=add('table',row='word');wire(se,base,'rec')
    tw=add('take');wire(pw,tw,'tab');wire(base,tw,'base');setv(tw,'top',60)
    m2=add('match');wire(al,m2,'posts');wire(tw,m2,'sig');mix=add('lists',mode='+');wire(m2,mix,'a','yes');wire(ls,mix,'b');wire(mix,fd,'posts')
    until(5,2000,'4 пост без лайков');shot(4)
    ev('__game.run(120)')
    # темы: перебираем зацепки в списке, как делал бы человек; чистота берётся у проверки игры
    probe=add('theme');wire(pw,probe,'tab');wire(base,probe,'base');ev('__game.run(3)')
    opts=ev(f"""[...document.querySelector('.node[data-id="{probe}"] select[data-set="seed"]').options].map(o=>o.value).filter(Boolean)""")
    print('зацепок в списке',len(opts))
    info=lambda n:ev(f'__game.info("{n}")')
    found=[];topics=set()
    for s in opts:
        setv(probe,'seed',s);i=info(probe)
        if i['n']>=8 and i['pure']>=.55 and i['topic'] not in topics:
            topics.add(i['topic']);found.append(s)
        if len(found)==3: break
    print('чистых тем найдено',len(found))
    delete(probe);prev=mix
    for k,s in enumerate(found):
        n=add('theme');wire(pw,n,'tab');wire(base,n,'base');setv(n,'seed',s);inp=f'.node[data-id="{n}"] input[data-set="name"]';pg.fill(inp,f'тема {k+1}');pg.locator(inp).press('Tab')
        m=add('match');wire(al,m,'posts');wire(n,m,'sig');l=add('lists',mode='+');wire(m,l,'a','yes');wire(prev,l,'b');prev=l
        if k==0:
            ev('__game.run(2)');chips=pg.locator(f'.node[data-id="{n}"] .chips button[data-cut]');before=chips.count();chips.last.click();pg.wait_for_timeout(200);print('слов в теме было',before,'после крестика',chips.count())
            pg.click(f'.node[data-id="{n}"] .chips .back')
    wire(prev,fd,'posts');until(6,900,'5 три аудитории');shot(5)
    print('следующее испытание:',ev('Sim.QUESTS[__game.S.quest].title'))
    ev('__game.save()');pg.reload();pg.wait_for_timeout(1000);print('после перезагрузки испытание',ev('__game.S.quest')+1,'блоков',ev('__game.G.nodes.length'))
    t=ev("(()=>{const a=performance.now();__game.run(30);return (performance.now()-a)/30})()");print('мс на секунду игры',round(t))
    print('ошибки:',errs[:5]);b.close()
