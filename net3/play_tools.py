# проходит эфир и пять испытаний с приборами только нажатиями; снимки в /tmp/ev_*.png
from playwright.sync_api import sync_playwright
import os
import threading,functools,http.server
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a): pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Q,directory=os.path.abspath('out')));threading.Thread(target=srv.serve_forever,daemon=True).start()
url=f'http://127.0.0.1:{srv.server_port}/index.html'
with sync_playwright() as p:
    b=p.chromium.launch();pg=b.new_page(viewport={'width':1600,'height':900});errs=[];pg.on('pageerror',lambda e:errs.append(str(e)));pg.on('console',lambda m:m.type=='error' and errs.append(m.text))
    pg.goto(url);pg.wait_for_timeout(1200)
    ev=pg.evaluate
    exec(open('play_lib.py').read())
    print('скрытых приборов в начале',ev("[...document.querySelectorAll('#dock button[hidden]')].length"))
    al=add('all');fd=add('feed');wire(al,fd,'posts');until(1,200,'эфир')
    def table(): return ev("__game.G.nodes.filter(n=>n.type==='table').slice(-1)[0].id")
    def when(e,*cmds,cols=None,tab='new'):
        w=add('when',ev=e);i=0
        for c in cmds:
            cmd(w,c)
            if c=='write':
                csel(w,'t',i,tab);[col(w,i,k) for k in cols]
            i+=1
        return w
    def summ(src,where=None,by=None,aggs=(),**kw):
        p=dict(kw);c=[src]
        def st(t,**cfg):
            n=add(t);wire(c[-1],n,'tab','tab');[setv(n,k,v) for k,v in cfg.items()];c.append(n);return n
        if where: st('pick',where=where)
        if by or aggs:
            g=st('group',**({'by':by} if by else {}));[agg(g,*a) for a in aggs]
        if 'a' in p:
            d=st('div')
            if 'add' in p: wire(p['add'],d,'add','tab')
            setv(d,'a',p['a']);setv(d,'b',p['b'])
        t={k:p[k] for k in ('sort','top','min') if k in p}
        if t: st('top',**t)
        if 'out' in p: st('give',out=p['out'])
        return c[-1]
    when('in','start');when('out','stop','write',cols=['id','name','sw1']);t1=table()
    s1=summ(t1,'me:id','id',[('sum',),('count',)],a='sum:sw1',b='count',out='calc');sh=add('show');wire(s1,sh,'v','v');shot('1')
    until(2,600,'1 сколько сидит')
    print('среднее открылось:',ev(f"""!!document.querySelector('.node[data-kind="group"] select[data-ag="add"] option[value="avg"]')"""))
    when('show','start');when('hide','stop','write',cols=['id','post','len','sw1']);t2=table()
    s2=summ(t2,'me:id','post',[('last','sw1'),('last','len')],a='last:sw1',b='last:len',sort='calc',top=5,out='post');wire(s2,sh,'v','v');shot('2')
    until(3,900,'2 что держит')
    when('like','write',cols=['id','post','word']);t3=table()
    mine=summ(t3,'me:id','post',out='post')
    who=summ(t3,'in:post@'+mine,'id',[('count',)],sort='count',top=6,out='id')
    th=summ(t3,'in:id@'+who,'post',[('count',)],sort='count',top=40,out='post')
    mt=add('match');wire(al,mt,'posts');wire(th,mt,'sig','v');ls=add('lists',mode='+');wire(mt,ls,'a','yes');wire(al,ls,'b');wire(ls,fd,'posts');shot('3')
    until(4,2000,'3 люди как ты')
    when('show','write',cols=['word']);t4=table()
    base=summ(t4,None,'word',[('count',)])
    tw=summ(t3,'me:id','word',[('count',)],add=base,a='count',b='2.count',min=2,sort='calc',top=20,out='words')
    m2=add('match');wire(al,m2,'posts');wire(tw,m2,'sig','v');mix=add('lists',mode='+');wire(m2,mix,'a','yes');wire(ls,mix,'b');wire(mix,fd,'posts');shot('4')
    until(5,2000,'4 пост без лайков')
    ev('__game.run(120)')
    # темы: перебираем зацепки в списке, как делал бы человек; чистота берётся у проверки игры
    probe=add('theme');wire(t3,probe,'tab','tab');ev('__game.run(3)')
    opts=ev(f"""[...document.querySelector('.node[data-id="{probe}"] select[data-set="seed"]').options].map(o=>o.value).filter(Boolean)""")
    print('зацепок в списке',len(opts))
    info=lambda n:ev(f'__game.info("{n}")')
    found=[];topics=set()
    for s in opts:
        if s not in ev(f"""[...document.querySelector('.node[data-id="{probe}"] select[data-set="seed"]').options].map(o=>o.value)"""): continue
        setv(probe,'seed',s);i=info(probe)
        if i['n']>=8 and i['pure']>=.55 and i['topic'] not in topics:
            topics.add(i['topic']);found.append(s)
        if len(found)==3: break
    print('чистых тем найдено',len(found))
    def delete(nid): tidy();pg.click(f'.node[data-id="{nid}"] [data-act="del"]')
    delete(probe);state={'prev':mix};made=[]
    def theme(seed,name):
        n=add('theme');wire(t3,n,'tab','tab');setv(n,'seed',seed);inp=f'.node[data-id="{n}"] input[data-set="name"]';pg.fill(inp,name);pg.locator(inp).press('Tab')
        m=add('match');wire(al,m,'posts');wire(n,m,'sig','v');l=add('lists',mode='+');wire(m,l,'a','yes');wire(state['prev'],l,'b');state['prev']=l;wire(l,fd,'posts');made.append(n)
    for k,s2 in enumerate(found): theme(s2,f'тема {k+1}')
    if made:
        ev('__game.run(2)');chips=pg.locator(f'.node[data-id="{made[0]}"] .chips button[data-cut]');first=chips.last.inner_text();chips.last.click();pg.wait_for_timeout(200);print('крестик убрал слово:',first not in pg.locator(f'.node[data-id="{made[0]}"] .chips').inner_text())
        pg.click(f'.node[data-id="{made[0]}"] .chips .back')
    # как игрок: недостающую тему добавить, засорившейся сменить зацепку
    for attempt in range(8):
        if until(6,60,'5 три аудитории'): break
        st=[(n,info(n)) for n in made];print('  темы (постов, чистота, о чём):',[(i['n'],round(i['pure'],2),i['topic']) for n,i in st])
        seen=set();good=set()
        for n,i in st:
            if i['n']>=6 and i['pure']>=.6 and i['topic'] not in seen: seen.add(i['topic']);good.add(n)
        bad=[n for n,i in st if n not in good]
        probe=add('theme');wire(t3,probe,'tab','tab');ev('__game.run(2)');pick=None
        for s2 in ev(f"""[...document.querySelector('.node[data-id="{probe}"] select[data-set="seed"]').options].map(o=>o.value).filter(Boolean)"""):
            setv(probe,'seed',s2);j=info(probe)
            if j['n']>=7 and j['pure']>=.7 and j['topic'] not in seen: pick=s2;break
        delete(probe)
        if pick is None: continue
        if len(made)<3: theme(pick,f'тема {len(made)+1}')
        elif bad: setv(bad[0],'seed',pick)
    shot('5')
    print('следующее испытание:',ev('Sim.QUESTS[__game.S.quest].title'))
    before=ev('JSON.stringify(__game.G.nodes.map(n=>n.p))')
    print('запись сохранения:',ev("(()=>{__game.save();const k='lentaos2000-tools-3';const v=localStorage.getItem(k);if(v)return 'есть, '+Math.round(v.length/1024)+' КБ';try{localStorage.setItem('probe',JSON.stringify({S:__game.S,G:__game.G}));return 'пробная прошла, а игра не записала'}catch(e){return e.name+' '+e.message}})()"))
    pg.reload();pg.wait_for_timeout(1000);print('после перезагрузки испытание',ev('__game.S.quest')+1,'блоков',ev('__game.G.nodes.length'),'настройки те же',before==ev('JSON.stringify(__game.G.nodes.map(n=>n.p))'))
    t=ev("(()=>{const a=performance.now();__game.run(30);return (performance.now()-a)/30})()");print('мс на секунду игры',round(t),'сохранение КБ',ev("Math.round((localStorage.getItem('lentaos2000-tools-3')||'').length/1024)"))
    print('ошибки:',errs[:5]);b.close()
