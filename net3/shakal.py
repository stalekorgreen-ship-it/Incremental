# «Зашакаливание» картинок в духе Who's Lila: крупный пиксель, мало цветов, зерно из точек.
from PIL import Image,ImageOps,ImageEnhance
import io,base64,random
# ровная сетка 4×4: из неё получаются узоры из точек вместо полутонов
BAYER=((0,8,2,10),(12,4,14,6),(3,11,1,9),(15,7,13,5))
LEVELS=(0,128,255)  # всего три цвета: чёрный, серый, белый
def dither(g,levels=LEVELS):
    """Серая картинка -> несколько ровных тонов, переходы между ними набраны сеткой из точек."""
    out=Image.new('P',g.size);src=g.load();dst=out.load();top=len(levels)-1
    for y in range(g.size[1]):
        for x in range(g.size[0]):
            v=src[x,y]/255*top;k=int(v);f=(v-k-.5)*1.3+.5  # ровные места остаются без точек
            dst[x,y]=min(top,k+(f>(BAYER[y%4][x%4]+.5)/16))
    out.putpalette([c for l in levels for c in (l,l,l)])
    return out
def shakal(im,size,grain=6,seed=1,gamma=1.0):
    """Картинка ужимается до size и переводится в три цвета с точками (как в Who's Lila)."""
    g=ImageOps.fit(im.convert('RGB'),size,Image.BILINEAR).convert('L')
    g=ImageEnhance.Contrast(ImageOps.autocontrast(g,2)).enhance(1.04)
    if gamma!=1.0: g=g.point(lambda v:round(255*(v/255)**gamma))
    r=random.Random(seed);px=g.load()
    for y in range(size[1]):
        for x in range(size[0]): px[x,y]=max(0,min(255,px[x,y]+int(r.gauss(0,grain*.5))))
    return dither(g)
def png_uri(im):
    b=io.BytesIO();im.save(b,'PNG',optimize=True);return 'data:image/png;base64,'+base64.b64encode(b.getvalue()).decode()
def shakal_keep(im,k=.62,grain=4,gamma=1.15):
    """Для рисунков сайтов: размер и прозрачность прежние, а внутри крупный пиксель и три цвета."""
    im=im.convert('RGBA');w,h=im.size;s=(max(8,round(w*k)),max(8,round(h*k)))
    small=im.resize(s,Image.BILINEAR);a=small.getchannel('A').point(lambda v:255 if v>110 else 0)
    flat=Image.new('RGB',s,(128,128,128));flat.paste(small,(0,0),small)
    out=shakal(flat,s,grain,gamma=gamma).convert('RGBA');out.putalpha(a)
    return out.resize((w,h),Image.NEAREST)
