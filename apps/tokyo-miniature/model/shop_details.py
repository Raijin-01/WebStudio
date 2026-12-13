"""Small-scale finish work. Executed inside the neighbourhood generator."""
# Shelves, packaged goods, sale notices and a glazed sliding door.
owner = "02 Midori mart"
for col in range(2):
    cx = -2.31 + col*1.12
    for row in range(3):
        z=.92+row*.38
        box(cx,-6.987,z,1.0,.08,.048,"#a8a079")
        for item in range(7):
            x=cx-.43+item*.143
            c=rng.choice(["#ac735a","#889678","#c7ac6d","#ded8bc","#718e91","#bdb18a"])
            hh=rng.uniform(.17,.26)
            box(x,-6.985,z+hh/2+.02,.09,.04,hh,c)
            box(x,-7.011,z+hh*.5,.072,.012,.048,"#dedaca")
    for s in [-1,1]:
        box(cx+s*.13,-6.984,2.12,.19,.012,.27,"#ebdfb9")
        box(cx+s*.13,-6.999,2.17,.15,.01,.05,"#ac5240")
owner="01 Suzume kissaten"
# A segmented indigo noren hangs clear of the door. A paper lantern marks the entrance.
for j in range(4):
    x=-7.69+j*.189; y=-7.22
    shape([(x,y,2.27),(x+.177,y,2.27),(x+.168,y-.026,1.78+(j%2)*.04),(x,y-.045,1.8)],[(3,2,1,0)],["#3f5155","#485858"][j%2])
    box(x+.085,y-.05,1.99,.065,.015,.12,"#c2c4ae")
rod((-7.85,-7.2,2.3),(-6.95,-7.2,2.3),.035,timber)
lx,ly=-6.36,-7.34
tube([(lx,-6.98,2.72),(lx,ly,2.72),(lx,ly,2.49)],.032,frame)
rod((lx,ly,1.83),(lx,ly,1.94),.14,ink,12)
rod((lx,ly,1.91),(lx,ly,2.06),.13,"#b45639",16,.27)
rod((lx,ly,2.06),(lx,ly,2.29),.27,"#bd593b",16)
rod((lx,ly,2.29),(lx,ly,2.45),.27,"#bc5637",16,.13)
rod((lx,ly,2.44),(lx,ly,2.5),.14,ink,12)
for j in range(5):rod((lx,ly,2.055+j*.055),(lx,ly,2.07+j*.055),.275,"#a44c36",16)
# A freestanding chalkboard with alternating strokes of hand lettering.
for x in (-10.15,-9.56):rod((x,-7.82,.18),(x,-7.67,.98),.034,timber)
box(-9.85,-7.76,.66,.64,.065,.75,timber)
box(-9.85,-7.805,.66,.55,.025,.64,"#3d4b40")
for j in range(5):box(-9.87,-7.824,.85-.085*j,.36 if j%2==0 else .24,.009,.019,"#dbd6bd")
# Rail-mounted laundry, with folded hems and individual pegs.
for owner,x,y,z in [("06 Asahi apartments",9.2,-2.19,4.25),("05 Akane house",-1.0,-2.38,4.28),("01 Suzume kissaten",-8.75,7.84,4.28)]:
    # Convert the camera coordinate into the Blender coordinate.
    y=-y
    rod((x-1.22,y,z),(x+1.22,y,z),.024,"#a7aaa0")
    for j,c in enumerate(["#c4c6b7","#7696a0","#d7bcb0"]):
        xx=x-.93+j*.65
        for k in range(5):
            w=.45/5; sag=sin(k*pi/5)*.03
            yy=y-.018*(k%2)
            shape([(xx+k*w,yy,z),(xx+(k+1)*w,yy,z),(xx+(k+1)*w,yy-.04,z-.62+sag),(xx+k*w,yy-.04,z-.64+sag)],[(3,2,1,0)],c)
        for dx in [.05,.39]:box(xx+dx,y,z+.025,.038,.065,.064,"#907b5d")
# Painted stop bars and raised pedestrian verge indicators.
owner="Lanes and gutters"
for x in [-11.2,-4.2,1.3,8.5]:
    for j in range(3):box(x+j*.66,-9.6,.059,.38,.08,.012,"#dbdacb")
# Small window boxes add a second scale of planting above the pavement.
for owner,x,y,z in [("01 Suzume kissaten",-9.5,-7.88,3.38),("06 Asahi apartments",9.8,2.08,3.36)]:
    box(x,y,z,1.20,.28,.25,"#916e54")
    for j in range(18):
        px=x+rng.uniform(-.54,.54);py=y+rng.uniform(-.1,.1)
        tuft(px,py,z+.19,rng.uniform(.09,.16),rng.choice(greens),1.1)
        if j%3==0:tuft(px,py,z+.29,.067,"#c98774")


# The apartments share their ground floor with a family rice-and-provisions counter.
owner="06 Asahi apartments"
box(10.4,2.91,2.36,2.21,.12,.48,timber)
tilepanel(10.4,2.835,2.36,2.13,.43,6)
for x in (10.06,10.65,11.24):
    box(x,2.55,.43,.52,.39,.38,"#a58a67")
    for j in range(3):box(x,2.335,.31+j*.11,.50,.025,.029,"#6e5b44")
    for j in range(4):tuft(x-.17+j*.11,2.52,.66,.094,"#a99d69")
