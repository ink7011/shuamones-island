# Layered leather instrument carrier and hand-stitched console
hide=mat('Graphite leather','24212c',.56)
stitch=mat('Pearl thread','c5aeb7',.48)
lcd=mat('Instrument ink','060a11',.18,.24)
ice=mat('Dial white','c3e8ff',.27,0,1,.63)
def seam(a,b,n):
 for i in range(n):
  def p(t):return tuple(u+(v-u)*(i+t)/n for u,v in zip(a,b))
  rod(p(0),p(.59),.0012,stitch,n=4)
for s in [-1,1]:
 loft([[(x,y,s*z) for y,z in [(.283,.554),(.481,.551),(.633,.62),(.706,.641),(.716,.702),(.334,.736)]] for x in [-.66,-.48,.254,.641]],hide,True)
 tube([(x,y,s*z) for x,y,z in [(-.55,.605,.591),(-.29,.553,.553),(.11,.539,.553),(.527,.683,.625)]],.011,chrome)
 box(-.084,.39,s*.333,.51,.174,.441,saddle,.068,b=.033)
 for j in [-1,1]:
  oval(-.106,.477,s*.332+j*.178,.463,.184,.103,hide)
  seam((-.125,.689,s*.342+j*.125),(-.207,.956,s*.342+j*.124),17)
# Continuous double brow over the instrument panel
def rise(z):return .063*math.exp(-((z+.34)/.209)**2)
loft([[(x,y+rise(z),z) for x,y in [(.373,.846),(.359,.86),(.391,.882),(.58,.861),(.74,.783),(.679,.718),(.484,.716)]] for z in [-.658+i*.0329 for i in range(41)]],hide,True)
for i in range(66):
 z=-.65+i*.0195
 rod((.364,.869+rise(z),z),(.364,.869+rise(z+.012),z+.012),.0011,stitch,n=4)
box(.441,.76,.387,.128,.183,.469,saddle,.036,b=.016)
box(.374,.814,.393,.018,.052,.439,lcd,.007,b=.004)
for y in [.799,.812,.825]:
 rod((.361,y,.187),(.361,y,.596),.0026,chrome)
for j in range(3):
 box(.355,.813,.245+j*.136,.017,.034,.011,rimMetal,.003)
rod((.362,.779,.157),(.362,.779,.628),.003,ice)
# Recessed central navigation glass and road ribbons
box(.382,.801,0,.023,.118,.289,lcd,.009,b=.005)
for i in range(4):
 tube([(.368,.761+.016*i+.009*sin(j*.81+i),-.121+.016*j) for j in range(13)],.0016,ceramic,4)
tube([(.365,y,z) for y,z in [(.751,-.037),(.779,-.019),(.797,-.029),(.817,.035),(.842,.053)]],.0026,ice,5)
for j in range(4):rod((.364,.835-j*.02,.101),(.364,.835-j*.02,.124),.002,ice,n=5)
loft([[(x,y,z) for y,z in [(.286,-.104),(h-.022,-.11),(h,-.086),(h,.086),(h-.022,.11),(.286,.104)]] for x,h in [(-.445,.522),(-.07,.556),(.148,.563),(.319,.633),(.422,.768)]],hide,True)
for s in [-1,1]:
 tube([(x,y,.085*s) for x,y in [(-.31,.544),(.139,.562),(.319,.633),(.418,.769)]],.005,chrome)
 for j in range(4):box(.115+.041*j,.563+.017*j,.053*s,.028,.015,.044,ceramic,.005)
box(-.161,.55,0,.273,.055,.166,saddle,.042,b=.014)
cyl(.067,.574,0,.038,.036,rimMetal,n=24)
cyl(.067,.594,0,.031,.007,lcd,n=24)
for z in [-.091,0,.091]:
 rod((.343,.714,z),(.382,.714,z),.031,chrome,n=20)
 rod((.34,.714,z),(.344,.714,z),.026,lcd,n=20)
rod((.216,.846,-.345),(.534,.738,-.345),.046,hide,n=16)
for s in [-1,1]:
 box(.181,.858,-.345+.078*s,.04,.045,.064,hide,.016,b=.009)
 for j in range(3):rod((.155,.844+.012*j,-.345+.079*s),(.155,.844+.012*j,-.345+.095*s),.002,chrome,n=5)
rod((.173,.861,-.345),(.18,.861,-.345),.026,chrome,n=16)
box(.005,.279,0,1.573,.055,1.31,hide,.047)
box(.561,.511,0,.262,.471,1.28,hide,.071,b=.022)
for s in [-1,1]:
 box(.251,.426,.353*s,.541,.382,.474,hide,.051,b=.025)
 box(.451,.668,.396*s,.089,.071,.462,carbon,.021)
 for i in range(8):
  z=(.168+.051*i)*s
  rod((.131,.387,z),(.371,.387,z),.003,carbon,n=4)
