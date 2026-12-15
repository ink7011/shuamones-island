purple=name=='X01'
layer(name)
paint=mat('Provence Purple' if purple else 'Capri Blue','ad88bf' if purple else '0ea7ea',.21,.62)
smoke=mat('Laminated','27343e',.072,.19,.47)
carbon=mat('Carbon weave','1c2027',.33,.43)
rimMetal=mat('Satin titanium','bfc0be',.22,.86)
tyre=mat('Tread rubber','191a1c',.78)
ceramic=mat('Forged ceramic','606162',.43,.77)
saddle=mat('Nappa','573e62' if purple else '995735',.54)
cal=mat('Caliper','e5a126' if purple else '128bd9',.32,.38)
led=mat('Matrix','d6faff',.13,0,1,2.2)
tail=mat('Vermilion','ff2917',.17,0,1,1.65)
# Curvature-continuous shoulders with semicircular reveals
axles=(-1.39,1.36)
def profile(x):
 r=min(abs(x-a) for a in axles)
 end=max(0,(x-1.54)/.72)
 w=.90+.089*math.exp(-3*r*r)-.134*end**2-.08*max(0,-x-1.93)**2
 crown=.656+.163*math.exp(-2.8*r*r)-.215*end**1.62+.067*max(0,-x-1.53)
 hood=.652-.247*max(0,(x-.66)/1.59)**1.4+.074*math.exp(-3*(x+1.45)**2)
 return w,crown,hood
xs=[-2.24+i*4.5/116 for i in range(117)]
for a in axles:
 xs=[x for x in xs if abs(x-a)>.396]+[a-.395*cos(pi*i/36) for i in range(37)]+[a-.3951,a+.3951]
rows=[]
for x in sorted(xs):
 r=min(abs(x-a) for a in axles);w,h,c=profile(x)
 low=.146 if r>.39501 else .359+sqrt(max(0,.395**2-r*r))
 shoulder=max(low+.019,h*.771)
 side=[(.117,.624),(low,.812),(low,w-.027),(low+.007,w-.012),(shoulder,w-.007),(h-.029,w),(h,w-.018),(h+.007,w-.072),(h-.018,w*.843),(c+.052,w*.69),(c+.008,w*.558),(c,.13)]
 rows.append([(x,y,z) for y,z in side]+[(x,y,-z) for y,z in reversed(side)])
loft(rows,paint,True)
for s in (-1,1):
 for x in axles:
  z=s*.83
  def pt(a,r,d):return x+r*cos(a),.358+r*sin(a),z+s*d
  # Rounded tyre shoulders and staggered shoulder sipes
  for r,d,t,m in [(.308,.027,.049,tyre),(.308,-.067,.049,tyre),(.276,.124,.011,rimMetal),(.214,.103,.004,chrome)]:
   torus(x,.358,z+s*d,r,t,m,56)
  rod(pt(0,0,-.106),pt(0,0,.106),.329,tyre,n=60)
  rod(pt(0,0,-.061),pt(0,0,.035),.357,tyre,n=60)
  for i in range(44):
   a=tau*i/44
   rod(pt(a,.355,-.055),pt(a+.048,.355,.045),.003,carbon,n=4)
  for r,d,m in [(.291,.107,tyre),(.27,.113,carbon),(.199,.117,ceramic),(.088,.12,carbon),(.056,.137,rimMetal),(.036,.145,carbon)]:
   rod(pt(0,0,d-.005),pt(0,0,d),r,m,n=44)
  box(x-.151,.372,s*.953,.073,.214,.023,cal,.011,b=.004)
  for i in range(5):
   a=tau*i/5+.31
   rod(pt(a,.044,.137),pt(a,.044,.145),.008,chrome,n=6)
   for k in (-1,1):
    pts=[]
    for radius,ang,depth,width in [(.05,a,.136,.014),(.127,a+k*.116,.147,.013),(.263,a+.096+k*.227,.134,.008)]:
     pts.append([pt(ang+j*width/radius,radius,depth+l*.007) for j,l in [(-1,-1),(1,-1),(1,1),(-1,1)]])
    loft(pts,rimMetal)
   for j in range(6):rod(pt(a+j*.19,.173,.117),pt(a+j*.19,.173,.119),.006,dark,n=5)
  tube([(x+.393*cos(i*pi/34),.359+.393*sin(i*pi/34),s*(profile(x+.393*cos(i*pi/34))[0]-.022)) for i in range(35)],.009,carbon,6)
 # continuous rocker, door shut-line, side scoop and mirrors
 loft([[(x,y,s*(profile(x)[0]+d)) for y,d in [(.105,-.13),(.112,.026),(.139,.036),(h,.006),(h,-.132)]] for x,h in [(-.988,.316),(-.625,.212),(.65,.176),(.956,.207)]],carbon)
 tube([(x,y,s*(profile(x)[0]+.002)) for x,y in [(-.8,.676),(-.68,.266),(-.55,.211),(.59,.214),(.754,.282),(.784,.613)]],.006,carbon)
 seal([(x,y,s*(profile(x)[0]+.006)) for x,y in [(-.94,.563),(-.88,.253),(-.68,.245),(-.22,.45)]],carbon)
 rod((.46,.775,s*.711),(.29,.806,s*.975),.027,carbon)
 oval(.273,.839,s*.994,.233,.102,.186,paint)
 oval(.198,.845,s*1.006,.096,.071,.154,smoke)
 # Front shoulder vent and hood swage
 for j in range(3):
  x=.98+.061*j
  w,h,c=profile(x)
  rod((x,h+.006,s*(w-.105)),(x+.012,h+.006,s*(w-.024)),.009,carbon,n=6)
 tube([(x,profile(x)[2]+.014,s*(.356+.07*sin((x-.9)*2.6))) for x in [.91+.079*j for j in range(17)]],.009,paint)
 # Faceted recessed lamp pocket flowing into fender line
 path=[(1.65,.764),(1.99,.59),(2.204,.485),(2.13,.734),(1.87,.821)]
 def lens(x,z,dy=0):
  w,h,c=profile(x);k=min(1,max(0,(z/w-.55)/.29))
  return x,c+(h-c)*k+.05+dy,z*s
 seal([lens(*v) for v in path],carbon)
 tube([lens(*v,.013) for v in path[:3]],.011,led)
 for j in range(3):
  p=lens(1.897+j*.078,.718-.033*j,.024)
  oval(*p,.068,.031,.053,led,n=9)
 # Front ducts with inset grille
 def nose(u,v,d=0):return 2.278+d,v,s*u
 pts=[(.16,.137),(.345,.384),(.748,.373),(.818,.224),(.701,.127)]
 seal([nose(*v) for v in pts],carbon)
 tube([nose(*v,.01) for v in pts+[pts[0]]],.012,paint)
 for j in range(4):
  for k in range(8-j//2):
   u=.317+.049*k+.024*(j%2);v=.173+.044*j
   rod(nose(u,v,.005),nose(u+.026,v+.026,.005),.0027,ceramic,n=4)
   rod(nose(u+.026,v+.026,.005),nose(u+.05,v,.005),.0027,ceramic,n=4)
 tube([(-2.256,y,s*z) for z,y in [(.12,.584),(.55,.59),(.788,.607),(.865,.56),(.77,.502),(.46,.512)]],.016,tail)
 for x in [-2.25]:
  rod((x,.234,s*.692),(x-.05,.234,s*.692),.086,chrome)
  rod((x-.05,.234,s*.692),(x-.053,.234,s*.692),.073,carbon)
 if purple:rod((-1.69,.711,s*.455),(-2.055,.998,s*.455),.038,carbon)
 # Bolstered seat
 oval(-.307,.807,.342*s,.211,.481,.452,saddle)
 for j in (-1,1):
  oval(-.229,.793,.342*s+.185*j,.18,.368,.119,carbon)
  rod((-.133,.694,.342*s+.161*j),(-.184,.954,.342*s+.133*j),.005,iv)
 box(-.336,1.024,.342*s,.121,.14,.237,saddle,.047,b=.018)
# Lower intake, gloss surround, splitter scallops
for sign in [-1,1]:
 tube([(2.267,.37,.33*sign),(2.298,.127,.166*sign),(2.305,.118,0)],.017,paint)
 for i in range(9):
  z=sign*(.016+i*.021)
  rod((2.278,.144,z),(2.268,.304,z*1.35),.004,ceramic,n=5)
 if not purple:
  tube([lens(x,z,.016)[:2]+(abs(lens(x,z,.016)[2])*sign,) for x,z in [(1.86,.813),(2.137,.737),(2.183,.602)]],.009,led)
seal([(2.267,.123,-.17),(2.267,.344,-.29),(2.267,.344,.29),(2.267,.123,.17)],carbon)
box(2.157,.104,0,.306,.043,1.78,carbon,.119)
box(-2.225,.419,0,.076,.326,1.658,carbon,.03)
for i in range(7):box(-2.192,.164,(i-3)*.172,.216,.127,.016,carbon)
if purple:
 loft([[(x,1.03+.056*(abs(z)**3)+h,z) for x,h in [(-2.239,0),(-2.199,.032),(-1.929,.008),(-1.931,-.012),(-2.239,-.019)]] for z in [-.96,-.88,-.57,0,.57,.88,.96]],carbon,True)
 for s in [-1,1]:box(-2.089,1.076,.961*s,.363,.146,.018,paint,.006,b=.005)
# Screen, separate pillars and side glass
for a,b,y,h in [(-1.54,-.8,.728,1.138),(.231,.946,1.148,.664)]:
 def edge(v,k):
  return a+(b-a)*v+.054*k*k,y+(h-y)*v-.038*k*k+.038*sin(pi*v),k*(.558+.169*(v if a>0 else 1-v))
 put([edge(i/9,j/12) for i in range(10) for j in range(-12,13)],[(p,p+25,p+26,p+1) for i in range(9) for j in range(24) for p in [i*25+j]],smoke,True)
 for s in [-1,1]:tube([edge(i/9,s) for i in range(10)],.031,paint)
for s in [-1,1]:
 seal([(x,h,s*w) for x,h,w in [(-1.36,.675,.731),(-.734,1.106,.558),(.276,1.107,.558),(.952,.652,.725)]],smoke)
 rod((-.728,.679,.72*s),(-.73,1.108,.555*s),.032,carbon)
 rod((-.73,1.107,.559*s),(.281,1.108,.559*s),.023,paint)
# Driver instruments
def grip(a):return (.195+.024*sin(a),.861+.127*sin(a),-.345+.141*cos(a))
tube([grip(tau*i/40) for i in range(41)],.014,tyre)
for a in [0,pi,pi*1.5]:rod(grip(a),(.195,.861,-.345),.014,carbon,.024)
rod((.182,.861,-.345),(.261,.861,-.345),.048,saddle,n=20)
box(.585,.783,0,.298,.168,1.365,carbon,.079,b=.023)
for z in (-.345,0):
 box(.423,.805,z,.042,.119,.283,ceramic,.012)
 box(.399,.805,z,.009,.098,.267,smoke,.004)
 for i in range(14):
  a=pi*.11+i*.218
  rod((.393,.784+.051*sin(a),z+.089*cos(a)),(.393,.784+.043*sin(a),z+.077*cos(a)),.0018,led if i>2 else tail,n=4)
 rod((.388,.78,z),(.388,.824,z+.031),.002,tail)
 for j in [-1,1]:rod((.39,.839,z+j*.114),(.39,.778,z+j*.114),.002,chrome)
if not purple:
 box(-2.12,.79,0,.26,.06,1.64,paint,.08)
if purple:
 layer("Link")
 rod((0,-.5,0),(0,.5,0),.018,carbon,.021,n=10)
 for y in [-.49,.49]:rod((0,y,-.027),(0,y,.027),.032,chrome,n=12)
for j in (-1,1):
 layer('FrontShell' if j==1 else 'RearShell')
 loft([[(x-.26+j*.257,1.176-.16*z*z+h,z) for x,h in [(-.255,-.033),(-.255,0),(.255,0),(.255,-.033)]] for z in [-.567,-.55,-.37,-.188,0,.188,.37,.55,.567]],paint,True)
