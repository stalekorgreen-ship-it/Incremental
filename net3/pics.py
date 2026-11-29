# Картинки игры -> pics.js. Аватарки: ava/*.jpg. Снимки к постам и обои: art/*.jpg (ComfyUI на компьютере автора, SD 1.5).
# python3 pics.py
from PIL import Image
import json,glob,os
from shakal import shakal,png_uri
# Соцсеть анонимная: люди скрывают лица, на аватарках нарисованные картинки (net3/ava, ComfyUI на компьютере автора, SD 1.5).
# Все картинки нарочно «зашакалены» (shakal.py).
avas=sorted(glob.glob('ava/*.jpg'))
def ava(f,i): return png_uri(shakal(Image.open(f),(42,42),6,i,1.2))
P={}
for i,f in enumerate(sorted(glob.glob('art/t*.jpg'))):
    P.setdefault(int(os.path.basename(f)[1:].split('_')[0]),[]).append(png_uri(shakal(Image.open(f),(230,144),6,i,1.45)))
d={'ava':[ava(f,i) for i,f in enumerate(avas)],'photos':P}
open('pics.js','w').write('window.PICS='+json.dumps(d)+';\n')
print('аватарок',len(avas),'тем со снимками',len(P),os.path.getsize('pics.js')//1024,'КБ')
