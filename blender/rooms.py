import sys,os
sys.path.insert(0,os.path.dirname(__file__))
from studio import *
def floor(m=stone):
 box(0,.015,0,11.56,.03,8.49,m)
 for x in range(-5,6):box(x,.033,0,.012,.004,8.49,wood)
def pendant(x,z,h=2.6):
 cyl(x,(3.8+h)/2,z,.016,3.8-h,br)
 cyl(x,h,z,.32,.22,br,.128);cyl(x,h-.119,z,.27,.026,lamp)
def sink(x,z):
 box(x,.46,z,1.28,.91,.65,oak);box(x,.93,z,1.36,.07,.69,stone)
 oval(x,1,z,.61,.18,.41,white);cyl(x,1.12,z-.22,.023,.34,chrome)
 rod((x,1.27,z-.22),(x,1.27,z),.024,chrome)
def home(num):
 layer('home'+str(num))
 # Street side window hoods, hinged shutters and open pergola variants.
 for side in (-1,1):
  u=side*4
  if num==0:
   box(u,3.18,4.78,3.91,.12,.89,wood,.046)
   for q in (-1,1):rod((u+q*1.61,2.71,4.53),(u+q*1.61,3.16,5.02),.033,br)
  if num==1:
   for q in (-1,1):
    for j in range(10):box(u+q*1.65,.49+.247*j,4.64,.49,.177,.07,green,.021,q*.49)
  if num==2:
   for q in range(12):box(u-1.68+q*.302,3.11,4.74,.094,.125,.77,oak)
   box(u,3.01,4.98,3.68,.11,.11,wood)
 floor([sand,oak,iv][num]);m=[green,mint,ink][num]
 # Sleeping wing with an offset entrance, bathroom at rear.
 box(1.52,1.72,-1.96,.13,3.44,4.65,iv)
 box(3.06,1.72,.4,3.2,3.44,.13,sand)
 bed(3.49,.04,-1.85,m)
 frame(3.42,2.42,-4.19,2.1,1.23)
 box(5.41,1.24,-2.47,.73,2.43,2.9,wood)
 for j in range(12):box(5.03,1.26,-3.81+j*.24,.04,2.34,.055,oak)
 box(-2.74,1.69,-3.1,.12,3.38,2.42,stone)
 box(-4.87,1.69,-1.91,1.9,3.38,.12,stone)
 sink(-3.63,-3.8);oval(-5.02,.34,-3,.53,.55,.82,white)
 cyl(-5.08,1.32,-3.82,.033,2.46,chrome);cyl(-5.08,2.55,-3.66,.19,.045,chrome)
 for i in range(4):
  x=-2.14+i*1.0
  box(x,.47,-3.79,.98,.91,.8,wood if num==1 else m)
  box(x,2.21,-4,.98,.77,.46,oak)
  box(x,.8,-3.366,.34,.026,.04,gold)
 box(-.64,.965,-3.8,4.02,.1,.88,iv)
 box(-1.77,1.023,-3.75,.83,.037,.63,dark)
 for x in [-1.97,-1.58]:cyl(x,1.048,-3.76,.144,.021,chrome)
 table(-.5+num*.26,.04,-1.49,1.52,.83)
 for s in [-1,1]:chair(-.51+num*.26,.04,-1.49+.71*s,m,pi if s>0 else 0)
 pendant(-.5,-1.52)
 box(-2.56,.052,1.58,4.29,.035,3.53,mint if num==2 else stone,.14)
 if num!=1:
  sofa(-2.59,.04,.18+.13*num,3.6,fabric)
  sofa(-4.76,.04,1.81,2,m,pi/2)
 else:
  sofa(-4.72,.04,1.58,3.2,iv,pi/2)
  chair(-2.19,.04,.15,green,-.3)
 cyl(-2.79,.29,1.79,.65,.44,wood);cyl(-2.79,.536,1.79,.7,.058,iv)
 box(.91,.32,1.98,.55,.49,2.39,wood)
 box(.9,1.21,1.98,.08,1.29,2.09,tv)
 frame(3.29,2.03,.48,1.88,1.37)
 plant(4.86,.04,3.48,1.4)
 for x in [-4,4]:pendant(x,1.41,2.88)
for i in range(3):home(i)
layer('market');floor(iv)
for x in [-3.7,-1.32,1.06]:
 box(x,.87,-.61,.14,1.7,4.62,ink)
 for j in range(5):
  y=.15+.38*j
  box(x,y,-.61,.94,.055,4.66,oak)
  for s in [-1,1]:
   for k in range(14):
    z=-2.72+k*.315;c=[red,sun,mint,green,ink,iv,blue][(int(x*3)+k//3+j)%7]
    if j%2:cyl(x+s*.26,y+.154,z,.115,.25,c,n=8)
    else:box(x+s*.26,y+.166,z,.28,.276,.25,c)
    box(x+s*.414,y+.159,z,.009,.064,.19,iv if c!=iv else red)
 box(x,1.05,1.765,.93,2,.14,ink)
 for side in [-1,1]:
  box(x+side*.443,1.08,1.85,.043,1.97,.074,oak)
 box(x,1.96,1.87,.83,.051,.042,lamp)
 for j in range(3):
  for k in range(3):
   u=x-.271+k*.271;y=.481+j*.44
   if x< -3:
    cyl(u,y-.039,1.89,.098,.211,[red,green,sun][k],n=12)
    cyl(u,y+.088,1.89,.098,.043,[red,green,sun][k],.046,n=12)
    cyl(u,y+.131,1.89,.043,.045,br,n=12)
   elif x<0:
    oval(u,y-.035,1.91,.252,.221,.23,[sun,green,red][j],n=10)
    rod((u,y+.06,1.91),(u+.046,y+.126,1.91),.015,leaf,n=5)
   else:cyl(u,y,1.89,.113,.289,[red,green,sun][(j+k)%3],n=10)
   if x<0:continue
   cyl(u,y+.158,1.89,.115,.029,br,n=10)
   box(u,y,2.006,.149,.081,.014,iv)
 for k in range(4):box(x,.29+k*.44,1.88,.95,.082,.31,oak)
for i in range(4):
 x=-4.3+i*2.82
 box(x,1.19,-3.88,2.62,2.34,.73,ink)
 for j in range(5):
  box(x,.26+j*.395,-3.48,2.43,.045,.25,white)
  for k in range(9):cyl(x-1.04+k*.26,.412+j*.395,-3.44,.086,.248,[red,sun,green,mint][(k//3+j+i)%4],n=7)
 for u in [-1.26,0,1.26]:box(x+u,1.21,-3.232,.046,2.17,.07,chrome)
 for j in range(9):box(x,2.069+j*.019,-3.416,2.3,.008,.084,br)
 for s in [-1,1]:box(x+s*.062,1.24,-3.23,.042,2.16,.045,chrome)
 box(x,2.28,-3.43,2.4,.083,.1,lamp)
 box(x,3.52,0,.23,.086,6,lamp)
box(4.95,.57,-.83,1.26,1.06,4.2,white,.09)
for z in [-2.31,-1.33,-.35,.63]:box(4.93,1.11,z,1.14,.051,.93,mint)
box(3.54,.59,2.61,2.6,1.13,1.08,green,.08);box(3.54,1.19,2.61,2.7,.12,1.18,wood,.08)
box(3.33,1.5,2.49,.62,.47,.22,tv)
box(2.79,1.268,2.79,.68,.028,.45,dark)
box(2.79,1.289,2.79,.12,.017,.32,red)
for s in [-1,1]:rod((4.14,1.79,2.6+s*.127),(4.56,1.96,2.6+s*.127),.021,br)
for k in range(8):box(4.37,1.3+k*.061,2.6,.55,.09,.39,sun,.045)
def place(x,z):
 cyl(x,.879,z,.162,.033,white)
 for u in [-.21,.21]:box(x+u,.868,z,.019,.02,.236,chrome)
 cyl(x+.21,.967,z-.18,.059,.19,iv)
def awning(m):
 for j in range(32):
  x=-5.81+j*.375;c=m if j%2 else iv
  box(x,3.37,6.04,.376,.09,2.46,c)
  box(x,3.25,7.24,.376,.27,.084,c)
  oval(x,3.12,7.24,.376,.25,.084,c,n=8)
 for x in [-5.75,5.75]:rod((x,2.41,6.22),(x,3.35,7.13),.035,br)
awning(green)
layer('cafe');floor(oak);awning(red)
box(-.46,.614,-1.26,8.42,1.16,1.38,wood,.15)
box(-.46,.107,-.548,8.19,.126,.074,br)
box(-.46,1.152,-.544,8.19,.03,.058,lamp)
for i in range(60):box(-4.51+i*.137,.61,-.562,.06,1.09,.068,oak)
box(-.46,1.233,-1.26,8.63,.102,1.56,sand,.12)
box(-2.53,1.667,-1.22,1.86,.78,.68,chrome,.11,b=.048)
box(-2.53,1.631,-.85,1.72,.46,.1,dark)
for x in [-3,-2.5,-2]:
 cyl(x,1.77,-.734,.074,.12,chrome)
 rod((x,1.7,-.73),(x+.21,1.69,-.52),.026,wood)
 cyl(x,1.39,-.73,.09,.16,white,.11)
 cyl(x,1.471,-.73,.088,.005,wood)
 cyl(x,1.297,-.73,.132,.021,iv)
 for j in range(7):
  t=j*pi/7;u=t+pi/7
  rod((x+.09+.055*sin(t),1.39+.054*cos(t),-.73),(x+.09+.055*sin(u),1.39+.054*cos(u),-.73),.011,iv,n=6)
 for j in range(4):box(x-.15+j*.092,1.968,-.863,.052,.029,.02,lamp)

cyl(-1.03,1.57,-1.3,.21,.58,dark);cyl(-1.03,2.01,-1.3,.17,.32,wood,.27)
for k in range(10):cyl(-3.21+.15*k,2.14,-1.18,.067,.16,iv)
for j in range(3):
 box(1.89,1.36+.32*j,-1.23,2.6,.035,.89,white)
 for i in range(7):oval(.78+i*.36,1.46+.32*j,-1.21,.25,.16,.31,[oak,red,wood][j])
for y in [1.32,1.68,2.071]:box(1.89,y,-.772,2.66,.029,.039,br)
for j in range(7):
 x=.78+j*.36
 for k in [-1,0,1]:oval(x+.064*k,1.824-.012*abs(k),-1.204,.088,.099,.249,iv,n=7)
for x in [.59,3.2]:box(x,1.67,-1.22,.03,.68,.91,br)
for x in [-3.6,-1.23,1.24,3.6]:pendant(x,-1.28,2.7)
for i in range(3):
 box(0,.59+.46*i,-3.91,10,.057,.52,wood)
 for j in range(21):cyl(-4.6+j*.45,.75+.46*i,-3.89,.112,.24,[mint,iv,green][j%3])
for x in [-4.2,-1.78,1.67,4.1]:
 cyl(x,.82,2.23,.55,.088,stone);cyl(x,.44,2.23,.079,.77,br)
 for s in [-1,1]:chair(x+s*.79,.04,2.23,green,-s*pi/2)
 cyl(x,.944,2.24,.099,.16,white)
plant(5,.04,-2.75,1.6)
for i in range(4):
 x=-3.6+i*2.4
 cyl(x,2.66,-1.28,.324,.034,oak)
for x in [-3,-2.5,-2]:
 cyl(x,1.918,-.819,.082,.039,br)
 rod((x,1.918,-.815),(x,1.918,-.77),.056,lamp)
for j in range(3):box(1.89,1.346+.32*j,-.78,2.64,.026,.038,br)
for x in [-4.2,-1.78,1.67,4.1]:
 cyl(x,.876,2.24,.169,.02,iv)
 cyl(x,1.026,2.24,.082,.008,wood)
 oval(x+.027,1.032,2.24,.051,.011,.095,iv,n=7)
for i in range(3):box(0,.561+.46*i,-3.712,9.92,.028,.045,lamp)

layer('hotel');floor(sand)
box(0,1.74,-3.63,6.25,3.43,.18,wood)
for j in range(40):box(-3+j*.154,1.76,-3.5,.054,3.38,.069,oak)
box(-.4,.673,-1.69,5.85,1.25,1.2,iv,.29,b=.086)
box(-.4,1.31,-1.69,5.89,.073,1.23,stone,.21)
for x in [-1.91,.64]:box(x,1.58,-1.82,.64,.41,.065,dark);pendant(x,-1.57,2.8)
for s in [-1,1]:
 sofa(4.72*s,.04,.9,2.77,mint,-s*pi/2)
 cyl(3.45*s,.46,1,.55,.12,oak);cyl(3.45*s,.23,1,.23,.42,br)
 plant(s*4.9,.04,3.4,1.55)
for i in range(4):
 x=3.19+i*.56
 box(x,.49,-2.92,.5,.91,.6,[ink,red,stone,wood][i],.089,b=.065)
 box(x,1.01,-2.92,.25,.088,.075,chrome)
for k in range(21):
 a=k*2.4;x=1.5*cos(a);z=1.6+.9*sin(a)
 cyl(x,3.24,z,.012,1.14,br);oval(x,2.66+.14*sin(a*4),z,.2,.44,.2,lamp)
layer('dining');floor(wood);awning(ink)
box(0,.64,-2.34,9,1.21,1,oak,.09);box(0,1.28,-2.34,9.14,.09,1.13,iv)
box(0,2.92,-3.42,4.74,.51,1.3,chrome)
for i in range(5):
 x=-4+i*2;box(x,.59,-3.69,1.92,1.09,1,chrome)
 cyl(x,1.36,-3.56,.32,.42,br)
for x in [-3.63,0,3.63]:
 for z in [-.51,2.25]:
  table(x,.04,z,1.66,1.02,iv);pendant(x,z,2.24)
  for s in [-1,1]:
   for u in [-.43,.43]:
    chair(x+u,.04,z+.86*s,red,pi if s>0 else 0)
    place(x+u,z+.27*s)
  cyl(x,1.06,z,.046,.42,lamp)
layer('dive');floor(stone)
for j in range(11):
 x=-4.92+j*.67
 cyl(x,.78,-3.48,.231,1.45,chrome)
 cyl(x,1.49,-3.48,.231,.25,chrome,.093)
 cyl(x,1.68,-3.48,.063,.18,br)
 for y in [.31,1.14]:cyl(x,y,-3.48,.236,.084,sun)
for x in [-4.92,-3.98,-3.04,-2.1]:
 box(x,1.6,-.93,.54,.94,.23,ink,.092)
 box(x,1.82,-.801,.41,.33,.047,blue)
 for s in [-1,1]:
  rod((x+.255*s,1.9,-.93),(x+.419*s,1.17,-.93),.094,dark)
  rod((x+.126*s,1.24,-.93),(x+.14*s,.31,-.93),.113,ink)
 cyl(x,2.16,-.93,.023,.29,chrome)
rod((-5.52,2.31,-.93),(-1.56,2.31,-.93),.047,chrome)
for x in [-5.52,-1.56]:cyl(x,1.17,-.93,.047,2.32,chrome)
for i in range(4):
 box(4.82,.35+i*.55,0,1.13,.08,4.5,oak)
 for k in range(9):
  z=-1.83+k*.45
  if i<2:oval(4.72,.48+i*.55,z,.92,.133,.31,[blue,sun,green][k%3])
  else:
   for s in [-1,1]:oval(4.42,.52+i*.55,z+s*.091,.126,.151,.182,mint)
box(2.25,.63,1.96,3.3,1.18,1.16,ink,.12);box(2.25,1.26,1.96,3.48,.11,1.3,oak,.11)
box(2.06,1.55,1.97,.68,.5,.14,dark)
# External stair to guest gallery on the side away from the fuel canopy.
for i in range(24):
 z=-2.68+i*.306;y=4*(i+1)/24
 box(-7.19,y-.067,z,1.72,.134,.326,stone)
 if i%2==0:cyl(-8,y+.46,z,.024,.95,br)
for x in [-8,-6.39]:
 rod((x,.03,-2.84),(x,3.89,4.55),.104,br)
rod((-8,1.1,-2.68),(-8,5,4.56),.041,br)
box(-7,3.87,5.34,2.24,.26,1.62,stone)
for x in [-8,-6.43]:cyl(x,1.86,5.95,.116,4.2,br)
layer('suites');floor(oak)
# Two guest rooms with independent doorways onto the shared gallery
box(0,1.76,-1.04,.16,3.49,6.44,sand)
for s in [-1,1]:
 box(s*2.11,1.76,2.16,4.1,3.49,.15,iv)
 bed(2.32*s,.04,-1.87,mint if s<0 else red)
 frame(2.34*s,2.13,-4.14,2.8,1.19)
 box(5.34*s,1.32,-2.9,.71,2.59,2.43,wood)
 table(2.41*s,.04,.94,1.52,.72,stone)
 chair(2.47*s,.04,.28,ink)
 box(2.44*s,1.73,2.049,2.32,1.35,.09,tv)
 pendant(2.32*s,3,2.94)
 box(s*4.93,2.98,2.15,1.54,.93,.15,wood)
 plant(5.27*s,.04,3.24,1.31)
layer('terrace')
for x in [-4,4]:
 table(x,.047,5.47,1.35,.81,iv)
 for s in [-1,1]:chair(x+s*.89,.047,5.47,mint,-s*pi/2)
 cyl(x,.962,5.47,.078,.182,white)
output('blender/rooms')
