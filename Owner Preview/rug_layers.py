"""Extract lossless, camera-space maps from the approved photographic proof."""
import sys
from pathlib import Path

import cv2
import numpy as np
from PIL import Image

root = Path(__file__).resolve().parent
proof = root.parent / 'Dress Your Horse Proof' / 'rug-proof'
sys.path.insert(0, str(proof))
sys.dont_write_bytecode = True
from render import blur, crest, geometry, polygon, rgb, seam, smooth, stroke, x, y

out = root / 'assets' / 'rugs'
out.mkdir(exist_ok=True, parents=True)
grain = np.random.default_rng(174).normal(size=x.shape).astype('float32')

# Match the proof's lift over the mane in every channel, including trim.
height = np.interp(x, *zip(*crest))
lift = np.interp(x, [233,250,280,316,364,410,460], [0,4,11,10,9,6,0])
sample = (y + lift*smooth(1-(y-height)/73)).astype('float32')


def save(name, *channels):
    data = np.dstack(channels)
    fitted = cv2.remap(data, x, sample, cv2.INTER_LINEAR)
    crop = fitted[56:488, 224:896]
    image = Image.fromarray(np.clip(crop+.5, 0, 255).astype('uint8'))
    image.save(out / (name+'.webp'), lossless=True, method=6)


outer, body = geometry(2)
horse = rgb(root / 'assets' / 'bella.webp')
shadow = (.36*np.roll(blur(body,2),3,0)+.20*np.roll(blur(body,6),6,0))
shadow *= smooth((174-horse.mean(2))/40)
save('cut', blur(body,.48)*255, blur(outer,.48)*255, shadow*255)

# Keep the photographed metalwork and straps opaque even on sheer fabrics.
mesh = rgb(proof / 'sources' / 'mesh.jpg')
luma = mesh.mean(2)
tabs = [
    [(251,229),(295,208),(304,225),(262,247)],
    [(279,269),(322,249),(331,266),(289,287)],
    [(310,341),(371,341),(371,360),(310,359)],
    [(312,383),(371,385),(371,405),(312,401)],
    [(469,373),(484,365),(546,468),(523,469)],
    [(600,467),(632,440),(681,365),(695,375),(651,444),(628,467)]]
hardware = np.maximum.reduce([polygon(t) for t in tabs])*outer
hardware *= smooth((177-luma)/45) + smooth((luma-132)/45)*(
    ((abs(x-327)<9) & (y>332)) | ((abs(x-574)<91) & (abs(y-417)<11)))
web = np.maximum.reduce([stroke(path,12) for path in [
    [(620,448),(602,463),(574,471),(546,474),(526,473),(504,464),(486,450)],
    [(529,450),(552,463),(580,473),(603,476),(619,474),(634,467),(652,450)]]])
under = web*(1-outer)
web_colour = np.array([20,19,22])+blur(web,2)[...,None]*21
metal = smooth((luma-91)/51)
save('fittings', np.where((under>hardware)[...,None],web_colour,mesh*(.74+.32*metal[...,None])),
     np.maximum(blur(hardware,.44),under)*255)

hem = [(316,311),(325,332),(327,375),(327,427),(325,450),(329,459),
       (339,464),(366,466),(415,465),(509,460),(592,461),(637,458),
       (728,460),(795,461),(815,457),(830,447),(841,432),(848,404),
       (853,346),(850,299),(844,259)]
opening = [(239,80),(246,91),(249,113),(248,145),(246,180),(247,202),
           (257,222),(281,264),(301,297),(316,310)]
pleat = [(406,465),(414,332),(417,332),(424,463)]
lines = [hem,opening,pleat,[(a+2,b+2) for a,b in seam],
         [(853,339),(866,347),(880,349),(885,344)]]


def edging(width):
    return np.maximum.reduce([stroke(path,width) for path in lines])


binding = np.maximum(edging(8), polygon([(405,467),(409,327),(421,327),(427,467)]))
cord = edging(1.6)
collar = stroke(seam,23)
save('trim', binding*255, cord*255, collar*255)

# Separate the fine horizontal yarn from broad folds. Blend in the continuous
# ripstop photograph above the zebra insert, where the deep folds are strongest.
zebra = rgb(proof / 'sources' / 'zebra.jpg').mean(2)
navy = rgb(proof / 'sources' / 'navy.jpg').mean(2)
curve = np.interp(x,[425,459,503,552,600,641,685,729,773,809,847],
                  [405,373,344,322,310,307,310,322,340,363,396])
distance = np.where(x<425,410,curve)-y
valid = outer*(1-binding)*(1-hardware)
solid = valid*smooth((distance-5)/12)*smooth((x-235)/12)
base = blur(luma*valid,3.9)/np.maximum(.01,blur(valid,3.9))
smooth_light = (base-189)*1.36+142
upper = np.minimum(zebra,88)*2+33
smooth_light += (upper-smooth_light)*blur(solid,2)
smooth_light += grain*3
smooth_light *= 1-.35*blur(hardware,3)-.18*blur(binding,3)
smooth_light *= 1-.48*polygon([(407,466),(416,332),(423,465)])

# Sample the actual diamond stitch depressions; warp parallel channels and
# printed repeats with the same shoulder, flank and rump displacement.
fold = blur(base*valid,6)/np.maximum(.01,blur(valid,6))
u = x+6*np.sin((y-290)/68)+.045*(base-fold)
v = y+10*np.sin((x-410)/90)+.23*(base-fold)+.00018*(x-597)**2
diamond = 144+1.54*(navy-64)
safe = smooth((448-y)/6)*smooth((840-x)/7)*smooth((x-329)/9+10*smooth((309-y)/10))
safe *= 1-blur(np.maximum(edging(15),cv2.dilate(hardware,np.ones((11,11),np.uint8))),2)
diamond = smooth_light+(diamond-smooth_light)*safe
# Horizontal quilting: padded bands about 6 inches apart. Each band has a
# recessed stitch, a raised crown, and light from above so it reads as quilting.
period = 48
across = np.mod(v, period)
to_stitch = np.minimum(across, period-across)
stitch = np.exp(-(to_stitch**2)/(2*1.9**2))
puff = np.sin(np.pi*across/period)**1.15
slope = np.sin(2*np.pi*across/period)
quilted = smooth_light + 16*puff + 30*slope - 48*stitch
channel = smooth_light + (quilted-smooth_light)*safe
inside = blur(outer,1.2)
# Rounded binding and running thread along both sides of the tape.
thread = (edging(6)-edging(4))*(14+11*np.sin(2.2*(x+y)))
tape = 109 + grain*4 + thread + cord*36 + (base-186)*.60
save('cloth', *((layer+(tape-layer)*binding)*inside
                for layer in [smooth_light,diamond,channel]))

# Show rug: soft nap over the photographed folds, a turned-back collar
# with a rolled lip, and a clean rear edge that exposes the horse's tail.
lip = [(484,207),(470,232),(447,260),(420,285),(392,301),(368,309)]
turn = polygon(seam[:8]+lip[::-1])
shade = blur(smooth_light,1.6)
nap = shade + .22*np.maximum(shade-145,0) + grain*4
nap += turn*(19+9*np.sin((x+y)*.14)) - 47*blur(stroke(lip,5),2)
nap += 31*stroke([(a-2,b-3) for a,b in lip],2)
rear = smooth((np.interp(y,[260,288,330,382],[844,850,853,851])-x)/1.5)
# Isolate bright buckle faces so webbing can take the selected body dye.
buckles = ((abs(x-327)<10) & (y>332)) | ((abs(x-574)<91) & (abs(y-417)<11))
# Shadow the farther strap where the two bands cross below the hem.
near = stroke([(529,450),(552,463),(580,473),(603,476),(619,474),(634,467)],12)
cross_shadow = under*(1-near)*blur(near,4)
save('show', nap*outer+cross_shadow*255, buckles*hardware*255, rear*255)

# Reuse real zebra stripes in their original panel; repeat a clean swatch for
# straight cuts extending beyond that panel. Use local yarn contrast for fly.
swatch = zebra[339:450,548:632]
repeat = cv2.remap(swatch,(u-548).astype('float32'),(v-339).astype('float32'),
                   cv2.INTER_LINEAR,borderMode=cv2.BORDER_REFLECT)
animal = np.where((distance<-3)&(y<454)&(x>335)&(x<839),zebra,repeat)
stripe = smooth((luma-base+14)/28)
star = np.arange(10)*np.pi/5-np.pi/2
radius = np.tile([7,3],5)
tile = np.zeros((128,128),np.uint8)
cv2.fillPoly(tile,[np.int32(np.stack([64+4*radius*np.cos(star),
                                     64+4*radius*np.sin(star)],1))],255)
stars = cv2.remap(cv2.resize(tile,(32,32),interpolation=cv2.INTER_AREA),
                  (u+16*(v//32%2)).astype('float32'),v.astype('float32'),
                  cv2.INTER_LINEAR,borderMode=cv2.BORDER_WRAP)
check = (smooth(1.6-abs((u%36)-18)/6)+smooth(1.6-abs((v%36)-18)/6))*.38
check += .24*np.maximum(smooth(1.4-abs(u%36-4)),smooth(1.4-abs(v%36-4)))
save('prints', outer*smooth((animal-63)/150)*255, outer*stars, outer*check*255)
save('weave', stripe*outer*255, smooth(.5-distance/2)*255,
     (grain*15+128)*outer)
