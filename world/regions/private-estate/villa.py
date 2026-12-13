import os,sys
sys.path.insert(0,os.path.abspath('blender'))
from studio import *
root=os.path.dirname(__file__)
slate=mat('Patinated bronze','40504d',.48,.41)
def rail(x,y,z,w):
 for h in [.37,.73,1.04]:rod((x-w/2,y+h,z),(x+w/2,y+h,z),.035,br)
 for i in range(int(w)+1):cyl(x-w/2+i*w/int(w),y+.52,z,.033,1.04,br)
def glazing(x,y,z,w,h,n,door=False):
 for i in range(n+1):
  u=x-w/2+i*w/n
  box(u,y+h/2,z,.092,h,.18,br)
  if i<n and not (door and i==n//2):box(u+w/n/2,y+h/2,z,w/n-.08,h,.034,glass)
 for v in [.07,h-.07]:box(x,y+v,z,w,.14,.19,br)
def roof(x,y,z,w,d):
 box(x,y,z,w,.31,d,sand,.48)
 box(x,y+.21,z,w+.08,.119,d+.08,br,.48)
 loft([[(u,y+h,v) for u,v in rim(x,z,w-k,d-k,.46)] for h,k in [(.27,0),(1.25,6)]],slate)
 for s in [-1,1]:
  for i in range(int(w)-6):
   u=x-w*.5+3+i
   rod((u,y+.28,z+d*.5*s),(u,y+1.262,z+(d*.5-3)*s),.024,br)
def curtains(x,y,z,h):
 # Continuous folded drape, gathered at the rail and flared at the hem.
 rings=[]
 for j in range(6):
  t=j/5
  front=[(x+(i/64-.5)*(1.41-.25*t),y+.025+t*(h-.06),z+.096*sin(i*.97+.29*sin(i*.43+3*t))+.052*(1-t)**3) for i in range(65)]
  rings.append(front+[(a,b,c+.023) for a,b,c in reversed(front)])
 loft(rings,fabric,True)
 rod((x-.77,y+h,z),(x+.77,y+h,z),.032,br)
layer('Pavilions')
box(0,-2.36,.45,39,4.62,22,stone,1.65)
box(0,-.117,.45,39.1,.234,22.1,sand,1.69)
for side in [-1,1]:box(9.54*side,4.21,-7.35,14.92,8.42,.38,iv,.18)
for s in [-1,1]:
 x=s*12
 box(s*16.84,4.2,-.7,.32,8.4,13.88,stone)
 box(x,4.07,-.02,10.08,.26,18,sand,.79)
 box(x,3.9,.32,10,.08,16.9,wood,.75)
 for y in [0,4.2]:
  box(s*7,y+2,-1 if y else -2,.27,4,8 if y else 10,iv)
  box(s*7,y+2,6,.27,4,1.9,iv)
  glazing(x,y,6.08,9.67,3.92,5,True)
 for u in [-4.83,4.83]:
  box(x+u,4.21,7.16,.54,8.42,1.9,stone,.19)
  box(x+u,3.96,8.13,.12,6.44,.095,br)
  for h in [2.2,6.2]:box(x+u,h,8.21,.13,1.21,.11,lamp)
 rail(x,4.2,8.85,9.72)
 roof(x,8.36,-.35,11.52,19.96)
 for k in range(16):box(x-4.4+.58*k,8.09,7.47,.145,.24,4.1,wood)
 for i in range(14):box(s*17.1,4.09,-6.5+i*.84,.31,8.19,.18,oak)
box(0,4.055,-6.05,14,.29,2.32,stone)
rail(-2.35,4.2,-4.91,9.3);rail(6.12,4.2,-4.91,1.62)
glazing(0,0,6.74,13.64,8.53,7,True)
box(0,4.12,6.74,13.67,.17,.21,br)
box(0,6.36,6.74,1.88,4.28,.034,glass)
for s in [-1,1]:
 box(s*6.81,4.37,6.79,.62,8.74,1.31,sand,.21)
 box(s*6.81,4.5,7.48,.15,7.73,.13,br)
 for j in range(8):
  box(s*6.81,.54+j*1.08,6.79,.64,1.052,1.33,stone,.2,b=.014)
 for j in range(3):
  box(s*(1.95+j*1.95),.115,6.87,1.83,.12,.32,sand,.034)
 box(s*.98,2.01,6.81,.046,3.96,.08,gold)
for i in range(15):
 box(0,-1.84-i*.081,-10.59-i*.36,10+.22*i,3.68-.162*i,.53,sand,.16)
roof(0,8.77,-.21,16,19.3)
box(0,8.49,.08,13.93,.28,16.15,wood)
for i in range(26):box(i*.52-6.5,8.3,-.25,.132,.135,14.22,oak)
# Garden court with a recessed bronze portal
for s in [-1,1]:
 for i in range(6):box(s*(2.46+.71*i),3.86,-7.67,.36,7.72,.51,stone,.11)
 for i in range(12):box(s*(.09+.173*i),2.04,-7.61,.155,4.08,.18,wood)
 box(s*.25,1.95,-7.77,.068,1.3,.12,gold)
 cyl(s*3.65,2.21,-9.7,.27,4.42,stone)
 for h in [.2,4.24]:cyl(s*3.65,h,-9.7,.4,.23,br)
 box(s*2.33,2.12,-8.03,.12,2.19,.11,lamp)
box(0,4.5,-9,10.5,.39,4.2,sand,1.21)
glazing(0,4.7,-7.72,4.21,3.08,4)
# Lit terrace reveals, garden uplights and pool edge
for side in [-1,1]:
 for i in range(6):
  x=side*(8.54+1.41*i)
  cyl(x,3.82,7.94,.093,.033,lamp)
 for z in [9,12,15,18]:
  cyl(side*17.28,.34,z,.071,.68,br);cyl(side*17.28,.71,z,.11,.15,lamp)
 box(side*8.038,-.146,16,.025,.039,8.95,lamp)
layer('In_Salon')
for i in range(-6,7):box(i,0.007,0,.009,.012,13.41,stone)
for j in range(11):box(0,.007,-6.4+j*1.24,13.8,.013,.01,stone)
for s in [-1,1]:curtains(s*5.84,0,6.41,8.29)
for i in range(7):box(-5.68+i*1.087,1.94,-6.83,1.073,3.86,.58,stone,b=.024)
box(-2.4,2.19,-6.469,4.01,2.26,.156,dark,.064)
box(-2.4,2.19,-6.379,3.92,2.17,.034,tv)
box(-2.4,.61,-6.39,5.36,.39,.25,br)
box(-2.4,.57,-6.25,5.13,.16,.058,lamp)
box(-2.4,.2,-6.24,6.84,.39,.99,sand,.14,b=.04)
box(-1.91,.037,-1,8.12,.042,6.83,mint,.67)
box(-1.91,.061,-1,7.88,.012,6.59,mint,.6)
for i in range(24):box(-1.91,.068,-4.05+.26*i,7.46,.001,.019,sand)
for s in [-1,1]:
 for j in range(22):box(s*6.847,4.12,-6.5+j*.398,.092,8.21,.121,oak)
sofa(-1.88,.07,1.52,5.84,fabric,pi);sofa(-5.31,.07,-1.11,3.92,fabric,pi/2)
for x,z,r in [(-2.41,-1.12,1.07),(-.99,-.63,.59)]:
 cyl(x,.255,z,r*.61,.41,wood,r*.48,n=32)
 for k in range(30):
  a=k*tau/30
  rod((x+.605*r*cos(a),.07,z+.605*r*sin(a)),(x+.48*r*cos(a),.45,z+.48*r*sin(a)),.019,oak,n=6)
 cyl(x,.451,z,r*.96,.023,br,n=48)
 cyl(x,.497,z,r,.089,stone,n=48)
for i in range(3):box(-2.7,.58+i*.077,-1.26,.61,.074,.44,[ink,red,white][i],.02,i*.17)
oval(-1,.81,-.61,.43,.57,.43,br)
for i in range(3):frame(-5.41+i*2.05,6.43,-7.07,1.67,2.63,br)
for x in [-5.96,5.99]:plant(x,.02,4.74,2.21)
# Cantilevered stone spiral with twin curved strings and bronze guard
# Routed reveal under the hearth and honed limestone returns
for s in [-1,1]:
 box(-2.4+s*2.98,1.97,-6.475,.035,3.68,.042,lamp)
 for i in range(14):box(-2.4+s*(2.14+.051*i),1.99,-6.487,.019,2.9,.07,br)
box(-2.4,.182,-5.723,6.58,.044,.046,lamp)
for j in range(17):
 a=j*2.4
 oval(-1+.115*cos(a),1.34+.17*sin(4*a),-.61+.114*sin(a),.18,.12,.16,iv if j%4 else sun,n=8)
 rod((-1,.91,-.61),(-1+.115*cos(a),1.34+.17*sin(4*a),-.61+.114*sin(a)),.008,leaf,n=5)
for j in range(3):
 box(-1.88+(j-1)*1.77,.558,1.118,1.67,.015,.015,oak)
for i in range(2):
 x=-3.72+i*3.61
 box(x,.72,1.49,.68,.57,.29,ink if i else red,.132,.16,b=.077)
for s in [-1,1]:
 for i in range(4):box(5.89*s,2.94+i*.097,6.44,1.39,.041,.237,gold,.02)
# Woven throw draped over the long sofa. Surface follows seat, front lip and hem.
weft=mat('Sea silk','386c70',.92)
vs=[];faces=[]
for j in range(24):
 t=j/23
 for i in range(35):
  u=i/34;fold=.024*sin(29*u+2*t)+.011*sin(71*u-3*t)
  vs.append((-3.24+u*.79+.046*sin(t*4),.581+fold-.391*max(0,(t-.58)/.42)**1.32,1.685-1.19*min(t,.58)+fold*t))
  if j*i:
   k=j*35+i;faces.append((k-36,k-35,k,k-1))
put(vs,faces,weft,True)
for i in range(35):
 x,y,z=vs[-35+i];rod((x,y,z),(x+.009*sin(i),y-.063,z-.012),.004,iv,n=5)
# Three ceramic reliefs, over the travertine media wall
for j in range(3):
 x=-5.41+j*2.05
 for i in range(7):
  path=[(x+(.29+i*.054)*cos(t*pi/14),6.4+.11*j+(.51+i*.071)*sin(t*pi/14),-6.962) for t in range(-6,21)]
  for a,b in zip(path,path[1:]):rod(a,b,.018,[br,ink,gold][j],n=6)
layer('In_Helix')
def stair(t,r,h=0):
 a=t*pi
 return 3.92-r*sin(a),4.2*t+h,-2.11+r*cos(a)
for i in range(26):
 a=i/26;b=(i+1)/26
 ring=[stair(t,r) for t,r in [(a,1.64),(b,1.64),(b,3.04),(a,3.04)]]
 loft([[(x,4.2*b+h,z) for x,y,z in reversed(ring)] for h in [-.162,0]],sand,False,.013)
 for r in [1.71,2.96]:
  rod(stair(a,r),stair(b,r),.107,wood)
  rod(stair(a,r,1.05),stair(b,r,1.05),.046,br)
  rod(stair(a,r),stair(a,r,1.05),.023,gold)
  rod(stair(a,r,.57),stair(b,r,.57),.019,gold)
layer('In_Drops')
for i in range(74):
 t=i*2.4;r=.42+1.63*sqrt(i/74);x=-1.64+r*cos(t);z=-.88+r*sin(t);y=4.31+1.38*(r-.51)+.39*sin(i*3.7)
 rod((x,8.39,z),(x,y,z),.008,br,n=5)
 cyl(x,y+.324,z,.052,.085,gold,n=8)
 loft([[(x+r*cos(k*pi/4),y+v,z+r*sin(k*pi/4)) for k in range(8)] for v,r in [(-.32,.012),(-.14,.091),(.22,.073),(.31,.042)]],glass)
 oval(x,y,z,.087,.41,.087,lamp)
layer('In_Arcade')
box(-12,2.01,-2.01,9.67,4.02,.32,wood)
for i in range(71):box(-16.51+.13*i,1.95,-1.81,.055,3.91,.081,oak)
box(-12,1.97,-1.72,4.32,2.39,.116,tv,.05)
box(-12,.357,-1.32,5.44,.65,.84,dark,.09)
box(-12,.69,-1.31,5.59,.062,.89,stone)
box(-12,.14,-.89,5.21,.036,.04,lamp)
for s in [-1,1]:
 x=-12+s*3.54
 for j in range(5):
  y=.46+j*.68;box(x,y,-1.46,1.82,.081,.64,wood);box(x,y-.058,-1.21,1.67,.02,.03,lamp)
  if j%2:oval(x,y+.28,-1.41,.47,.47,.47,br)
  else:
   for k in range(9):box(x-.61+k*.139,y+.255,-1.42,.106,.42,.31,[ink,iv,red][k%3])
box(-10.23,.982,-1.25,.166,.52,.32,dark)
for s in [-1,1]:
 loft([[(u,y,v) for u,v in rim(-10.23+s*r,-1.25,.035,d,.014)] for y,r,d in [(.72,.126,.34),(.99,.09,.31),(1.33,.151,.42)]],white)
box(-12,.029,2.04,6,.04,5.62,ink,.42)
sofa(-12,.06,3.88,4.84,mint,pi)
box(-12,.249,1.96,2.87,.4,1.21,wood,.47)
box(-12,.486,1.96,2.91,.075,1.24,sand,.47)
for x in [-12.47,-11.53]:
 oval(x,.602,1.99,.37,.134,.166,white)
 for s in [-1,1]:
  oval(x+s*.139,.591,2.05,.114,.121,.24,white,s*.32)
  cyl(x+s*.088,.681,2,.027,.044,dark)
box(-12,.917,-1.06,.314,.391,.054,ink)
plant(-15.61,0,3.91,2)
layer('In_Library')
for y in [0,4.2]:
 for i in range(6):
  h=y+.32+i*.56;box(-12,h,-6.73,8.61,.078,.68,wood)
  for j in range(39):
   if j%10<8:box(-16+j*.208,h+.251,-6.72,.18,.422+.08*sin(j+i),.397,[oak,red,green,iv,ink][(i+j)%5])
 sofa(-12,y,-3.42,3.41,green,pi)
 if y:box(-12,6.26,-2.18,5.42,4.12,.18,wood);frame(-12,6.27,-2.03,3.41,1.72)
layer('In_Suite')
for y in [0,4.2]:
 for s in [-1,1]:
  box(12+s*2.11,y+1.86,-1.681,.048,3.59,.037,lamp)
 box(12,y+1.97,-1.91,7.14,3.94,.21,wood)
 for i in range(22):box(8.59+i*.328,y+1.92,-1.76,.304,3.76,.12,oak,.052)
 box(12,y+.032,1.31,5.92,.04,4.82,mint,.29)
 bed(12,y+.054,.14,ink if y else mint)
 frame(12,y+2.46,-1.62,2.17,1.34,br)
 for s in [-1,1]:
  curtains(12+s*3.77,y,5.84,3.87)
  cyl(12+s*1.63,y+3.05,-.51,.018,1.83,br)
  oval(12+s*1.63,y+2.08,-.51,.36,.67,.36,lamp)
  chair(12+s*1.03,y,7.29,green,-s*.39)
 table(12,y,7.36,1,.75)
 sofa(15.32,y,2.73,2.73,iv,-pi/2)
 box(9.26,y+1.98,-4.56,.14,3.96,4.91,stone)
 for j in range(6):box(7.63,y+1.62,-6.63+j*.74,.84,3.24,.709,wood)
 for x in [10.48,12.24]:
  box(x,y+.46,-6.49,1.67,.89,.9,oak)
  box(x,y+.96,-6.48,1.74,.14,.98,stone)
  oval(x,y+1.08,-6.44,.91,.22,.61,white)
  box(x,y+2.04,-7.08,1.36,1.49,.06,chrome)
  cyl(x,y+1.22,-6.82,.036,.41,gold)
 box(14.19,y+1.46,-6.11,.048,2.92,2.09,glass)
 cyl(15.42,y+2.74,-6.21,.36,.073,chrome)
 rod((15.42,y+2.74,-6.21),(15.42,y+3.94,-6.21),.032,chrome)
 loft([[(u,y+h,v) for u,v in rim(12.58,-3.93,w,d,d*.48)] for h,w,d in [(0,1.82,.72),(.76,2.48,1.16),(.76,2.29,.98),(.14,1.73,.55)]],white,True)
 cyl(11.14,y+.51,-3.96,.046,1.02,gold)
 rod((11.14,y+1,-3.96),(11.71,y+1,-3.96),.042,gold)
layer('Terraces')
# Recessed pool between two solid terraces
for s in [-1,1]:
 box(14*s,-2.34,15.93,11.97,4.61,9.22,stone,.22)
 box(14*s,-.066,15.93,12,.132,9.22,sand,.21)
 box(8.12*s,-.84,16,.31,1.65,9.35,white)
 for i in range(6):box(7.95*s,-.69,12.21+i*1.41,.046,.19,.31,lamp)
box(0,-2.87,16,16,2.54,9.21,ink)
box(0,-.92,20.51,16,1.64,.19,glass)
box(0,-.111,16,15.98,.028,8.93,water)
box(0,-.93,20.63,15.97,1.66,.028,water)
for i in range(40):box(-7.8+.4*i,-1.59,16,.016,.01,8.93,mint)
for i in range(22):box(0,-1.59,11.71+.4*i,15.89,.01,.016,mint)
for i in range(5):box(-6.36,-.32-.28*i,11.85+.41*i,3.16,.26,.48,mint)
def lounger(x,y,z):
 for s in [-1,1]:
  box(x+.41*s,y+.17,z,.078,.34,1.97,oak,.03)
 box(x,y+.35,z,1,.16,2.14,fabric,.07,b=.046)
 box(x,y+.52,z-.71,.98,.16,.52,iv,.07,b=.045)
 box(x,y+.45,z+.42,1.02,.035,.57,green)
def shade(x,y,z):
 cyl(x,y+1.46,z,.045,2.92,wood)
 cyl(x,y+2.73,z,2.24,.69,fabric,.11,12)
 for i in range(12):
  a=i*pi/6;rod((x,y+3.04,z),(x+2.21*cos(a),y+2.37,z+2.21*sin(a)),.022,wood)
for s in [-1,1]:
 for k in range(4):lounger(s*(9.81+k*2),0,16.74)
 for x in [10.81,14.81]:
  shade(x*s,0,14.53);cyl(x*s,.34,16.42,.32,.68,oak)
 sofa(s*12,0,10,4.26,green)
# East landing
cyl(31,-2.53,-3,10.74,4.56,stone,n=72)
cyl(31,-.17,-3,10.63,.16,slate,n=72)
for i in range(64):
 a=i*pi/32
 box(31+8*cos(a),-.08,-3+8*sin(a),.28,.025,.81,iv,0,-a)
 if i%4==0:cyl(31+10*cos(a),-.016,-3+10*sin(a),.139,.15,lamp)
for s in [-1,1]:box(31+s*2,-.07,-3,.91,.034,6.81,white)
box(31,-.07,-3,3.11,.034,.91,white)
box(20,-.19,-3,4,.28,3.67,stone)
for j in range(23):
 box(-7.7+j*.7,-.092,20.505,.69,.023,.11,stone)
layer('Botanic')
def palm(x,z,h):
 base=(x,-1,z)
 for j in range(14):
  p=(x+1.3*(j/13)**2,-1+(h+1)*(j+1)/14,z+.4*sin(j*.21))
  rod(base,p,.31-j*.009,wood if j%3 else oak,.29-j*.009);base=p
 for i in range(17):
  a=i*2.4;l=2.7+.72*sin(i);v=[]
  for j in range(11):
   t=j/10;r=l*t;b=.39*sin(t*pi)**.62
   for s in [-1,0,1]:v.append((p[0]+r*cos(a)+s*b*sin(a),p[1]+(2.4+.91*sin(i))*t-3.3*t*t-abs(s)*b*.6,p[2]+r*sin(a)-s*b*cos(a)))
  faces=[(k,k+1,k+4,k+3) for k in range(30) if k%3!=2]
  put(v,faces+[tuple(reversed(f)) for f in faces],leaf if i%2 else green,True)
for s in [-1,1]:
 for i,z in enumerate([-8,2,12,19]):
  if s<0 or i>1:palm(s*18.6,z,6.3+2.1*cos(i*4+s))
 for i in range(9):plant(s*17.62,.01,4+1.75*i,1.15+.42*sin(i))
 for i in range(6):box(7.31*s,-1.97,-11.15-i*.67,1.6,3.08-.32*i,.61,stone,.15)
 for j in range(4):
  x=s*(8.47+2.18*j)
  box(x,2.24,-7.59,1.53,3.67,.15,br)
  box(x,2.24,-7.69,1.39,3.42,.08,ink)
  for k in range(8):box(x-.64+k*.18,2.24,-7.77,.058,3.41,.12,oak)
  plant(x,-.02,-8.72,1.68)
for x,z in [(-14.6,-9.02),(-16.42,12),(15.1,-9)]:
 cyl(x,1.12,z,.21,2.31,wood,.134)
 for i in range(8):
  a=i*2.4;u=x+1.38*cos(a);v=z+1.38*sin(a);h=3.25+.42*sin(i*4)
  rod((x,1.36,z),(u,h,v),.12,oak,.05)
  oval(u,h,v,1.86,1.1,1.47,leaf)
  for j in range(7):
   xx=u+.83*cos(j);zz=v+.72*sin(j)
   for k in range(5):oval(xx+.073*cos(k*1.257),h+.22,zz+.073*sin(k*1.257),.149,.08,.098,iv,-k*1.257,6)
   oval(xx,h+.25,zz,.096,.093,.096,sun,n=6)
for i in range(21):
 a=i*.47;oval(-16+.42*cos(a),.15+i*.139,10.1+.42*sin(a),.85,.25,.61,gold,a)
for j in range(47):
 a=j*2.4;r=.67+1.13*(j%11)/11
 x=-16.41+r*cos(a);z=12+r*sin(a)
 oval(x,.32,z,.58,.66,.51,leaf if j%2 else green,n=7)
 oval(x,.72,z,.23,.26,.21,red if j%3 else sun,n=7)
layer('BeachClub')
# Boardwalk follows the surveyed slope at world x=212
for i in range(77):
 z=20.72+i*.402;y=-.105-i*.09
 box(-10,y-.078,z,2.46,.156,.411,oak)
 if i%5==0:
  for x in [-11.06,-8.94]:cyl(x,y-2.1,z,.107,4.32,wood)
box(-10,-8.17,51.4,15,2.33,5.37,wood,.43)
for i in range(3):lounger(-15+i*2.38,-7,51)
shade(-13.87,-7,49.87)
cyl(-5,-5.71,51,.07,2.58,chrome)
rod((-5,-4.43,51),(-5,-4.43,51.62),.054,chrome)
cyl(-5,-4.48,51.62,.18,.043,chrome)
box(-22,-3.66,15,7,7.24,11.73,stone,.63)
for x in [-24.81,-19.51]:
 for z in [10.14,19.89]:cyl(x,1.79,z,.123,3.64,wood)
roof(-22,3.63,15,7.69,12.25)
box(-22,.54,11,5,1.18,1.07,wood,.23)
box(-22,1.18,11,5.21,.143,1.17,stone,.19)
for i in range(5):chair(-24+i,.01,12,green,pi)
for z in [14.39,17.22]:
 table(-22,0,z,2.61,1.34,iv);cyl(-22,2.74,z,.33,.46,lamp)
 cyl(-22,3.27,z,.022,.71,br)
 for s in [-1,1]:
  for x in [-22.74,-21.26]:chair(x,0,z+s*1.04,green,pi if s>0 else 0)
sofa(-22,0,19.61,4.41,mint,pi)
output(root+'/villa',True)
