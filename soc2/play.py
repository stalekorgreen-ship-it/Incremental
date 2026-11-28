# вся проба настоящими нажатиями. сервер в out на 8770
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    br=p.chromium.launch();pg=br.new_page(viewport={'width':1366,'height':768});err=[]
    pg.on('pageerror',lambda e:err.append(str(e)));pg.on('console',lambda m:m.type=='error' and err.append(m.text))
    pg.goto('http://localhost:8770/');pg.wait_for_timeout(900);J=pg.evaluate
    pct=lambda:J('__soc2.pct()')
    def slide(i,k,val):
        pos=J(f'__soc2.toP({val})') if k=='x' else val
        pg.locator(f'.mod[data-i="{i}"] input[data-p="{k}"]').evaluate('(e,v)=>{e.value=v;e.dispatchEvent(new Event("input",{bubbles:true}));e.dispatchEvent(new Event("change",{bubbles:true}))}',str(pos))
    def move_to(i,j):
        while i>j: pg.click(f'.mod[data-i="{i}"] [data-mv="-1"]');i-=1
    def nxt(): pg.click('#side [data-next]:enabled');pg.wait_for_timeout(900)
    def say(n): pg.wait_for_timeout(700);print(n,pct(),'|',pg.inner_text('#mtext'))
    say('1 пусто');assert not pg.locator('#side [data-next]').count();pg.screenshot(path='/tmp/p_1.png')
    pg.click('[data-add="len"]');say('1');nxt()
    say('2 старое');assert pct()<90;pg.click('[data-add="usual"]');say('2');nxt()
    say('3 старое');pg.screenshot(path='/tmp/p_3a.png');assert pct()<89
    pg.click('[data-add="drop"]');slide(2,'x',60);move_to(2,0);say('3');nxt()
    say('4 старое');assert pct()<96;pg.click('[data-add="drop"]');pg.locator('.mod[data-i="3"] [data-p="dir"]').select_option('less');slide(3,'x',.7);move_to(3,0);say('4');nxt()
    say('5 старое');assert pct()<94;pg.screenshot(path='/tmp/p_5a.png');slide(2,'k',8);say('5');pg.screenshot(path='/tmp/p_5b.png');nxt()
    assert 'Незнакомцы' in pg.inner_text('#mtext');pg.screenshot(path='/tmp/p_f.png')
    # подсказка по точке, ступень цепочки, просмотр человека
    pg.locator('.dot').nth(40).hover(force=True);assert 'На экране' in pg.inner_text('#tip')
    pg.click('[data-reveal]');pg.wait_for_timeout(3600);print(pg.inner_text('#dlg')[-420:]);pg.screenshot(path='/tmp/p_r.png');pg.click('#dlg [data-rate="fun"]');pg.click('#dlg [data-report]');print(pg.input_value('#rep'));pg.click('#dlg [data-close]')
    pg.click('.mod[data-i="-1"]');pg.wait_for_timeout(700);assert 'ступень 0' in pg.inner_text('#axis');pg.screenshot(path='/tmp/p_raw.png')
    pg.click('[data-person="3"]');pg.wait_for_timeout(2500);assert 'Как листает' in pg.inner_text('#dlg');pg.screenshot(path='/tmp/p_w.png');pg.click('#dlg [data-close]')
    pg.reload();pg.wait_for_timeout(800);assert J('__soc2.M.k')==5 and pg.locator('.mod:not(.fixed)').count()==4
    pg.click('#b-menu');pg.click('[data-wipe]');pg.click('[data-wipe]');assert J('__soc2.M.k')==0
    pg.click('[data-hint]');pg.click('[data-skip]');assert J('__soc2.M.k')==1
    pg.set_viewport_size({'width':390,'height':760});pg.wait_for_timeout(900);pg.screenshot(path='/tmp/p_m.png')
    print('ошибки',err);assert not err
