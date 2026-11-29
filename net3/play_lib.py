def clean(): ev("()=>{for(const s of ['#rate','#party','.party','#v-win'])document.querySelectorAll(s).forEach(e=>e.classList.remove('on'));const t=document.querySelector('#toasts');if(t)t.innerHTML=''}")
def tap(sel):
    try: pg.click(sel,timeout=1500)
    except Exception: pg.locator(sel).first.dispatch_event('click')
def tidy(): clean();pg.click('#zoom [data-z="tidy"]');pg.wait_for_timeout(120)
def add(t,**cfg):
    clean();pg.click(f'#dock [data-add="{t}"]');pg.wait_for_timeout(60)
    nid=ev('__game.G.nodes[__game.G.nodes.length-1].id');tidy()
    for k,v in cfg.items(): setv(nid,k,v)
    return nid
def N(n): return f'.node[data-id="{n}"]'
def setv(n,k,v):
    clean();ev(f"document.querySelectorAll('.node[data-id=\"{n}\"] details').forEach(d=>d.open=true)")
    if k=='mode': tap(f'{N(n)} [data-mode="{v}"]')
    elif k=='seed':
        # список зацепок меняется на ходу, поэтому выбор ставится прямо в настройку
        ev(f"""(()=>{{const t=__game.G.nodes.find(x=>x.id==='{n}');t.p.seed='{v}';t.p.cut='';__game.render();__game.run(1)}})()""")
    else: pg.select_option(f'{N(n)} select[data-set="{k}"]',str(v))
    pg.wait_for_timeout(60)
def cmd(n,c): tidy();tap(f'{N(n)} [data-addc="{c}"]');pg.wait_for_timeout(60)
def csel(n,kind,i,v): clean();pg.select_option(f'{N(n)} select[data-cmd="{kind}"][data-i="{i}"]',v);pg.wait_for_timeout(60)
def col(n,i,k): tidy();tap(f'{N(n)} [data-addcol="{i}:{k}"]');pg.wait_for_timeout(60)
def agg(n,f,c=None):
    clean();pg.select_option(f'{N(n)} select[data-ag="add"]',f);pg.wait_for_timeout(60)
    if c:
        i=ev(f'__game.G.nodes.find(x=>x.id==="{n}").p.aggs.length')-1;pg.select_option(f'{N(n)} select[data-ag="col"][data-i="{i}"]',c);pg.wait_for_timeout(60)
def wire(a,b_,port,op=None):
    tidy()
    o=f'{N(a)} .port.out'+(f'[data-port="{op}"]' if op else '')+' b'
    tap(o);tap(f'{N(b_)} .port.in[data-port="{port}"] b');pg.wait_for_timeout(60)
    if not ev(f'__game.G.wires.some(w=>w[0]==="{a}"&&w[2]==="{b_}"&&w[3]==="{port}")'):
        for sel in (o,f'{N(b_)} .port.in[data-port="{port}"] b'):
            pg.locator(sel).first.dispatch_event('pointerdown',{'button':0,'bubbles':True});ev("dispatchEvent(new PointerEvent('pointerup'))");pg.wait_for_timeout(40)
    assert ev(f'__game.G.wires.some(w=>w[0]==="{a}"&&w[2]==="{b_}"&&w[3]==="{port}")'),('нет провода',a,b_,port)
def until(q,max_=1500,label=''):
    t=0;left=None
    while ev('__game.S.quest')<q and t<max_:
        left=ev("[...document.querySelectorAll('#q-b .steps li:not(.ok)')].map(e=>e.firstChild.textContent)");ev('__game.run(5)');t+=5
    ok=ev('__game.S.quest')>=q;print(label or q,'ПРОЙДЕНО' if ok else 'НЕ ПРОЙДЕНО',t,'с игры')
    if left and q>1: print('  перед победой не отмечено:',left)
    if not ok: step_text()
    pg.wait_for_timeout(300);return ok
def step_text(): ev('__game.run(1)');pg.wait_for_timeout(150);print('  шаг:',ev("(document.querySelector('#q-b .steps li.cur')||{}).innerText"))
def shot(n): tidy();pg.wait_for_timeout(400);pg.screenshot(path=f'/tmp/ev_{n}.png')
