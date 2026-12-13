"""Two original static track studies. Local X points to the nose."""
import os,sys
sys.path.insert(0,os.path.abspath('blender'))
from studio import *
carbon=mat('Carbon weave','24262c',.36,.41)
rubber=mat('Tread rubber','16171b',.83)
alloy=mat('Satin titanium','bdb9ae',.29,.84)
smoke=mat('Canopy','203441',.095,.16,.48)
brake=mat('Ceramic','645d59',.55,.6)
stop=mat('Ruby LED','ff2728',.18,0,1,2)
led=mat('Blade LED','edfcff',.15,0,1,2.4)
def wheel(x,s):
 z=s*1.014
 def disc(r,a,b,m,n=32):
  rod((x,.371,z+s*a),(x,.371,z+s*b),r,m,n=n)
 disc(.369,-.181,.089,rubber,44)
 disc(.312,.088,.094,alloy)
 disc(.294,.094,.096,carbon)
 disc(.238,.096,.101,brake)
 box(x-.191,.39,z+s*.108,.081,.243,.023,red,.017)
 def at(a,r,d):return x+r*cos(a),.371+r*sin(a),z+s*d
 for i in range(10):
  a=tau*i/10
  rod(at(a,.055,.143),at(a+.11,.196,.121),.026,alloy,.015,n=6)
  for sign in [-1,1]:rod(at(a+.11,.196,.121),at(a+.11+sign*.115,.303,.106),.015,alloy,.011,n=6)
  for k in range(2):rod(at(a+k*.31,.156,.102),at(a+k*.31,.156,.105),.009,carbon,n=5)
 disc(.072,.115,.156,carbon,16);disc(.045,.156,.163,gold,12)
def build(id,tone):
 layer('X0'+str(id))
 paint=mat('Provence Purple' if id==1 else 'Capri Blue',tone,.19,.66)
 # Arched sills, pinched waist and two separate fender crests.
 sections=[]
 for i in range(65):
  x=-2.42+4.88*i/64
  d=min(abs(x+1.48),abs(x-1.46))
  arch=sqrt(max(0,.417**2-d*d))
  w=.96+.148*math.exp(-3.3*d*d)-.093*max(0,x-1.94)*2
  low=.163 if d>.47 else .376+arch
  crown=.64+.218*math.exp(-3.1*d*d)-.25*max(0,x-1.8)+.067*max(0,-x-1.6)
  h=.667-.31*max(0,x-.74)/1.75+.036*sin(x*2)+(.073 if x<-.8 else 0)
  side=[(.15,.68),(low,w*.96),(max(low+.018,crown*.79),w),(crown,w*.964),(crown+.018,w*.843),(h+.045,w*.683),(h,w*.214)]
  sections.append([(x,y,z) for y,z in side]+[(x,y,-z) for y,z in reversed(side)])
 loft(sections,paint,True)
 # Glazed teardrop and painted cant rails
 rings=[]
 for x,w,h in [(-1.74,.51,.72),(-1.19,.73,.98),(-.73,.742,1.176),(-.36,.728,1.218),(.11,.69,1.18),(.55,.73,.986),(.99,.802,.689)]:
  ring=[(.623,w),(h*.57+.28,w*.974),(h-.052,w*.803),(h,w*.53)]
  rings.append([(x,y,z) for y,z in ring]+[(x,y,-z) for y,z in reversed(ring)])
 loft(rings,smoke,True)
 box(-.323,1.203,0,.711,.048,.994,carbon,.23,b=.017)
 for s in [-1,1]:
  for x in [-1.48,1.46]:wheel(x,s)
  for a,b in zip(rings,rings[1:]):
   rod(a[2 if s>0 else -3],b[2 if s>0 else -3],.031,paint,n=8)
  rod((-.77,.665,s*.744),(-.62,1.12,s*.594),.043,carbon)
  # Cockpit, side intake, vane, mirror and rocker blade
  box(-.36,.735,s*.354,.167,.426,.411,carbon,.07,b=.026)
  box(-.364,.957,s*.354,.172,.176,.23,iv,.047,b=.032)
  for j in [-1,1]:rod((-.245,.73,s*.354+j*.114),(-.245,.948,s*.354+j*.084),.019,red)
  box(0,.147,s*.971,2.065,.071,.21,carbon,.059)
  box(-.53,.45,s*1.014,.755,.295,.047,carbon,.021)
  rod((-.937,.327,s*1.057),(-.167,.63,s*.992),.046,paint,.017)
  rod((.5,.754,s*.76),(.32,.79,s*1.036),.027,carbon)
  oval(.323,.823,s*1.07,.175,.099,.238,paint)
  # Recessed nose intakes and light signatures
  box(2.461,.284,s*.522,.039,.203,.533,carbon,.015)
  for j in range(4):box(2.486,.209+j*.044,s*.526,.018,.012,.491,br)
  rod((2.471,.431,s*.413),(2.409,.516,s*.804),.038,carbon)
  rod((2.48,.449,s*.423),(2.424,.531,s*.793),.016,led)
  if id==2:rod((2.48,.421,s*.423),(2.424,.503,s*.793),.011,led)
  else:rod((2.445,.507,s*.79),(2.47,.269,s*.823),.016,led)
  box(-2.428,.444,s*.43,.046,.244,.835,carbon,.021)
  box(-2.46,.588,s*.449,.041,.038,.871,stop,.017)
  rod((-2.48,.351,s*.66),(-2.39,.351,s*.66),.083,chrome)
  rod((-2.49,.351,s*.66),(-2.45,.351,s*.66),.066,dark)
  rod((-1.79,.695,s*.477),(-2.18,1.136 if id==1 else .885,s*.477),.045,carbon)
  if id==1:box(-2.16,1.16,1.072*s,.46,.242,.042,paint,.016)
 for i in range(9):
  box(-2.347,.18,(i-4)*.199,.34,.174,.018,carbon)
  box(-1.353-i*.079,.926-i*.032,0,.041,.028,1.21,carbon)
 box(-2.16,1.161 if id==1 else .914,0,.316,.059,2.16 if id==1 else 1.91,carbon,.079,b=.016)
 box(2.263,.129,0,.546,.058,1.969,carbon,.17)
 box(.47,.728,0,.25,.114,1.23,carbon,.053)
 for i in range(18):
  t=i*tau/18
  def grip(t):return (.244,.819+.127*sin(t),.322+.135*cos(t))
  rod(grip(t),grip(t+tau/18),.017,rubber,n=6)
 box(.244,.817,.322,.058,.06,.29,carbon)
build(1,'843ed1')
build(2,'008cdb')
output(os.path.join(os.path.dirname(__file__),'motor'))
