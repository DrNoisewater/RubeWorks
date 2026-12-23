# Makes web/js/glyphs.js (letter outlines and bulb spots for the title) from Zilla Slab Bold.
# Needs: pip install fonttools scikit-image scipy, and npm ci first.
import json,sys,numpy as np
from fontTools.ttLib import TTFont
from fontTools.pens.recordingPen import DecomposingRecordingPen
from skimage.morphology import skeletonize
from skimage.draw import polygon
from scipy.ndimage import distance_transform_edt
f=TTFont('node_modules/@fontsource/zilla-slab/files/zilla-slab-latin-700-normal.woff'); gs=f.getGlyphSet(); cm=f.getBestCmap(); cap=f['OS/2'].sCapHeight
out={}
for ch in 'RUBEWOKS':
    p=DecomposingRecordingPen(gs); gs[cm[ord(ch)]].draw(p); C=[];cur=[]
    for op,a in p.value:
        if op=='moveTo': cur=[a[0]]
        elif op=='lineTo': cur.append(a[0])
        elif op=='curveTo':
            p0=cur[-1]; 
            for i in range(1,9): t=i/8; cur.append(tuple((1-t)**3*p0[k]+3*(1-t)**2*t*a[0][k]+3*(1-t)*t*t*a[1][k]+t**3*a[2][k] for k in (0,1)))
        elif op=='qCurveTo':
            pts=list(a); p0=cur[-1]
            for j in range(len(pts)-1):
                c=pts[j]; e=pts[j+1] if j==len(pts)-2 else ((pts[j][0]+pts[j+1][0])/2,(pts[j][1]+pts[j+1][1])/2)
                for i in range(1,6): t=i/5; cur.append(tuple((1-t)**2*p0[k]+2*(1-t)*t*c[k]+t*t*e[k] for k in (0,1)))
                p0=e
        elif op in('closePath','endPath'):
            if len(cur)>2: 
                if np.hypot(cur[0][0]-cur[-1][0],cur[0][1]-cur[-1][1])<1: cur.pop()
                C.append(cur)
    area=lambda c:sum(c[i][0]*c[(i+1)%len(c)][1]-c[(i+1)%len(c)][0]*c[i][1] for i in range(len(c)))/2
    C.sort(key=lambda c:-abs(area(c))); s0=np.sign(area(C[0])); xs=[q[0] for q in C[0]]; w=max(xs)-min(xs); x0=(max(xs)+min(xs))/2
    # raster for the bulbs
    S=3; W=int(w/cap*400)+40; H=440; im=np.zeros((H,W),bool)
    for c in C:
        rr,cc=polygon([20+q[1]/cap*400 for q in c],[W/2+(q[0]-x0)/cap*400 for q in c],(H,W)); im[rr,cc]= np.sign(area(c))==s0
    d=distance_transform_edt(im); sk=skeletonize(im); ys,xsk=np.nonzero(sk); D=d[ys,xsk]; good=D>max(17,np.percentile(D,30)*.72); P=list(zip(xsk[good],ys[good])); 
    # walk greedily: keep a bulb if none is closer than the spacing, starting from the top left
    P.sort(key=lambda q:(-q[1],q[0])); step=49; B=[]
    if P:
        import heapq
        left=set(P); start=P[0]; B=[start]
        while True:
            best=None
            for q in P:
                m=min((q[0]-b[0])**2+(q[1]-b[1])**2 for b in B)
                if m>=step*step and (best is None or m<best[0]): best=(m,q)
            if not best: break
            B.append(best[1])
    out[ch]={'w':round(w/cap,3),'c':[[round(v,3) for q in c for v in ((q[0]-x0)/cap,q[1]/cap)] for c in C],'h':[int(np.sign(area(c))!=s0) for c in C],'b':[round(v,3) for q in B for v in ((q[0]-W/2)/400,(q[1]-20)/400)]}
    print(ch,'w',out[ch]['w'],'contours',len(C),'pts',sum(map(len,C)),'bulbs',len(B),'stem',round(2*np.percentile(D,60)/400,3))
js='// Outlines of the eight letters in the title, from Zilla Slab Bold (SIL Open Font License), with a spot for every bulb.\nexport const GLYPHS = '+json.dumps(out,separators=(',',':'))+';\n'
open('web/js/glyphs.js','w').write(js); print(len(js))
