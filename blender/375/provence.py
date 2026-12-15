purple=True
layer('X01')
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
matLens=mat("Projector graphite","27323f",.14,.49)
axles=(-1.39,1.36)
def profile(x):
 r=min(abs(x-a) for a in axles)
 end=max(0,(x-1.54)/.72)
 w=.90+.089*math.exp(-3*r*r)-.155*end**2-.95*max(0,-x-1.93)**2
 crown=.656+.163*math.exp(-2.8*r*r)-.255*end**1.62+.067*max(0,-x-1.53)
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
 side=[(low-.008,.624),(low,.812),(low,w-.027),(low+.007,w-.012),(low+.46*(shoulder-low),w-.026),(shoulder,w-.007),(h-.029,w),(h,w-.018),(h+.007,w-.072),(h-.018,w*.843),(c+.059,w*.704),(c+.044,w*.66),(c+.017,w*.592),(c+.009,w*.51),(c+.026,w*.32),(c+.034,.13)]
 def surf(y,z):
  # Rounded planform at both ends, dark recessed cabin tub
  u=abs(z)/w
  dx=-.177*max(0,(x-1.54)/.72)**3*u**3+.16*max(0,(-x-1.8)/.44)**3*u**3
  recess=max(0,min(1,(x+1.72)/.1,(.81-x)/.19,(.764-abs(z))/.147))
  return (x+dx,y-max(0,y-.267)*recess,z)
 rows.append([surf(y,z) for y,z in side]+[surf(y,-z) for y,z in reversed(side)])
loft(rows,paint,True)
for s in (-1,1):
 for x in axles:
  z=s*.83
  def pt(a,r,d):return x+r*cos(a),.358+r*sin(a),z+s*d
  # Rounded tyre shoulders and staggered shoulder sipes
  for r,d,t,m in [(.308,.027,.049,tyre),(.308,-.067,.049,tyre),(.276,.138,.009,rimMetal),(.261,.13,.005,carbon),(.309,.107,.003,tyre),(.322,.101,.004,tyre),(.214,.103,.004,chrome)]:
   torus(x,.358,z+s*d,r,t,m,56)
  rod(pt(0,0,-.106),pt(0,0,.106),.329,tyre,n=60)
  rod(pt(0,0,-.061),pt(0,0,.035),.357,tyre,n=60)
  for i in range(44):
   a=tau*i/44
   rod(pt(a,.355,-.055),pt(a+.048,.355,.045),.003,carbon,n=4)
  for r,d,m in [(.291,.107,tyre),(.27,.113,carbon),(.215,.117,ceramic),(.088,.12,carbon),(.056,.137,rimMetal),(.036,.145,carbon)]:
   rod(pt(0,0,d-.005),pt(0,0,d),r,m,n=44)
  box(x-.151,.372,s*.953,.073,.214,.023,cal,.011,b=.004)
  for i in range(5):
   a=tau*i/5+.31
   rod(pt(a,.044,.137),pt(a,.044,.145),.008,chrome,n=6)
   for k in (-1,1):
    pts=[]
    for radius,ang,depth,width in [(.05,a,.136,.014),(.087,a+k*.062,.154,.017),(.157,a+k*.131,.141,.012),(.225,a+.058+k*.19,.14,.01),(.263,a+.096+k*.227,.134,.008)]:
     pts.append([pt(ang+j*width/radius,radius,depth+l*.007) for j,l in [(-1,-1),(1,-1),(1,1),(-1,1)]])
    loft(pts,rimMetal,True)
   for j in range(6):rod(pt(a+j*.19,.173,.117),pt(a+j*.19,.173,.119),.006,dark,n=5)
  for j in range(10):
   a=j*tau/10
   rod(pt(a,.071,.12),pt(a,.071,.128),.006,chrome,n=6)
   for r in [.144,.195]:
    for u in range(3):
     q=a+u*.175+r*3
     rod(pt(q,r,.117),pt(q,r,.119),.004,carbon,n=6)
  rod(pt(0,0,.144),pt(0,0,.15),.025,cal,n=24)
  tube([(x+.393*cos(i*pi/34),.359+.393*sin(i*pi/34),s*(profile(x+.393*cos(i*pi/34))[0]-.022)) for i in range(35)],.009,carbon,6)
 # continuous rocker, door shut-line, side scoop and mirrors
 loft([[(x,y,s*(profile(x)[0]+d)) for y,d in [(.105,-.13),(.112,.026),(.139,.036),(h,.006),(h,-.132)]] for x,h in [(-.988,.316),(-.625,.212),(.65,.176),(.956,.207)]],carbon)
 tube([(x,y,s*(profile(x)[0]+.002)) for x,y in [(-.8,.676),(-.68,.266),(-.55,.211),(.59,.214),(.754,.282),(.784,.613)]],.006,carbon)
 loft([[(x,y,s*(profile(x)[0]+d)) for y,d in [(h,.002),(h-.018,.023),(b,.028),(b-.005,-.021)]] for x,h,b in [(-.936,.521,.263),(-.84,.495,.254),(-.55,.426,.263),(-.28,.355,.28),(.23,.256,.247)]],carbon,True)
 box(-.54,.595,.94*s,.173,.023,.023,carbon,.01,b=.004)
 rod((-.608,.596,.953*s),(-.485,.596,.953*s),.005,chrome)
 rod((.46,.775,s*.711),(.29,.806,s*.975),.027,carbon)
 oval(.273,.839,s*.994,.233,.102,.186,paint)
 oval(.198,.845,s*1.006,.096,.071,.154,smoke)
 # Front shoulder vent and hood swage
 for j in range(3):
  x=.98+.061*j
  w,h,c=profile(x)
  rod((x,h+.006,s*(w-.105)),(x+.012,h+.006,s*(w-.024)),.009,carbon,n=6)
 tube([(x,profile(x)[2]+.014,s*(.356+.07*sin((x-.9)*2.6))) for x in [.91+.079*j for j in range(17)]],.009,paint)
 # Continuous recessed optical carrier follows the actual wing cross-section.
 def optic(t,v,dy=0):
  x=1.655+.501*t-.042*v
  w,h,c=profile(x)
  u=.835-.188*t+v*(.009+.091*sin(pi*t)**.76)
  curve=[(.51,c+.009),(.592,c+.017),(.66,c+.044),(.704,c+.059),(.843,h-.018),(1-.072/w,h+.007),(.99,h)]
  for (a,b),(d,e) in zip(curve,curve[1:]):
   if u<=d:
    return x-.177*max(0,(x-1.54)/.72)**3*u**3,b+(e-b)*(u-a)/(d-a)+.009+dy,s*u*w
 def opticStrip(m,width,y):
  loft([[optic(i/22,v*width,y+e) for v,e in [(-1,-.012),(-1,0),(-.5,.003),(0,.004),(.5,.003),(1,0),(1,-.012)]] for i in range(23)],m,True)
 opticStrip(carbon,1.12,0)
 opticStrip(matLens,.94,.006)
 for j in range(3):
  t=.36+j*.172
  p=optic(t,.055,.023)
  oval(*p,.066,.033,.062,chrome,n=10)
  oval(*optic(t,.055,.033),.05,.028,.045,carbon,n=10)
  oval(*optic(t,.055,.042),.033,.017,.03,led,n=9)
 for v,m,r in [(-.815,led,.0055),(.84,chrome,.004)]:
  tube([optic(i/20,v,.018) for i in range(2,20)],r,m,6)
 tube([optic(.94,v,.018) for v in [-.81,-.51,-.22,.12,.47,.73]],.004,led,6)
 # Front ducts with inset grille
 def nose(u,v,d=0):return 2.276-.28*u**3+d,v,s*u
 pts=[(.24,.139),(.369,.354),(.672,.345),(.775,.228),(.66,.139)]
 loft([[nose(.5+(u-.5)*k,.239+(v-.239)*k,d) for u,v in pts] for k,d in [(1.17,-.045),(1.1,.017),(1,.019),(.94,.003)]],carbon)
 seal([nose(*v) for v in pts],carbon)
 tube([nose(*v,.01) for v in pts+[pts[0]]],.012,paint)
 for j in range(4):
  for k in range(8-j//2):
   u=.317+.049*k+.024*(j%2);v=.173+.044*j
   rod(nose(u,v,.005),nose(u+.026,v+.026,.005),.0027,ceramic,n=4)
   rod(nose(u+.026,v+.026,.005),nose(u+.05,v,.005),.0027,ceramic,n=4)
 tube([(-2.274+.018*z,y,s*z) for z,y in [(.045,.587),(.55,.59),(.788,.607),(.865,.56),(.77,.502),(.46,.512)]],.016,tail)
 for x in [-2.25]:
  rod((x,.234,s*.692),(x-.05,.234,s*.692),.086,chrome)
  rod((x-.05,.234,s*.692),(x-.053,.234,s*.692),.073,carbon)
 if purple:rod((-1.69,.711,s*.455),(-2.055,.998,s*.455),.038,carbon)
 # diffuser tunnels and rear cooling fins
 for j in range(4):
  rod((-2.27,.333+.033*j,s*.119),(-2.27,.338+.033*j,s*.756),.007,ceramic,n=6)
 for j in range(6):
  x=-1.62-j*.073
  rod((x,profile(x)[2]+.042,.042*s),(x,profile(x)[2]+.048,.42*s),.013,carbon)
 for j in range(2):
  tube([(-2.29,.106+.068*j,s*.028),(-2.29,.115+.068*j,s*.46),(-2.28,.206+.064*j,s*.554),(-2.211,.163+.049*j,s*.832)],.016,carbon)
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
loft([[(2.31-.33*abs(z)**3+x,y,z) for x,y in [(-.31,.091),(-.018,.083),(0,.092),(-.008,.111),(-.287,.134)]] for z in [-.845+i*.0845 for i in range(21)]],carbon,True)
for s in [-1,1]:
 loft([[(2.277-.285*u**3+dx,y,s*u) for dx,y in [(-.145,.115),(.004,.13),(.002,.178),(-.114,.463)]] for u in [.673,.719,.78,.808]],paint,True)
 loft([[(-2.28+dx,y,s*z) for dx,y in [(.239,.14),(.009,.185),(.002,.504),(.016,.596),(.239,.692)]] for z in [.766,.812,.846,.863]],paint,True)
box(-2.225,.419,0,.076,.326,1.658,carbon,.03)
for i in range(7):loft([[(x,y,(i-3)*.146+k) for y,k in [(b,-.009),(b,.009),(.215,.009),(.215,-.009)]] for x,b in [(-2.305,.144),(-2.265,.081),(-1.99,.097)]],carbon)
if purple:
 loft([[(x,1.03+.056*(abs(z)**3)+h,z) for x,h in [(-2.239,0),(-2.199,.032),(-1.929,.008),(-1.931,-.012),(-2.239,-.019)]] for z in [-.96,-.88,-.57,0,.57,.88,.96]],carbon,True)
 for s in [-1,1]:box(-2.089,1.076,.961*s,.363,.146,.018,paint,.006,b=.005)
# Screen, separate pillars and side glass
for side in (-1,1):
 box(-1.276,.677,.619*side,.701,.079,.084,carbon,.031)
 rod((-.944,.729,.419*side),(-.944,.729,.608*side),.043,ceramic,n=16)
 box(-.926,.547,.503*side,.092,.345,.087,carbon,.022)
box(-.852,.456,0,.097,.436,1.183,carbon,.04)
for a,b,y,h in [(-.91,-.8,.676,1.138),(.231,.946,1.148,.664)]:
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
exec(compile((src/'cabin.py').read_text(),'cabin','exec'))
if not purple:
 box(-2.12,.79,0,.26,.06,1.64,paint,.08)
if purple:
 layer("Link")
 rod((0,-.5,0),(0,.5,0),.018,carbon,.021,n=10)
 for y in [-.49,.49]:rod((0,y,-.027),(0,y,.027),.032,chrome,n=12)
for j in (-1,1):
 layer('FrontShell' if j==1 else 'RearShell')
 loft([[(x-.26+j*.257,1.176-.16*z*z+h-.034*x*x,z) for x,h in [(-.255,-.033),(-.255,0),(.255,0),(.255,-.033)]] for z in [i*.567/12 for i in range(-12,13)]],paint,True)
