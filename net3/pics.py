# Картинки игры -> pics.js. Аватарки: ava/*.jpg. Снимки к постам и обои: art/*.jpg (ComfyUI на компьютере автора, SD 1.5).
# python3 pics.py
from PIL import Image,ImageOps
import io,base64,json,glob,os
def uri(im,q=78):
    b=io.BytesIO();im.convert('RGB').save(b,'JPEG',quality=q,optimize=True);return 'data:image/jpeg;base64,'+base64.b64encode(b.getvalue()).decode()
# Соцсеть анонимная: люди скрывают лица, на аватарках нарисованные картинки (net3/ava, ComfyUI на компьютере автора, SD 1.5).
avas=sorted(glob.glob('ava/*.jpg'))
def ava(f): return uri(ImageOps.fit(Image.open(f).convert('RGB'),(96,96),Image.LANCZOS),72)
P={}
for f in sorted(glob.glob('art/t*.jpg')):
    P.setdefault(int(os.path.basename(f)[1:].split('_')[0]),[]).append(uri(ImageOps.fit(Image.open(f),(320,200),Image.LANCZOS),72))
d={'ava':[ava(f) for f in avas],'photos':P}
open('pics.js','w').write('window.PICS='+json.dumps(d)+';\n')
print('аватарок',len(avas),'тем со снимками',len(P),os.path.getsize('pics.js')//1024,'КБ')
