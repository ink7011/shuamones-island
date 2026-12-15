layer('Acropora')
stem=mat('Lime skeleton','ad7860',.91)
rose=mat('Vermilion polyps','eb8665',.84)
tip=mat('Growing tips','ffd4a1',.78)
for i in range(7):
 a=i*2.399
 oval(.17*cos(a),-.018,.14*sin(a),.29+.08*sin(a),.197,.246,stem,a,n=11)
for i in range(15):
 a=i*2.399;size=.38+.25*sin(i*3.77)**2
 r=.43*sqrt(i/15)
 def branch(u,shift,lateral,base,bearing,m):
  rows=[]
  for k,diam in [(0,1),(.28,.81),(.68,.72),(.91,.61),(1,.125)]:
   x,y,z=u
   rows.append([(x+k*shift*cos(bearing)+diam*base*cos(j*tau/7),y+k*lateral,z+k*shift*sin(bearing)+diam*base*sin(j*tau/7)) for j in range(7)])
  loft(rows,m,True)
 branch((.37*r*cos(a),.002,.37*r*sin(a)),.75*r,size,.049,a,rose)
 for j in range(5):
  f=.31+.142*j;v=(r*(.37+.75*f)*cos(a),.002+f*size,r*(.37+.75*f)*sin(a))
  branch(v,.081+.05*sin(i+j),.12+.047*sin(a+j),.022,a+2.4*j,tip if j>2 else rose)
  if j>=2:
   az=a+2.4*j
   d=.081+.05*sin(i+j)
   q=(v[0]+.65*d*cos(az),v[1]+.65*(.12+.047*sin(a+j)),v[2]+.65*d*sin(az))
   branch(q,.048,.069,.013,az+1.61,tip)
layer('Brain')
groove=mat('Ochre ridges','dda765',.81)
rings=[]
for j in range(55):
 a=-.24+j*1.8/54
 row=[]
 for i in range(108):
  t=i*tau/108
  b=cos(a)*cos(t);d=cos(a)*sin(t)
  wave=sin(35*b+5*sin(d*7)+2*sin(a*10)+sin(t*5)*cos(a))
  k=.489+.047*math.tanh(2.2*wave)+.034*cos(3*t)*cos(a)
  row.append((b*k,.069+.77*k*sin(a),d*k*.91))
 rings.append(row)
loft(rings,groove,True)
layer('bayTurtle')
shell=mat('Tortoiseshell','8c5634',.48)
edge=mat('Scute edge','e1b771',.47)
skin=mat('Olive','707546',.58)
eye=mat('Obsidian','0e1111',.08)
oval(-.006,-.032,0,1.104,.263,.796,edge,n=26)
oval(0,.017,0,1.087,.392,.789,shell,n=40)
def top(x,z):return x,.021+.196*sqrt(max(0,1-(x/.546)**2-(z/.397)**2)),z
for i in range(5):
 x=-.399+.194*i
 p=[top(x+.119*cos(j*tau/6),.127*sin(j*tau/6)) for j in range(6)]
 tube(p+p[:1],.006,edge,5)
 for s in (-1,1):
  tube([top(x-.054+.07*f,f*s*.338*sqrt(1-(x/.521)**2)) for f in [.33,.45,.61,.76,.87,1]],.005,edge,5)
oval(.464,-.009,0,.374,.167,.181,skin)
oval(.631,.035,0,.3,.213,.232,skin,n=20)
oval(.663,-.014,0,.238,.114,.209,edge)
for s in [-1,1]:
 oval(.681,.072,.093*s,.055,.057,.034,eye)
 oval(.693,.085,.107*s,.012,.011,.01,white,n=6)
 for x,l in [(.271,.635),(-.389,.24)]:
  rings=[]
  for f,w in [(0,.102),(.31,.124),(.58,.099),(.83,.064),(1,.007)]:
   rings.append([(x-f*f*l*.653+w*cos(j*tau/12),-.047+.047*sin(pi*f)+.037*sin(j*tau/12)*(1-.82*f),s*(.224+f*l)) for j in range(12)])
  loft(rings,skin,True)
  for j in range(5):
   f=.33+j*.108
   oval(x-f*f*l*.653,.047*sin(pi*f)-.021-f*.024,s*(.224+f*l),.069,.018,.049,edge,n=6)
for fish in ['tang','ocellaris']:
 layer(fish)
 blue=fish=='tang'
 pigment=mat(fish+' flank','155de9' if blue else 'ff7322',.37)
 fin=mat(fish+' caudal','ffca16' if blue else 'e95611',.43)
 h=.281 if blue else .224
 def pt(u,a,k=1):
  w=sqrt(max(.0001,1-u*u))*(1+.17*u)
  return .453*u,h*w*sin(a)*k,.128*w*cos(a)*k
 loft([[pt(-1+i/15,j*tau/24) for j in range(24)] for i in range(31)],pigment,True)
 if not blue:
  for x in [-.71,-.09,.503]:
   for width,m,k in [(.136,eye,1.012),(.092,white,1.024)]:
    loft([[pt(x+d+.059*sin(2*j*tau/24),j*tau/24,k) for j in range(24)] for d in [-width,0,width]],m,True)
 for s in [-1,1]:
  oval(.301,.068,s*.105,.092,.09,.036,eye)
  oval(.317,.083,s*.124,.021,.019,.009,white)
  if blue:
   tube([pt(i/10,.49 if s==1 else pi-.49,1.026) for i in range(-9,7)],.034,eye)
   oval(-.172,0,s*.111,.251,.152,.029,eye)
  oval(.061,-.04,s*.143,.184,.08,.058,fin,-s*.31)
 for s in [-1,1]:
  loft([[(x,y*s,z) for x,y in [(-.397,.012),(-.63,.19),(-.576,.001),(-.447,-.024)]] for z in [-.014,.014]],fin)
  tube([(-.403,.021*s,0),(-.63,.19*s,0),(-.576,0,0)],.012,eye)
