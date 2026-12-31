# Private helper. # Finds the line a pen would take through each letter, so that the title can be written by hand on the page.
import numpy as np,json
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.pens.boundsPen import BoundsPen
from PIL import Image,ImageDraw,ImageFont
from skimage.morphology import skeletonize
from scipy.ndimage import distance_transform_edt
F='/home/claude/devayanadev.github.io/ascii-anything/title.woff2';f=TTFont(F);f.flavor=None;f.save('yatra.ttf');cm=f.getBestCmap();gs=f.getGlyphSet();U=f['head'].unitsPerEm;S=1000/U
im=ImageFont.truetype('yatra.ttf',1000);out={'glyph':[],'pen':[]};rows=[('ASCII',0),('Anything',900)];W=[]
for text,oy in rows:
    x=0;row=[]
    for ch in text:row.append((ch,x));x+=gs[cm[ord(ch)]].width*S
    W.append((row,x,oy))
full=max(w for _,w,_ in W)
for row,w,oy in W:
    off=(full-w)/2
    for ch,x in row:
        X=x+off+60;Y=oy+900;p=SVGPathPen(gs,lambda v:str(round(v)));gs[cm[ord(ch)]].draw(TransformPen(p,(S,0,0,-S,X,Y)));out['glyph'].append(p.getCommands())
        I=Image.new('L',(1300,1500),0);ImageDraw.Draw(I).text((150,1000),ch,font=im,fill=255,anchor='ls');A=np.asarray(I.resize((325,375)))>128;K=skeletonize(A);D=distance_transform_edt(A)
        pts={tuple(q) for q in np.argwhere(K)};nb=lambda q:[(q[0]+a,q[1]+b) for a in(-1,0,1) for b in(-1,0,1) if (a or b) and (q[0]+a,q[1]+b) in pts]
        left=set(pts);strokes=[]
        while left:
            ends=[q for q in left if sum(n in left for n in nb(q))<=1] or list(left);cur=min(ends,key=lambda q:q[1]+q[0]*.6);path=[cur];left.discard(cur);d=(0,0)
            while True:
                c=[n for n in nb(cur) if n in left]
                if not c:break
                n=max(c,key=lambda n:(n[0]-cur[0])*d[0]+(n[1]-cur[1])*d[1]-.01*(abs(n[0]-cur[0])+abs(n[1]-cur[1])));k=path[max(0,len(path)-8)];path.append(n);left.discard(n);d=(n[0]-k[0],n[1]-k[1]);m=max(1e-6,(d[0]**2+d[1]**2)**.5);d=(d[0]/m,d[1]/m);cur=n
            if len(path)>=9:strokes.append(path)
        strokes.sort(key=lambda s:min(q[1] for q in s))
        for s in strokes:
            # reach the ends of the letter, not only its bones
            a=np.array(s[::5]+[s[-1]],float);r=float(np.max([D[q] for q in s]))
            if len(a)>2:
                for e,i in((0,1),(-1,-2)):v=a[e]-a[i];a[e]=a[e]+v/max(1e-6,np.linalg.norm(v))*D[s[e]]*1.1
            q=[(round(b*4-150+X),round(c*4-1000+Y)) for c,b in a];out['pen'].append({'g':len(out['glyph'])-1,'d':'M'+'L'.join(f'{u} {v}' for u,v in q),'w':round(r*4*2+44)})
        if ch=='i':out['pen'].append({'g':len(out['glyph'])-1,'d':f'M{round(X+8)} {round(Y-655)}l1 1','w':215,'dot':1})
out['box']=[round(full+120),2050];json.dump(out,open('logo.json','w'));print(out['box'],len(out['pen']),[p['w'] for p in out['pen']])
svg=f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {out["box"][0]} 2050" width="1100" style="background:#112">'+''.join(f'<path d="{g}" fill="#ddb"/>' for g in out['glyph'])+''.join(f'<path d="{p["d"]}" fill="none" stroke="hsl({i*47%360} 90% 50%)" stroke-width="14"/>' for i,p in enumerate(out['pen']))+'</svg>';open('logo.svg','w').write(svg)
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch(channel='chrome');q=b.new_page(viewport={'width':1100,'height':600});q.set_content('<body style="margin:0">'+svg);q.screenshot(path='logo.png')
