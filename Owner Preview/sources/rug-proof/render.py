"""Prepare the three photographic samples. Coordinates are in Bella's 1024 x 768 scene."""
from pathlib import Path
import cv2
import numpy as np
from PIL import Image, ImageDraw, ImageFont

root=Path(__file__).resolve().parent
assets=root.parent/'assets'
out=root/'views'
out.mkdir(exist_ok=True)
W,H=1024,768
y,x=np.indices((H,W),dtype=np.float32)
coats={'bay':'bella','grey':'horse-light-grey'}
designs=['navy','zebra','mesh']

def rgb(path):
    return np.asarray(Image.open(path).convert('RGB').resize((W,H),Image.Resampling.LANCZOS),np.float32)

def blur(a,r):
    return cv2.GaussianBlur(a,(0,0),r)

def polygon(points):
    m=np.zeros((H*4,W*4),np.uint8)
    cv2.fillPoly(m,[np.int32(np.array(points)*4)],255)
    return cv2.resize(m,(W,H),interpolation=cv2.INTER_AREA).astype(np.float32)/255

def smooth(a):
    t=np.clip(a,0,1)
    return t*t*(3-2*t)

def mix(a,b,weight):
    return a+(b-a)*weight[...,None]

def photo(a):
    return Image.fromarray(np.clip(a,0,255).astype('uint8'))

# Trace the binding, tab ends, buckle edges, belly straps and tail flap separately
# from the coat in the generated fittings. A single seam defines both neck states.
crest=[(233,79),(243,80),(267,87),(305,100),(332,111),(365,129),(402,150),(463,194)]
front=[(312,311),(305,311),(295,283),(290,284),(281,269),(283,266),(269,245),
       (264,245),(255,230),(258,228),(252,221),(242,215),(240,203),(247,195),
       (248,175),(249,128),(248,104),(244,90),(239,82),(233,81)]
seam=[(462,194),(452,217),(438,239),(424,259),(407,278),(392,291),(373,303),
      (354,311),(338,313),(326,311),(316,306),(309,300)]
ridge=[(475,201),(508,217),(531,226),(551,230),(578,232),(612,230),(660,222),
       (700,216),(721,214),(746,216),(775,222),(808,234),(831,247),(844,260)]
tails=[
    [(850,270),(866,295),(876,325),(878,339),(874,345),(864,346),(851,339),
     (848,381),(843,415),(838,432),(829,444),(816,454),(802,458)],
    [(851,270),(864,291),(876,316),(883,340),(881,347),(875,351),(864,349),
     (853,343),(851,379),(846,416),(840,435),(827,450),(815,458),(801,462)],
    [(859,272),(872,299),(883,329),(886,344),(883,350),(875,352),(865,348),
     (855,341),(852,387),(846,423),(837,443),(824,456),(808,462),(796,464)]]
hems=[
    [(729,457),(632,452),(616,456),(568,456),(561,454),(556,460),(535,461),
     (512,457),(437,462),(368,462),(341,461),(331,455),(318,458)],
    [(719,461),(634,459),(613,462),(566,461),(558,465),(536,465),(512,461),
     (411,466),(342,464),(328,459),(317,461)],
    [(715,463),(632,461),(616,465),(578,464),(563,460),(558,466),(530,467),
     (513,463),(411,469),(347,468),(327,461),(315,464)]]

def geometry(index):
    dx=[0,-2,-3][index]
    chest=[(320,448),(320,400),(316,398),(316,383),(318,382),(318,358),
           (314,356),(314,341),(317,340),(315,322)]
    head=[(a+dx,b) for a,b in front]
    outside=polygon(crest+ridge+tails[index]+hems[index]+[(a+dx,b) for a,b in chest]+head)
    border=polygon([(900,80),(900,510),(250,510),(250,330),(314,314)]+seam[::-1]+[(465,172)])
    body=outside*border
    return outside,body

def stroke(points,thickness):
    a=np.zeros((H*4,W*4),np.uint8)
    cv2.polylines(a,[np.int32(np.array(points)*4)],False,255,round(4*thickness),cv2.LINE_AA)
    return cv2.resize(a,(W,H),interpolation=cv2.INTER_AREA).astype(np.float32)/255

def navy_finish(fabric):
    # Piped expansion pleat, second cord, and a small stitched sample, not the
    # customer's branding from the flat-lay.
    pleat=[(408,326),(394,460),(445,458)]
    inside=polygon(pleat)
    fold=(x-408)/(np.maximum(1,y-326))
    dark=.37+.45*smooth((fold+.1)*4)
    fabric=mix(fabric,fabric*dark[...,None],inside)
    for line in [[pleat[1],pleat[0],pleat[2]],[(335,448),(341,452),(370,454),(436,454),(508,450)],
                 [(636,444),(713,448),(789,450),(806,448),(816,444),(827,432),(834,417)]]:
        fabric=mix(fabric,np.array([10,15,29]),stroke(line,3)*.68)
        fabric=mix(fabric,np.array([222,219,204]),stroke(line,1)*.88)
    label=Image.new('RGBA',(300,220))
    d=ImageDraw.Draw(label)
    font=ImageFont.truetype('/System/Library/Fonts/Supplemental/Georgia Italic.ttf',81)
    d.text((150,0),'Bella',font=font,anchor='mt',fill='#fff9e7')
    for j,c in enumerate(['#ff982d','#fffdeb','#248346']):
        d.rectangle((83,90+29*j,217,119+29*j),fill=c)
    d.ellipse((137,121,163,147),outline='#172957',width=3)
    for angle in np.arange(0,np.pi,.262):
        u,v=12*np.cos(angle),12*np.sin(angle)
        d.line((150-u,134-v,150+u,134+v),fill='#172957')
    mark=label.resize((74,54),Image.Resampling.LANCZOS).rotate(-2,resample=Image.Resampling.BICUBIC)
    patch=np.asarray(mark,np.float32)
    area=fabric[382:436,723:797]
    thread=(.84+.12*np.sin(y[382:436,723:797]*3)+area[:,:,1]/500)
    area[:]=mix(area,patch[:,:,:3]*thread[...,None],patch[:,:,3]/255)
    return fabric

def mesh(fabric,horse,mask):
    # Read stripe direction and folds directly from the cloth. Transmission
    # varies between the white yarn and the sheer bands, never through hardware.
    l=fabric.mean(2)
    bands=blur(l,3)-l
    fabric_only=smooth((l-100)/42)*smooth((blur(mask,3)-.68)/.32)
    for hardware in [
        [(306,338),(375,338),(375,361),(306,361)],
        [(305,380),(376,380),(376,406),(305,406)],
        [(466,371),(485,360),(559,470),(520,470)],
        [(580,470),(679,361),(698,375),(622,470)],
        [(402,470),(408,324),(423,324),(429,470)],
        [(249,225),(294,206),(309,228),(262,251)],
        [(278,265),(322,247),(339,267),(288,292)]]:
        fabric_only*=1-polygon(hardware)
    fabric_only*=1-stroke(seam,9)
    fabric_only*=1-stroke([(840,254),(851,302),(854,366),(844,431)],8)
    underlying=blur(horse,2)
    transmission=(.075+.21*smooth((bands+14)/28))*fabric_only
    # Outside the silhouette the second side of the sheet catches the light.
    through=mix(underlying,np.full_like(horse,178),smooth((y-415)/34))
    return mix(fabric,through,transmission)

def fitted(horse,source,index,covered):
    outer,body=geometry(index)
    mask=outer if covered else body
    fabric=source.copy()
    if index==0:fabric=navy_finish(fabric)
    if covered:
        # Raise the cover above the tips of the plaits on the original mare.
        height=np.interp(x,*zip(*crest))
        lift=np.interp(x,[233,250,280,316,364,410,460],[0,4,11,10,9,6,0])
        sample=(y+lift*smooth(1-(y-height)/73)).astype('float32')
        fabric=cv2.remap(fabric,x,sample,cv2.INTER_CUBIC)
        mask=cv2.remap(mask,x,sample,cv2.INTER_LINEAR)
    if index==2:fabric=mesh(fabric,horse,outer)
    if not covered:
        # Bind the exposed front opening a few pixels into the material.
        line=[(a+2,b+2) for a,b in seam]
        fabric=mix(fabric,np.array([[24,34,57],[31,31,34],[79,78,84]])[index],stroke(line,8))
        fabric=mix(fabric,np.array([218,215,209]),stroke(line,1.4)*(.95 if index==0 else .55))
    # Restrict cast shadows to Bella, not the wall or the gaps between legs.
    bay=rgb(assets/'bella.webp')
    on_horse=smooth((174-bay.mean(2))/40)
    shadow=(.36*np.roll(blur(mask,2),3,0)+.20*np.roll(blur(mask,6),6,0))*on_horse
    shaded=horse*(1-shadow[...,None])
    if index==0:
        # Cross the narrow webbing behind the near-side skirt.
        for pts in [[(620,444),(602,457),(574,467),(546,470),(526,469),(504,460),(486,446)],
                    [(529,446),(552,459),(580,469),(603,472),(619,470),(634,463),(652,446)]]:
            shaded=mix(shaded,np.array([10,13,22]),stroke(pts,13))
            shaded=mix(shaded,np.array([25,33,54]),stroke(pts,10))
            shaded=mix(shaded,np.array([61,69,87]),stroke([(a,b+4) for a,b in pts],.65))
    return photo(mix(shaded,fabric,blur(mask,.48)))

if __name__=='__main__':
    sources=root/'sources'
    sources.mkdir(exist_ok=True)
    for i,key in enumerate(designs):
        outer,body=geometry(i)
        assert np.all(body<=outer) and 115000<body.sum()<140000
        source=rgb(sources/(key+'.jpg'))
        for coat,asset in coats.items():
            horse=rgb(assets/(asset+'.webp'))
            for neck in ['off','on']:
                result=fitted(horse,source,i,neck=='on')
                result.save(out/f'{key}-{coat}-{neck}.webp',quality=96,method=6)
                print(key,coat,neck,flush=True)
