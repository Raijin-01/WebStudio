"""Run in Blender through the MCP. All geometry belongs to a new standalone scene.
Units are metres. X runs along the shopfronts. Negative Y faces the display plaque.
Static forms are batched by building and finish, retaining editable mesh islands.
"""
import bpy, math, random
from collections import defaultdict
from pathlib import Path
from mathutils import Vector
from mathutils.bvhtree import BVHTree
from math import sin, cos, pi
rng = random.Random(31)
ROOT = Path(__file__).resolve().parent.parent
scene = bpy.data.scenes.new("Yanaka • architectural miniature")
previous = bpy.context.window.scene
bpy.context.window.scene = scene
groups = {}
owner, finish, origin = "Display", "Surface", (0,0,0)
ink, frame, timber = "#33352e", "#564b3e", "#8e694c"
stone, ivory, glass = "#aca99a", "#e2dbbd", "#708e90"
def group():
    return groups.setdefault((owner,finish), [[],[],[],[]])
def rgb(hexcode):
    return tuple(int(hexcode[i:i+2],16)/255 for i in (1,3,5))
def shape(vs, fs, color, uv=None):
    v,f,c,u = group()
    n=len(v)
    v.extend(tuple(a+b for a,b in zip(p,origin)) for p in vs)
    f.extend(tuple(n+j for j in face) for face in fs)
    c.extend([rgb(color)]*len(vs))
    u.extend(uv or [(0,0)]*len(vs))
def box(x,y,z,w,d,h,col):
    a,b,c=w/2,d/2,h/2
    shape([(x+i*a,y+j*b,z+k*c) for k in (-1,1) for j in (-1,1) for i in (-1,1)],
      [(0,2,3,1),(4,5,7,6),(0,1,5,4),(1,3,7,5),(3,2,6,7),(2,0,4,6)],col)
def rod(a,b,r,col,sides=7,end=None):
    a,b=Vector(a),Vector(b)
    axis=(b-a).normalized()
    tangent=axis.cross(Vector((0,0,1)) if abs(axis.z)<.9 else Vector((0,1,0))).normalized()
    bitangent=axis.cross(tangent)
    vs=[p+radius*(tangent*cos(i*2*pi/sides)+bitangent*sin(i*2*pi/sides)) for p,radius in [(a,r),(b,r if end is None else end)] for i in range(sides)]
    fs=[tuple(reversed(range(sides))),tuple(range(sides,sides*2))]
    fs.extend((i,(i+1)%sides,(i+1)%sides+sides,i+sides) for i in range(sides))
    shape(vs,fs,col)
def tube(points,r,col):
    for a,b in zip(points,points[1:]): rod(a,b,r,col,5)
def block(x,y,z,w,d,h,col): box(x,y,z+h/2,w,d,h,col)
def tilepanel(x,y,z,w,h,index):
    global finish
    old=finish
    finish="Painted signs"
    l=(index%2)/2+.002; r=l+.496;t=1-(index//2)/4-.002;b=t-.246
    shape([(x-w/2,y,z-h/2),(x+w/2,y,z-h/2),(x+w/2,y,z+h/2),(x-w/2,y,z+h/2)],[(0,1,2,3)],"#ffffff",[(l,b),(r,b),(r,t),(l,t)])
    finish=old


# Laminated base, engraved plaque and sawn-edge grain.
box(0,0,-.62,27.1,20.4,1.12,"#795c44")
box(0,0,-1.19,26.8,20.1,.12,"#443a30")
box(0,0,-.09,27.12,20.42,.10,"#b19c79")
for i in range(145):
    x=rng.uniform(-13,13); y=rng.uniform(-9.7,9.7); z=rng.uniform(-1.15,-.15)
    box(x,-10.204,z,min(2*(13.5-abs(x)),rng.uniform(.3,3)),.012,.008,"#70513e")
    box(13.553,y,z,.012,min(2*(10.2-abs(y)),rng.uniform(.3,2)),.009,"#886b51")
box(5.7,-10.22,-.65,3.1,.09,.66,"#9c8257")
tilepanel(5.7,-10.274,-.65,2.96,.58,7)
owner="Lanes and gutters"
box(0,0,-.01,26.9,20.2,.12,"#81817b")
# Raised residential lots and paved verges. A cross lane runs between blocks.
for x,w in [(-4.85,16.95),(9.22,8.34)]:
    for y,d in [(5.8,8.45),(-4.86,6.35)]:
        box(x,y,.11,w,d,.16,"#c5c1b2")
        for yy in [y-d/2,y+d/2]:
            for i in range(math.floor(w/.82)):
                box(x-w/2+.41+i*.82,yy,.16,.79,.2,.16,"#b2b1a5")
for y in (-1.49,1.42,-8.45):
    for x in (-8,-1,9):
        box(x,y,.058,6.3,.075,.012,"#eae4ca")
for y in (-6,5):
    box(4.04,y,.057,.07,4.8,.015,"#dbd6c4")
for i in range(7): box(4.44,-1.14+i*.35,.067,.78,.17,.018,"#e2ddcd")
for x in [-11,-5,1.7,9.5]:
    for y in [-1.71,-8.18,1.6]:
        box(x,y,.195,.76,.25,.022,"#54564f")
        for i in range(8): box(x-.32+i*.09,y,.214,.026,.24,.018,"#a3a295")
for x,y in [(-8,0),(4.5,-4.4),(9,-9.3)]:
    rod((x,y,.04),(x,y,.065),.36,"#575b55",24)
    for i in range(6):box(x,y-.22+i*.085,.073,.47,.018,.01,"#929188")

def window(x,y,z,w,h,side=False,shoji=False):
    global finish
    def part(a,b,c,W,D,H,color):
        box(x+(b if side else a),y+(a if side else -b),z+c,D if side else W,W if side else D,H,color)
    part(0,0,0,w+.15,.12,h+.14,frame)
    finish="Window glass"
    part(0,.075,0,w,.045,h,"#c8b58f" if shoji else rng.choice(["#869b98","#829397","#637d81","#9aa8a2"]))
    finish="Surface"
    for i in (-1,0,1): part(i*w/2,.13,0,.05,.045,h+.035,ink)
    for i in ([0,.3,-.3] if shoji else [.26]):
        part(0,.13,i*h,w,.048,.035,frame)
    if shoji:
        for i in [-.32,-.16,.16,.32]:part(i*w,.136,0,.023,.045,h,frame)
    part(0,.12,-h/2,w+.2,.24,.08,"#bdb3a0")
def ac(x,y,z,side=False):
    def part(a,b,c,w,d,h,col):box(x+(b if side else a),y+(a if side else -b),z+c,d if side else w,w if side else d,h,col)
    part(0,0,0,.9,.39,.59,"#d0cbb7")
    for k in range(10):part(-.15,.207,-.19+k*.044,.47,.03,.017,"#777a6f")
    for k in range(4):part(.17+k*.047,.21,0,.018,.035,.4,"#a19f92")
    for k in (-.31,.31):part(k,0,-.35,.12,.4,.1,frame)
def balcony(x,y,z,w):
    box(x,y-.36,z,w+.22,.92,.16,"#a5a095")
    box(x,y-.8,z+.94,w+.22,.075,.09,ink)
    box(x,y-.8,z+.24,w+.22,.06,.055,frame)
    for i in range(int(w/.20)+1): box(x-w/2+i*.20,y-.8,z+.57,.035,.05,.76,"#625f53")
    for end in [-1,1]:box(x+end*w/2,y-.4,z+.94,.055,.81,.07,ink)
def roof(w,d,h,pitch,palette,metal=False):
    # Solid sloping planes with eave boards, alternating pan ribs and overlapping courses.
    w+=.83;d+=.86
    for sign in [-1,1]:
        outer=sign*d/2
        pts=[(-w/2,outer,h),(w/2,outer,h),(w/2,0,h+pitch),(-w/2,0,h+pitch)]
        shape(pts,[(0,1,2,3) if sign==-1 else (3,2,1,0)],palette[0])
        box(0,outer,h-.085,w,.145,.17,frame)
        for i in range(int(w/(.36 if metal else .23))+1):
            xx=-w/2+.06+i*(.36 if metal else .23)
            rod((xx,outer,h+.024),(xx,0,h+pitch+.024),.028 if metal else .061,rng.choice(palette),6)
        if not metal:
            for j in range(1,int(d/.62)):
                f=j*.31/(d/2)
                rod((-w/2,outer*(1-f),h+pitch*f+.038),(w/2,outer*(1-f),h+pitch*f+.038),.027,palette[-1],5)
        for end in [-1,1]:rod((end*w/2,outer,h),(end*w/2,0,h+pitch),.105,palette[-1])
    for end in (-1,1):
        x=end*(w-.83)/2
        shape([(x,-d/2+.3,h-.04),(x,d/2-.3,h-.04),(x,0,h+pitch-.07)],[(0,1,2) if end==1 else (2,1,0)],ivory)
    rod((-w/2-.08,0,h+pitch+.04),(w/2+.08,0,h+pitch+.04),.13,palette[-1],9)
def awning(y,z,w,colors):
    for i in range(18):
        x=-w/2+w/18*(i+.5);dx=w/36; c=colors[i%len(colors)]
        shape([(x-dx,y,z),(x+dx,y,z),(x+dx,y-.9,z-.32),(x-dx,y-.9,z-.32)],[(3,2,1,0)],c)
        box(x,y-.9,z-.41,2*dx,.06,.2,c)
def flatroof(w,d,h):
    box(0,0,h+.04,w+.32,d+.3,.2,"#adada2")
    box(0,0,h+.17,w,d,.06,"#92958b")
    for s in [-1,1]:
        box(0,s*d/2,h+.31,w+.17,.18,.38,"#d6d2bd")
        box(s*w/2,0,h+.31,.18,d,.38,"#d6d2bd")
    for x in [-w*.25,w*.19]:
        box(x,.5,h+.38,.91,.75,.42,"#d2d0c1")
        for i in range(8):box(x-.34+i*.095,.5,h+.6,.04,.57,.025,"#787e75")
def entrance(x,y,w=1):
    box(x,y,1.28,w,.13,2.12,"#51483a")
    window(x,y-.09,1.57,w*.74,1.29,shoji=True)
    box(x+w*.3,y-.19,1.13,.05,.10,.22,"#b9ac8b")
    box(x,y-.2,.24,w+.45,.66,.1,stone)
def building(key,X,Y,w,d,floors,wall,style):
    global owner,origin,finish
    owner=key;origin=(X,Y,.18);finish="Surface"
    h = 3.34 if style == 'mart' else 3.21 if style == 'flower' else floors*2.38+.12
    front=-d/2
    block(0,0,0,w+.13,d+.13,.24,"#a6a599")
    block(0,0,.22,w,d,h-.22,wall)
    timbered=style in ("tea","house","flower")
    if timbered:
        for x in [-w/2+.08,0,w/2-.08]:box(x,front-.035,h/2,.15,.14,h,timber)
        for z in [.43,2.36,h-.11]:box(0,front-.07,z,w+.08,.15,.14,frame)
        # Shiplap cladding with recessed shadows between staggered boards.
        for i in range(int((h-.35)/.19)):
            z=.35+i*.19
            box(w/2+.014,0,z,.044,d,.027,"#897968")
            box(0,d/2+.015,z,w,.04,.028,"#978675")
        for x in range(int(w/.14)):box(-w/2+x*.14,front-.055,.67,.027,.06,.78,timber)
    else:
        for i in range(1,math.ceil(h/.63)):
            box(w/2+.011,0,i*.63,.025,d,.018,"#b7b4a6")
        for i in range(floors):box(0,0,2.38*i+.22,w+.10,d+.1,.14,"#b4b3a4")
    for f in range(floors):
        z=f*2.38+1.39
        if f or style not in ["mart","flower","tea"]:
            for x in [-w*.25,w*.24]:
                if f==0 and x<0:continue
                window(x,front,z,w*.32,1.33,shoji=timbered)
        for y in [-d*.26,d*.25]:window(w/2,y,z,d*.27,1.11,True,shoji=style=="house")
        for x in [-w*.26,w*.22]:
            box(x,d/2+.02,z,w*.27,.08,1.11,frame)
            box(x,d/2+.07,z,w*.24,.04,.97,"#84938d")
        if f==1 or (f==2 and style=="asahi"):balcony(0,front,z-.91,w*.83)
    for s in [-1,1]:
        xx=s*(w/2-.07)
        rod((xx,front-.12,.22),(xx,front-.12,h-.16),.061,"#746f5f")
    if style in ["tea","flower","mart"]:
        window(-w*.19,front-.1,1.3,w*.48,1.8,shoji=style=="tea")
        entrance(w*.27,front-.08)
        if style=="mart":
            for i,(col,hh) in enumerate([("#42755b",.18),("#f1d2a2",.17),("#bb6747",.1)]):
                box(0,0,2.54+i*.16,w+.3,d+.32,hh,col)
            box(0,front-.2,3.02,w+.3,.27,.72,ivory)
            tilepanel(0,front-.344,3.02,w*.78,.68,0)
        else:
            awning(front-.16,2.5,w+.19,["#9d542e","#b3683f"] if style=="tea" else ["#597561","#efe7c6"])
            box(0,front-.11,2.9,w*.71,.15,.65,timber)
            tilepanel(0,front-.20,2.9,w*.69,.61,1 if style=="tea" else 2)
    else:entrance(-w*.25,front-.04)
    ac(w/2+.24,.13,.82,True)
    if floors>1:
        ac(w/2+.22,-d*.22,2.73,True)
        tube([(w/2+.11,-d*.22,2.68),(w/2+.13,-d*.22-.7,2.68),(w/2+.13,-d*.22-.7,.28)],.046,"#cecab9")
    if style in ["mart","asahi"]:flatroof(w,d,h if style!="mart" else max(h,3.34))
    else:
        palette={"tea":["#625e55","#777267","#555853"],"house":["#485864","#677782","#405362"],"flower":["#638076","#81958a","#4f6961"],"modern":["#965e49","#ae7257","#84533f"]}[style]
        roof(w,d,h if style!="flower" else 3.21,1.23 if style!="flower" else .8,palette,style in ["flower","modern"])
    if style=="asahi":
        tilepanel(0,front-.09,2.29,1.44,.45,3)
        # Outside stair and landings, steel stringers and handrails.
        for f in range(2):
            for i in range(13):
                box(-w/2-.57,-d/2+i*.29,.26+f*2.38+i*.18,1.03,.33,.12,"#92948a")
            tube([(-w/2-1.04,-d/2,.99+f*2.38),(-w/2-1.04,-d/2+3.5,3.16+f*2.38)],.044,frame)
            for i in range(5):rod((-w/2-1.04,-d/2+i*.85,.35+f*2.38+i*.52),(-w/2-1.04,-d/2+i*.85,1+f*2.38+i*.52),.033,frame)
        box(0,1.0,h+.93,1.8,1.7,1.65,"#d0c9b5")
        box(0,1,h+1.8,2,1.9,.14,"#999b92")
    if floors>=2:
        rod((w*.23,.8,h+.2),(w*.23,.8,h+2.36),.034,frame)
        box(w*.23,.8,h+2.22,1.35,.04,.04,ink)
        for i in range(6):box(w*.23-.61+i*.23,.8,h+2.23,.028,.67,.028,frame)
    origin=(0,0,0)
building("01 Suzume kissaten",-8.65,-5.04,5.5,3.85,2,"#d4bc98","tea")
building("02 Midori mart",-.65,-4.9,5.4,3.7,1,"#ddd6b9","mart")
building("03 Hana florist",9.6,-4.94,3.9,3.5,1,"#d8c6a8","flower")
building("04 Aoki residence",-8.75,5.63,5.5,5.4,2,"#cbb99d","house")
building("05 Akane house",-.89,5.68,5.13,5.0,2,"#e1ceb4","modern")
building("06 Asahi apartments",9.01,5.72,5.35,5.44,3,"#e0ddd0","asahi")

# Garden trees have a branched silhouette, many small irregular crowns and three leaf tones.
canopy_instances = defaultdict(list)
def tuft(x,y,z,r,col,elong=1):
    if owner=="Garden trees":
        canopy_instances[col].append(((x,y,z),(r*rng.uniform(.85,1.15),r,r*elong),rng.uniform(0,2*pi)))
        return
    vs=[(x,y,z-r*.8)]
    rings=4;sides=8
    for j in range(1,rings):
        lat=-pi/2+pi*j/rings
        for i in range(sides):
            a=2*pi*(i+.24*(j%2))/sides
            rr=r*rng.uniform(.83,1.13)
            vs.append((x+rr*cos(a)*cos(lat),y+rr*sin(a)*cos(lat),z+rr*sin(lat)*elong))
    vs.append((x,y,z+r*elong))
    fs=[]
    for i in range(sides):
        ni=(i+1)%sides
        fs.extend([(0,1+ni,1+i),(1+sides*2+i,1+sides*2+ni,len(vs)-1)])
        for row in range(2):
            a=1+i+row*sides;b=1+ni+row*sides
            fs.extend([(a,b,b+sides),(a,b+sides,a+sides)])
    shape(vs,fs,col)
greens=["#607043","#70834d","#78864b","#829454","#889454","#98a362","#566b40"]
def tree(x,y,h,r):
    global owner
    owner="Garden trees"
    rod((x,y,.18),(x+.09,y,h*.76),h*.055,"#746249",8,h*.021)
    for i in range(11):
        a=i*2.4;d=r*rng.uniform(.28,.8);px=x+cos(a)*d;py=y+sin(a)*d
        pz=h-(i/11)*r*1.15
        rod((x,y,h*.41),(px,py,pz),h*.026,"#786c52",6,.025)
        for j in range(14):
            ang=rng.random()*2*pi;rad=rng.random()*r*.52
            tuft(px+rad*cos(ang),py+rad*sin(ang),pz+rng.uniform(-.25,.35)*r,r*rng.uniform(.16,.34),rng.choice(greens),rng.uniform(.78,1.2))
def pot(x,y,s,flowers=False):
    global owner
    owner="Potted gardens"
    rod((x,y,.19),(x,y,.19+s*.66),s*.33,rng.choice(["#96725b","#b98760","#848578","#b3a58d"]),9,s*.43)
    rod((x,y,.16+s*.66),(x,y,.21+s*.66),s*.45,"#9b866a",9)
    for j in range(5):
        a=j*2.4;r=s*.31
        tuft(x+r*cos(a),y+r*sin(a),.29+s*.82,s*.32,rng.choice(greens),1.39)
        if flowers:tuft(x+r*cos(a),y+r*sin(a),.36+s*1.17,s*.14,rng.choice(["#cb9178","#e3c555","#e1d8b7"]))
for x,y,h,r in [(-12.1,7.5,5.0,1.65),(-5.1,8.45,4.5,1.51),(2.45,8.35,5.4,1.57),(12.15,8.4,4.87,1.37),(-12.21,-3.7,4.1,1.61),(6.25,-6.37,3.45,1.25),(12.13,-2.9,3.42,1.10),(-4.62,3.12,3.55,1.21)]:
    tree(x,y,h,r)
for x,y in [(-10,-7.5),(-11,-7.4),(-6.2,-7.4),(-5.65,-6.8),(-3.64,-6.75),(2.32,-6.6),(-11.7,2.5),(-6.6,2.55),(-3.6,3.0),(1.38,2.53),(6.6,2.4),(11.4,2.1)]:
    pot(x,y,rng.uniform(.5,.84))
for i in range(13):pot(7.5+(i%7)*.71,-7.19-(i//7)*.53,rng.uniform(.42,.69),True)
owner="Walls and fences"
for x,y,w in [(-8.7,9.47,8.3),(-.91,9.5,6.75),(9.1,9.29,7.3),(-8.75,2.2,4.2),(-2.11,2.14,3.7),(11.21,2.1,3.1)]:
    box(x,y,.62,w,.24,.91,"#a9aa97")
    box(x,y,1.1,w+.11,.32,.12,"#909484")
    for i in range(int(w/.71)):box(x-w/2+i*.71,y-.13,.64,.02,.023,.85,"#929584")
    box(x,y-.14,.66,w,.025,.025,"#919486")
for x,y,w in [(-8.5,-2.35,7.7),(9.2,-2.54,7.5)]:
    for i in range(int(w/.19)):box(x-w/2+i*.19,y,.79,.14,.13,1.2,rng.choice(["#947b5b","#816e53","#a38c68"]))
    for z in [.36,1.03]:box(x,y+.07,z,w,.12,.11,frame)

def vending(x,y,color):
    global owner,finish
    owner="Vending machines"
    block(x,y,.2,.99,.71,1.97,color)
    box(x,y-.364,1.61,.84,.035,.85,"#e4dfc6")
    for row in range(3):
        for i in range(6):
            px=x-.345+i*.137;pz=1.35+row*.245
            rod((px,y-.397,pz-.06),(px,y-.397,pz+.07),.044,rng.choice(["#bb6844","#748c62","#7a9da1","#d7b163","#eee8cc"]),6)
        box(x,y-.408,1.25+row*.244,.79,.065,.032,"#68766f")
    box(x,y-.377,.65,.64,.03,.19,ink)
    box(x+.32,y-.385,.96,.15,.035,.29,frame)
    box(x-.13,y-.38,.97,.43,.03,.095,"#efdfb3")
vending(2.64,-5.42,"#b74635");vending(2.65,-4.42,"#e0ded0")
def bicycle(x,y,c):
    global owner
    owner="Bicycles"
    for px in [-.59,.59]:
        for i in range(18):
            a=i*pi/9;b=(i+1)*pi/9
            tube([(x+px+.34*cos(a),y,.54+.34*sin(a)),(x+px+.34*cos(b),y,.54+.34*sin(b))],.035,"#41433e")
            if i%2==0:rod((x+px,y,.54),(x+px+.32*cos(a),y,.54+.32*sin(a)),.009,"#aaa99d",4)
    for pts in [[(-.59,.54),(-.16,1.03),(0,.51),(-.59,.54)],[(0,.51),(.37,1.04),(-.16,1.03)],[(.59,.54),(.37,1.04),(.33,1.23)]]:
        tube([(x+a,y,z) for a,z in pts],.036,c)
    box(x-.18,y,1.12,.27,.16,.066,ink);box(x+.35,y,1.24,.1,.43,.054,frame)
    box(x+.58,y,1.08,.31,.3,.21,"#9a998c")
bicycle(-5.6,-5.75,"#687e76");bicycle(-3.38,2.18,"#997851");bicycle(7.8,1.93,"#738082")
def kei(x,y,bed=True):
    global owner
    owner="Parked kei vehicles"
    c="#dadbc9" if bed else "#889c96"
    box(x,y,.66,1.52,2.96,.49,c)
    box(x,y-.69,1.17,1.46,1.22,.75,c)
    box(x,y-.69,1.62,1.52,1.34,.14,c)
    box(x,y-1.31,1.27,1.29,.045,.48,"#627a7d")
    for s in [-1,1]:
        box(x+s*.74,y-.67,1.28,.05,.89,.46,"#657c7f")
        box(x+s*.62,y-1.495,.79,.28,.055,.17,"#e5dcbc")
        for dy in [-.94,.94]:
            a=x+s*.72;b=x+s*.83
            rod((a,y+dy,.47),(b,y+dy,.47),.31,"#373c38",16)
            rod((b,y+dy,.47),(b+s*.018,y+dy,.47),.16,"#b0b1a2",12)
        box(x+s*.71,y+.64,.99,.11,1.63,.39,c)
    box(x,y+.64,.84,1.34,1.58,.09,"#adb1a2")
    box(x,y+1.43,.99,1.45,.12,.39,c)
    if not bed:
        box(x,y+.62,1.22,1.46,1.63,.8,c)
        for s in [-1,1]:box(x+s*.74,y+.60,1.32,.035,1.34,.4,"#63797a")
    box(x,y-1.5,.54,.39,.035,.16,"#e0bc66")
kei(6.13,-3.79);kei(-4.47,5.77,False)

owner="Utilities"
poles=[(-12.24,-7.91,6.5),(-5.05,1.88,7.9),(2.97,-7.7,6.65),(12.54,1.86,7.2),(2.76,9.3,7.2)]
for index,(x,y,h) in enumerate(poles):
    rod((x,y,.13),(x,y,h),.141,"#8f8b78",10,.093)
    rod((x,y,.23),(x,y,1.38),.149,"#bfa453",9)
    for j in range(3):rod((x,y,.39+j*.3),(x,y,.55+j*.3),.151,"#56574c",9)
    box(x,y,h-.43,1.47,.13,.13,frame)
    for dx in [-.55,0,.55]:
        rod((x+dx,y,h-.37),(x+dx,y,h+.04),.06,"#b1b1a2",7)
        for k in range(3):rod((x+dx,y,h-.28+k*.086),(x+dx,y,h-.24+k*.086),.107,ivory,8)
    rod((x+.26,y,h-1.92),(x+.26,y,h-1.18),.229,"#969c90",12)
    tube([(x,y,h-1.35),(x,y-.88,h-1.18),(x,y-1.18,h-1.24)],.054,frame)
    box(x,y-1.12,h-1.29,.29,.56,.14,"#777b70")
    finish="Lamp lenses";box(x,y-1.12,h-1.37,.23,.48,.04,"#f7e4b0");finish="Surface"
for a,b in [(0,2),(0,1),(1,3),(2,3),(1,4),(3,4)]:
    x,y,z=poles[a];xx,yy,zz=poles[b]
    for dx,dh in [(-.55,0),(0,0),(.55,0),(.08,-.98)]:
        pts=[]
        for i in range(15):
            t=i/14
            pts.append((x+dx+(xx-x)*t,y+(yy-y)*t,z+(zz-z)*t+dh-sin(t*pi)*(.66 if dh==0 else .94)))
        tube(pts,.024 if dh==0 else .039,"#3c403d")
for x,y in [(3.27,-1.87),(-12.45,1.76)]:
    rod((x,y,.15),(x,y,2.82),.044,"#adafa2",8)
    shape([(x-.35,y-.03,2.8),(x+.35,y-.03,2.8),(x,y-.03,2.21)],[(2,1,0)],"#a44736")
    box(x,y-.05,2.59,.29,.035,.067,"#e7debf")
    tilepanel(x,y-.06,2.05,.54,.22,5)

exec(compile((ROOT/"model/shop_details.py").read_text(encoding="utf8"),"shop_details.py","exec"))

# Make material batches and bake short-range ambient occlusion into mesh colors.
allverts=[];allfaces=[]
for vs,fs,_,_ in groups.values():
    off=len(allverts);allverts+=vs;allfaces.extend(tuple(i+off for i in f) for f in fs)
tree_bvh=BVHTree.FromPolygons(allverts,allfaces)
mats={}
for name in ["Surface","Window glass","Lamp lenses","Painted signs"]:
    mat=bpy.data.materials.new("Yanaka "+name);mat.use_nodes=True
    nodes=mat.node_tree.nodes;links=mat.node_tree.links;p=nodes.get("Principled BSDF")
    p.inputs["Roughness"].default_value=.44 if name=="Window glass" else .87
    if name=="Painted signs":
        img=bpy.data.images.load(str(ROOT/"model/signs.png"));img.pack()
        tex=nodes.new("ShaderNodeTexImage");tex.image=img
        links.new(tex.outputs["Color"],p.inputs["Base Color"])
    else:
        color=nodes.new("ShaderNodeVertexColor");color.layer_name="Color"
        links.new(color.outputs["Color"],p.inputs["Base Color"])
    mats[name]=mat
def linear(v):return v/12.92 if v<=.04045 else ((v+.055)/1.055)**2.4
for (name,material),(vs,fs,colors,uvs) in groups.items():
    mesh=bpy.data.meshes.new(name+" • "+material);mesh.from_pydata(vs,[],fs);mesh.update()
    ob=bpy.data.objects.new(name+" - "+material,mesh);scene.collection.objects.link(ob)
    mesh.materials.append(mats[material])
    if material=="Painted signs":
        uv=mesh.uv_layers.new(name="Sign atlas")
        for loop in mesh.loops:uv.data[loop.index].uv=uvs[loop.vertex_index]
    else:
        attr=mesh.color_attributes.new(name="Color",type="BYTE_COLOR",domain="POINT")
        data=[]
        for i,v in enumerate(mesh.vertices):
            n=v.normal;start=v.co+n*.055;occlusion=0
            for direction in [(0,0,1),(.65,.13,.76),(-.68,.13,.72),(.12,-.77,.62),(.06,.81,.58)]:
                direction=Vector(direction)
                if direction.dot(n)<-.12:continue
                hit,_,_,dist=tree_bvh.ray_cast(start,direction,2.1)
                if hit is not None:occlusion+=max(0,1-dist/2.1)
            shade=1-.066*occlusion
            data.extend([linear(min(1,c*shade)) for c in colors[i]]+[1])
        attr.data.foreach_set("color",data)
# Blender linked meshes become EXT_mesh_gpu_instancing groups in the delivery GLB.
for index,(color,placements) in enumerate(canopy_instances.items()):
    owner=f"Canopy {index+1:02d}"
    tuft(0,0,0,1,color)
    vertices,faces,colors,_=groups[(owner,"Surface")]
    mesh=bpy.data.meshes.new(owner)
    mesh.from_pydata(vertices,[],faces);mesh.materials.append(mats["Surface"]);mesh.update()
    attr=mesh.color_attributes.new(name="Color",type="BYTE_COLOR",domain="POINT")
    rgba=[]
    for v,c in zip(vertices,colors):
        shade=.87+.12*(v[2]+1)/2
        rgba.extend([linear(channel*shade) for channel in c]+[1])
    attr.data.foreach_set("color",rgba)
    parent=bpy.data.objects.new(owner,None);scene.collection.objects.link(parent)
    for i,(location,scale,rotation) in enumerate(placements):
        ob=bpy.data.objects.new(f"{owner} leaf cluster {i+1:03d}",mesh)
        scene.collection.objects.link(ob);ob.parent=parent
        ob.location=location;ob.scale=scale;ob.rotation_euler[2]=rotation
scene.world=bpy.data.worlds.new("Miniature studio")
source=ROOT/"model/Tokyo Miniature.blend"
export=ROOT/"public/models/yanaka.glb"
bpy.data.libraries.write(str(source),{scene},fake_user=True,compress=True)
bpy.ops.export_scene.gltf(filepath=str(export),use_active_scene=True,export_format="GLB",export_cameras=False,export_gpu_instances=True,export_lights=False,export_animations=False,export_yup=True,export_draco_mesh_compression_enable=True,export_draco_mesh_compression_level=6,export_draco_position_quantization=16)
bpy.context.window.scene=previous
result={"source":str(source),"glbBytes":export.stat().st_size,"objects":len(scene.objects),"faces":len(allfaces),"vertices":len(allverts)}

