import sys,os
sys.path.insert(0,os.path.abspath('blender'))
from studio import *
navy=mat('Deep Atlantic','102438',.21,.28)
tint=mat('Smoke','133447',.12,.26,.61)
def run(points,r,m):
 for a,b in zip(points,points[1:]):rod(a,b,r,m)
def rail(path):
 for x,y,z in path:cyl(x,y+.5,z,.025,1,chrome)
 for h in [.34,.66,1]:run([(x,y+h,z) for x,y,z in path],.035 if h==1 else .016,chrome)
# Transverse sections along a flared stem. Stern chines narrow toward keel.
stations=[(-22,3.86),(-21.51,4.46),(-20,4.9),(-17,5.08),(-12,5.21),(-6,5.26),(0,5.24),(5,5.1),(9,4.83),(13,4.32),(16,3.65),(19,2.81),(22,1.62),(24,.68),(25,.046)]
# Subdivide only the near plated surface. Keep rail stations at their original spacing.
def fair(points):
 out=[]
 for i,((x,r),(u,s)) in enumerate(zip(points,points[1:])):
  px,pr=points[max(i-1,0)];nx,nr=points[min(i+2,len(points)-1)]
  a=(s-pr)/(u-px);b=(nr-r)/(nx-x)
  for j in range(4):
   t=j/4
   out.append((x+t*(u-x),r+(s-r)*t*t*(3-2*t)+(u-x)*t*(1-t)*((1-t)*a-t*b)))
 return out+points[-1:]
plating=fair(stations)
def curve(x):return max(0,(x-8)/17)**2
def section(y,scale,narrow,rise):
 pts=[(x-narrow*(x/25)**5,y+rise*curve(x),s*w*scale) for s in [-1,1] for x,w in (plating if s<0 else reversed(plating))]
 return pts
layer('Cote')
loft([section(*a) for a in [(-2.48,.06,6,0),(-2.19,.52,5,0),(-1.67,.76,4,0),(-.9,.871,3,0),(-.14,.92,2.1,0)]],navy,True)
loft([section(-.14,.92,2.1,0),section(.052,.936,2,0)],red)
loft([section(*a) for a in [(.052,.936,2,0),(.32,.952,1.5,.072),(.68,.97,1,.18),(1.3,.987,.6,.38),(1.91,.996,.33,.71),(2.26,.999,.11,.98),(2.54,1,0,1.26)]],white,True)
loft([section(2.54,.998,0,1.26),section(2.63,.999,0,1.26)],oak)
for s in [-1,1]:
 path=[(x,2.63+1.26*curve(x),s*w*.978) for x,w in stations]
 rail(path)
 run([(x,2.39+1.26*curve(x),s*w*1.002) for x,w in stations],.078,chrome)
 for x,w in [(-17,5.08),(-15,5.14),(-13,5.19),(-11,5.22),(-9,5.24),(-7,5.25),(-5,5.26),(-3,5.25),(0,5.24),(2,5.18),(4,5.14),(6,5.06),(8,4.9),(10,4.72),(12,4.49)]:
  for r,d,m in [(.331,.189,navy),(.297,.21,chrome),(.249,.215,tv)]:rod((x,1.53,s*(w-.17)),(x,1.53,s*(w-.17+d)),r,m,n=20)
 # Recessed rubbing strake, aft quarter ventilation and rail sockets
 run([(x,2.21+1.15*curve(x),s*w*1.001) for x,w in stations],.028,navy)
 for x,y,z in path:cyl(x,y+.045,z,.061,.095,chrome,.045,n=8)
 for i in range(6):
  u=-19.49+.23*i
  rod((u,.99,s*(4.86+.011*i)),(u+.22,1.64,s*(4.91+.011*i)),.059,navy,n=8)
 rod((-15,-1.16,s*2.14),(-20.46,-2,s*2.14),.136,chrome)
 for j in range(5):
  t=j*tau/5
  rod((-20.42,-2,s*2.14),(-20.58,-2+.85*cos(t),s*2.14+.85*sin(t)),.19,gold,.107)
 box(-20.86,-1.59,s*2.14,.21,1.44,.81,navy,.09)
# Teak beach platform with paired stairs
box(-23,.49,0,4.8,.48,8.34,white,1.14)
box(-23,.76,0,4.84,.098,8.36,oak,1.14)
for j in range(18):box(-23,.814,-3.52+j*.414,4.12,.013,.018,wood)
for s in [-1,1]:
 for j in range(10):
  box(-24.03+j*.25,.819+j*.18,3.1*s,.34,.181,1.49,oak,.061)
 rod((-24,.85,s*3.9),(-21.52,2.61,s*3.9),.12,white)
 rod((-24,1.81,s*3.9),(-21.52,3.49,s*3.9),.038,chrome)
 rod((-25.62,-.83,s*.36),(-25.62,1.16,s*.36),.043,chrome)
 rod((-25.62,1.16,s*.36),(-25.11,.84,s*.36),.042,chrome)
for s in (-1,1):
 for j in range(9):
  box(-24.04+j*.25,.914+j*.18,3.1*s,.051,.009,1.34,wood)
 for j in range(3):rod((-25.39,.49,s*(.98+j*.71)),(-25.42,.49,s*(.98+j*.71)),.077,lamp)
for i in range(6):rod((-25.62,-.7+i*.28,-.36),(-25.62,-.7+i*.28,.36),.033,chrome)
sofa(-22.73,.82,0,3.52,mint,-pi/2)
layer('Deckhouse')
def cabin(x,y,w,d,h):
 # Curved glazing between continuous tapered coamings
 for a,b,k,l,m in [(0,.47,0,.19,white),(.47,.57,.19,.25,navy),(.57,h-.29,.25,1.32,tint),(h-.29,h,1.32,1.42,white)]:
  bottom=[(u,y+a,v) for u,v in rim(x-k*.36,0,w-k,d-k*.48,2.31,0,10)]
  top=[(u,y+b,v) for u,v in rim(x-l*.36,0,w-l,d-l*.48,2.31,0,10)]
  for loop in [bottom,top]:
   for i,(u,v,z) in enumerate(loop):
    if u<x-w*.35 and z>.82 and loop[(i+1)%len(loop)][2]<-.82:
     loop[i+1:i+1]=[(u,v,.82),(u,v,-.82)];break
  n=len(top)
  put(bottom+top,[(i,i+n,n+(i+1)%n,(i+1)%n) for i in range(n) if not (abs(bottom[i][2]+bottom[(i+1)%n][2])<.01 and bottom[i][0]<x-w*.35 and b<h-.1)],m)
 for s in [-1,1]:
  for j in range(8):
   u=x-w*.5+2.54+(w-5.08)*j/7
   rod((u,y+.37,s*(d*.5-.05)),(u-.21,y+h-.22,s*(d*.5-.32)),.052,navy)
cabin(-2.32,2.63,22.24,8.26,3.22)
cabin(.74,5.98,15.71,7.34,2.85)
for x,y,w,d in [(-4.62,5.79,28.21,9.34),(-1.77,8.76,21.86,7.99)]:
 box(x,y,0,w,.32,d,white,2.36,b=.043)
 box(x,y+.18,0,w-.18,.045,d-.34,oak,2.31)
 box(x,y-.19,0,w-.24,.06,d-.18,navy,2.21)
 for s in [-1,1]:
  rod((x-w/2+.38,y-3.08,3.33*s),(x-w/2+3.13,y-.16,3.33*s),.22,white)
  rail([(x-w/2+1.4+i*1.49,y+.2,s*(d/2-.29)) for i in range(7)])
for s in (-1,1):
 for x in (-18.65,-14.16,14.64,17.3):
  z=s*(4.48 if x<0 else 3.01);y=2.64+1.26*curve(x)
  for d in (-.119,.119):cyl(x+d,y+.083,z,.043,.19,chrome)
  rod((x-.262,y+.18,z),(x+.262,y+.18,z),.058,chrome)
for j in range(23):box(-17.38,2.638,-4.43+.4*j,7.65,.012,.018,wood)
for x,y in [(-20.48,2.64),(-16.52,6),(-10.38,8.97)]:
 sofa(x,y,0,5.1,fabric,pi/2)
 for s in [-1,1]:sofa(x+2.16,y,s*2.91,3.2,iv,pi if s>0 else 0)
 table(x+1.82,y,0,1.42,2.41,stone)
# Raised level teak foredeck
box(13.24,3.04,0,9.14,.84,6.1,white,1.22)
box(13.24,3.49,0,9.16,.074,6.12,oak,1.22)
for s in [-1,1]:
 for i in range(2):
  z=(1.03+i*1.21)*s
  box(14.7,3.74,z,2.46,.42,1.08,iv,.21,b=.07)
  box(15.59,4,z,.59,.19,1.04,mint,.091,b=.04)
 sofa(10.87,3.55,s*2.34,2.84,iv,pi if s>0 else 0)
cyl(12,3.93,0,1.71,.82,white,n=48)
cyl(12,4.35,0,1.54,.053,water,n=48)
for j in range(23):box(13.47,3.53,-2.81+.255*j,7.19,.006,.008,wood)
for y,r,m in [(4.332,1.61,chrome),(4.376,1.58,iv)]:
 run([(12+r*cos(i*tau/44),y,r*sin(i*tau/44)) for i in range(45)],.035,m)
for i in range(13):
 t=i*2.4;oval(12+sin(t),4.38,cos(t),.144,.06,.134,white)
# Mast and radomes
for s in [-1,1]:
 rod((-4,9,s*2.12),(-.8,11.51,s*1.26),.34,white,.21)
 oval(-2.24,11.91,s*1.22,1.5,1.66,1.51,white)
 cyl(-2.24,11.13,s*1.22,.47,.54,navy)
box(-1.71,11.24,0,3.93,.38,3.58,white,1.18)
cyl(-1,12.82,0,.138,3.16,chrome,.056)
box(-1,13.05,0,.27,.187,4,white,.13)
cyl(-1,14.51,0,.109,.25,lamp)
# Stowed anchor on the starboard bow
rod((20.95,3.42,2.17),(20.95,1.76,2.17),.084,chrome)
for s in [-1,1]:rod((20.95,1.76,2.17),(20.95+s*.52,2.17,2.17),.082,chrome,.169)
for j in range(9):
 x=20.95-.13*j
 run([(x+.119*cos(i*pi/4),3.44+.13*j+.127*sin(i*pi/4),2.17-.113*j+.051*(j%2)*cos(i*pi/4)) for i in range(9)],.022,chrome)
# Indirect deck strips, reading lamps and navigation colours
for s in [-1,1]:
 box(-6.21,5.59,s*4.29,18.74,.043,.068,lamp)
 box(-1.7,8.55,s*3.64,16.91,.043,.068,lamp)
 for x in [-11.08,-8.31,-5.02]:
  cyl(x,9.39,3.59*s,.034,.85,chrome)
  cyl(x,9.86,3.59*s,.076,.147,lamp)
 box(5.87,8.81,3.96*s,.48,.12,.14,mat('Starboard' if s==1 else 'Port','44f5ba' if s==1 else 'ff4329',.29,0,1,2))
 for i in range(4):
  u=-17+i*8
  box(u,2.32,s*(4.94 if i<3 else 4.72),1.26,.043,.057,lamp)
for x,y in [(-18.66,2.64),(-14.7,6),(-8.56,8.97)]:
 cyl(x,y+.973,0,.117,.31,lamp)
 cyl(x,y+1.14,0,.147,.041,br)
for i in range(24):box(-8.49,8.97,-3.04+.264*i,6.68,.009,.015,wood)
layer('In_Riviera')
box(-2.44,5.46,0,19.81,.11,6.72,sand,1.72)
for s in [-1,1]:
 box(-2.52,5.39,2.29*s,17.89,.043,.047,lamp)
 for i in range(52):box(-10.93+i*.33,5.41,2.76*s,.107,.065,.72,wood)
# inlaid salon rug
for j in range(18):box(-7.8,2.748,-2.67+j*.311,6.7,.007,.021,iv)

box(-3.29,2.65,0,18.81,.05,6.98,wood,.87)
for i in range(27):box(-3.27,2.68,-3.25+i*.25,18.19,.011,.012,oak)
box(-7.88,2.705,0,7.83,.072,6,mint,.91)
# Radial upholstery
for i in range(14):
 t=-1.48+i*.226;x=-7.6+2.61*sin(t);z=-2.61*cos(t)
 upholstery(x,3,z,.617,.546,1.02,iv,-t,i)
 box(-7.6+3.02*sin(t),3.34,-3.02*cos(t),.706,.73,.21,fabric,.095,-t,.06)
 if i%3==1:oval(x,3.45,z,.52,.42,.27,ink,-t)
for x in [-8.56,-6.87]:
 cyl(x,2.97,0,.46,.53,br);cyl(x,3.26,0,.83,.084,stone)
plant(-11.68,2.7,-1.8,1.97)
box(4.48,4.14,0,.17,3,7.31,wood)
for i in range(46):box(4.37,4.18,-3.48+i*.154,.083,2.82,.067,oak)
box(4.27,4.21,0,.14,1.73,3.21,tv)
table(-.82,2.69,0,4.21,1.7,stone)
for s in [-1,1]:
 for i in range(4):
  x=-2.31+i*.99
  chair(x,2.69,s*1.29,green,pi if s>0 else 0)
  cyl(x,3.515,s*.51,.19,.026,white)
for i in range(39):
 t=i*2.4;x=-.76+1.92*cos(t);z=.68*sin(t);y=4.81+.19*sin(4*t)
 rod((x,5.62,z),(x,y,z),.012,gold)
 oval(x,y,z,.134,.31,.134,lamp)
layer('In_Bridge')
box(-2.12,8.4,0,10.45,.08,5.93,iv,1.26)
box(.51,7.32,-.74,.18,2.66,5.25,oak)
bed(-3.28,6,-1.31,mint)
sofa(-3.21,6,1.79,3.73,iv,pi)
box(5.54,6.51,0,1.24,1.14,5.77,navy,.46)
for z in [-1.71,0,1.71]:
 box(5.14,7.31,z,.18,.73,1.49,dark)
 box(5.03,7.31,z,.064,.61,1.38,ink)
 for i in range(7):box(4.989,7.18+i*.042,z+.31*sin(i),.016,.013,.42,mint)
 for i in range(6):
  rod((4.98,7.562,z-.39+.14*i),(4.946,7.562,z-.39+.14*i),.032,lamp if i==2 else chrome,n=8)
 chair(3.82,6,z,ink,pi/2)
 cyl(4.91,7.21,z+.71,.024,.31,chrome)
 oval(4.91,7.39,z+.71,.118,.118,.118,wood)
layer('Quay')
# Existing pier ends at x=125, z=465
box(0,1.51,-9,60,.38,3.28,wood)
for i in range(149):box(-29.8+i*.403,1.72,-9,.389,.054,3.29,oak)
for i in range(13):
 x=-29+i*4.86
 for z in [-10.31,-7.69]:cyl(x,-5.59,z,.198,14.81,wood)
 cyl(x,1.93,-7.57,.151,.39,chrome)
 cyl(x,2.13,-7.57,.228,.084,chrome)
 if i%2==0:
  cyl(x,2.26,-10,.081,1.07,br);cyl(x,2.84,-10,.132,.26,lamp)
 if i in [1,3,8,10]:
  a=max(-20,min(x,17))
  run([(a,2.68,-4.12),((x+a)/2,1.76,-6.01),(x,2,-7.57)],.047,iv)
for x in [-16,-8,0,8,14]:
 rod((x,2.62,-4.96),(x,1.8,-5.54),.037,iv)
 oval(x,1.13,-5.54,.63,1.71,.63,white)
for s in [-1,1]:cyl(24+s*.37,.72,-7.14,.036,2.74,chrome)
for i in range(8):rod((23.63,-.39+i*.321,-7.14),(24.37,-.39+i*.321,-7.14),.037,chrome)
for x in [-18,0,18]:
 box(x,2.26,-9.8,.72,1.02,.67,white,.09);box(x,2.51,-9.44,.49,.21,.091,ink)
# World x212. Continue the estate walk at y=.55, flare out to a boarding head.
layer('Passerelle')
for j in range(81):
 z=-80+j*.39
 box(57,.496,z,2.39,.108,.38,oak,.021)
 if j%10==0:
  for s in [-1,1]:
   x=57+s*1.045
   cyl(x,-1.26,z,.115,4.86,wood)
   cyl(x,1.18,z,.13,.11,lamp)
   cyl(x,1.273,z,.14,.067,br)
   if j<80 and (j<60 or s==1):
    for k in range(6):
     def knot(q):return (x,1.02-.22*sin(q*pi/6),z+.65*q)
     rod(knot(k),knot(k+1),.024,sand,n=6)
for i in range(6):box(55.5,.492,-48.42+i*.39,5.42,.116,.38,oak)
for x in [53,58]:cyl(x,-1.6,-47,.124,5.26,wood)
for x in [56.6,57.4]:
 rod((x,-.82,-46.1),(x,1.16,-46.1),.036,chrome)
 rod((x,1.16,-46.1),(x,.54,-46.57),.036,chrome)
for i in range(6):rod((56.6,.57-i*.25,-46.1),(57.4,.57-i*.25,-46.1),.029,chrome)
layer('Rivage')
def sheer(y,k):
 return [(54.19+s*w*k,y+rise,z-53) for s in [1,-1] for z,w,rise in (sections if s==1 else reversed(sections))]
sections=[(-3.38,.84,0),(-3.06,1.08,0),(-1.8,1.17,0),(0,1.2,.04),(1.5,1.01,.14),(2.62,.57,.27),(3.22,.025,.34)]
loft([sheer(-.46,.31),sheer(-.08,.82),sheer(.38,.97),sheer(.63,1)],navy,True)
loft([sheer(.63,1.01),sheer(.69,1.01)],chrome)
loft([sheer(.69,.98),sheer(.76,.96)],oak)
for s in (-1,1):
 run([(54.19+s*w*.91,.84+r,z-53) for z,w,r in sections],.078,iv)
 for z in [-55.42,-51.42]:
  rod((55.24,.84,z),(55.97,.98,z+.18),.022,sand)
  oval(55.39,.446,z,.22,.69,.22,white)
for z in [-55.46,-53.74]:
 upholstery(54.19,.93,z,1.72,.22,.61,iv,0,2)
 box(54.19,1.17,z-.29,1.77,.58,.14,mint,.053)
box(54.19,1.13,-52.79,1.41,.74,.53,white,.14)
box(54.19,1.65,-52.64,1.49,.45,.062,tint,.027)
for s in [-1,1]:rod((54.19+s*.72,1.41,-52.64),(54.19+s*.72,1.88,-52.64),.026,chrome)
box(54.19,1.38,-53.07,.64,.26,.048,tv)
# Aft platform edge and navigation housings on Côte
layer('Deck trim')
for s in [-1,1]:
 run([(x,2.07+.84*curve(x),s*w*.999) for x,w in plating if x>10],.022,navy)
 for j in range(4):
  box(-23.43+j*.72,.815,2.05*s,.61,.009,.012,br)
 cyl(-2.24,11.9,s*1.22,.761,.035,navy,n=32)
for i in range(6):
 box(-9.95+i*.79,2.761,0,.023,.014,3.87,br)
output(os.path.join(os.path.dirname(__file__),'yacht'),True)
