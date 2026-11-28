# Картинки игры -> pics.js. Аватарки: photos/ (загружены автором). Снимки к постам и обои: art/*.jpg (ComfyUI на компьютере автора, SD 1.5).
# python3 pics.py
from PIL import Image,ImageOps
import io,base64,json,glob,os
def uri(im,q=78):
    b=io.BytesIO();im.convert('RGB').save(b,'JPEG',quality=q,optimize=True);return 'data:image/jpeg;base64,'+base64.b64encode(b.getvalue()).decode()
# Соцсеть анонимная: люди скрывают лица. На аватарках только картинки без лиц из photos/ (номера по алфавиту имён файлов, отобраны глазами).
AV=[2,5,12,14,17,19,20,23,25,26,28,29,30,31,36,38,48,50,57,58,60,61,64,65,69,70,71,72,73,74,75,76,77,78,79,81,82,83,84,85,86,87,98,99]
src=sorted(glob.glob('../photos/*.jpg'))
def ava(n): return uri(ImageOps.fit(Image.open(src[n]).convert('RGB'),(96,96),Image.LANCZOS),80)
P={}
for f in sorted(glob.glob('art/t*.jpg')):
    P.setdefault(int(os.path.basename(f)[1:].split('_')[0]),[]).append(uri(ImageOps.fit(Image.open(f),(320,200),Image.LANCZOS),72))
d={'ava':[ava(n) for n in AV],'photos':P}
open('pics.js','w').write('window.PICS='+json.dumps(d)+';\n')
print('аватарок',len(AV),'тем со снимками',len(P),os.path.getsize('pics.js')//1024,'КБ')
