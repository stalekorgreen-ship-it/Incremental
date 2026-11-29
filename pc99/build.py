import json
read=lambda f:open(f).read()
game=read('../net3/out/index.html')
# внутри компьютера конструктор и лента выглядят как программы той же системы
assert '</style>' in game
game=game.replace('</style>',read('skin.css')+'</style>',1)
src=json.dumps(game,ensure_ascii=False).replace('</','<\\/')
js='\n'.join(read(f) for f in ['icons.js','os.js','apps.js','sites.js','wild.js','art99.js','look.js','wildsites.js','layouts.js','maps.js','mapui.js','web.js'])+'\nOS.boot();'
# картинки компьютера тоже «зашакалены» (net3/shakal.py); исходники не меняются
import base64,io,re,sys
sys.path.insert(0,'../net3')
from PIL import Image
from shakal import shakal,shakal_keep,png_uri
wall=shakal(Image.open('wall.jpg'),(455,256),6,gamma=2.1).resize((1365,768),Image.NEAREST)
def rough(m): return png_uri(shakal_keep(Image.open(io.BytesIO(base64.b64decode(m.group(1))))))
art=read('art99.js');rough_art=re.sub(r'data:image/png;base64,([A-Za-z0-9+/=]+)',rough,art)
assert art in js
js=js.replace(art,rough_art)
js="window.WALLPIC='"+png_uri(wall)+"';\n"+js
assert '</script' not in js
import os;os.makedirs('out',exist_ok=True)
html=f'<!doctype html><html lang="ru"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>ЛентаОС 99 — компьютер</title><style>{read("os.css")}\n{read("web.css")}\n{read("wild.css")}\n{read("look.css")}\n{read("layouts.css")}\n{read("font99.css")}\n{read("win2k.css")}\n{read("maps.css")}</style></head><body><script type="application/json" id="game-src">{src}</script><script>{js}</script></body></html>'
open('out/index.html','w').write(html);print(len(html))
